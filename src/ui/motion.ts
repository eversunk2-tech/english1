// v13 움직임 도우미(spec 22.5·22.8). 불러올 때 DOM·window를 건드리지 않는다(단위 테스트가 node 환경) — DOM은 함수 안에서만.

/** 제목 낱말 하나: 글자 배열과 강조(마지막 낱말 `Word!`) 여부 */
export interface TitleWord {
  text: string;
  chars: string[];
  accent: boolean;
}

/**
 * 제목을 낱말·글자로 나눈다(spec 22.5-5). 순수 함수.
 * 낱말을 띄어쓰기 하나로 이으면 원문과 같다. 마지막 낱말만 강조.
 */
export function titleChars(text: string): TitleWord[] {
  const words = text.split(' ');
  return words.map((w, i) => ({ text: w, chars: [...w], accent: words.length > 1 && i === words.length - 1 }));
}

/** 기기의 "동작 줄이기" 설정(spec 22.6). matchMedia가 없으면 false */
export function reducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const pulseTimers = new WeakMap<Element, Map<string, ReturnType<typeof setTimeout>>>();

/** 클래스를 지웠다 다시 붙여 CSS 애니메이션을 처음부터 다시 재생하고, ms 뒤 지운다(연달아 눌러도 다시 재생) */
export function pulse(el: HTMLElement, cls: string, ms: number): void {
  el.classList.remove(cls);
  void el.offsetWidth; // 다시 그리기 강제 — 같은 클래스를 다시 붙여도 애니메이션이 처음부터
  el.classList.add(cls);
  let m = pulseTimers.get(el);
  if (!m) {
    m = new Map();
    pulseTimers.set(el, m);
  }
  const old = m.get(cls);
  if (old !== undefined) clearTimeout(old);
  m.set(
    cls,
    setTimeout(() => {
      el.classList.remove(cls);
      m.delete(cls);
    }, ms),
  );
}

/** 지금 붙은 pulse 클래스를 바로 지운다(튕기는 중에 다시 누르면 끊김 없이 누름으로, spec 22.5-1) */
function cancelPulse(el: HTMLElement, cls: string): void {
  const m = pulseTimers.get(el);
  const t = m?.get(cls);
  if (t !== undefined) {
    clearTimeout(t);
    m!.delete(cls);
  }
  el.classList.remove(cls);
}

const PRESSABLE = '.btn, .seg, .pause-btn';
const RELEASE_MS = 300;

/**
 * 누름 클래스 붙이기(spec 22.5-1): 손가락·마우스가 닿는 순간(pointerdown) `.is-pressed`,
 * 놓거나(pointerup·pointercancel)·창을 떠나면(blur·visibilitychange) 지우고 `.btn`이면 `.is-released`(튕김, 300ms).
 * `reactOn()`이 false(움직임 줄이기)면 튕김을 붙이지 않는다. preventDefault는 하지 않는다(클릭·포커스 그대로).
 * 돌려주는 함수로 처리기를 뗀다.
 */
export function installPressFeedback(root: HTMLElement, reactOn: () => boolean): () => void {
  const down = (e: Event): void => {
    const t = e.target;
    const b = t instanceof Element ? t.closest<HTMLElement>(PRESSABLE) : null;
    if (!b || !root.contains(b)) return;
    cancelPulse(b, 'is-released');
    b.classList.add('is-pressed');
  };
  const up = (): void => {
    for (const b of root.querySelectorAll<HTMLElement>('.is-pressed')) {
      b.classList.remove('is-pressed');
      if (b.classList.contains('btn') && reactOn()) pulse(b, 'is-released', RELEASE_MS);
    }
  };
  root.addEventListener('pointerdown', down, true);
  window.addEventListener('pointerup', up, true);
  window.addEventListener('pointercancel', up, true);
  window.addEventListener('blur', up);
  document.addEventListener('visibilitychange', up);
  return () => {
    root.removeEventListener('pointerdown', down, true);
    window.removeEventListener('pointerup', up, true);
    window.removeEventListener('pointercancel', up, true);
    window.removeEventListener('blur', up);
    document.removeEventListener('visibilitychange', up);
  };
}

export type MotionState = 'off' | 'live' | 'rest';

export interface TimerFns {
  set: (fn: () => void, ms: number) => unknown;
  clear: (id: unknown) => void;
}

/** 움직임 창 길이(WCAG 2.2.2 — 5초 안에 스스로 멈춤, spec 22.5-3 N1 ①) */
export const MOTION_WINDOW_MS = 5000;

/**
 * 움직임 창(spec 22.5-3): start() → live, ms 동안 아무 일이 없으면 rest. poke()는 다시 ms 동안 live.
 * stop()은 타이머를 지우고 off. 타이머 함수를 주입받아 단위 테스트한다.
 */
export class MotionWindow {
  private timer: unknown = null;
  private st: MotionState = 'off';
  private readonly timers: TimerFns;
  private readonly onChange: (s: MotionState) => void;
  private readonly ms: number;

  constructor(onChange: (s: MotionState) => void, timers?: TimerFns, ms = MOTION_WINDOW_MS) {
    this.onChange = onChange;
    this.ms = ms;
    this.timers = timers ?? {
      set: (fn, t) => setTimeout(fn, t),
      clear: (id) => clearTimeout(id as ReturnType<typeof setTimeout>),
    };
  }

  get state(): MotionState {
    return this.st;
  }

  start(): void {
    this.arm();
  }

  /** 시작 화면 안에서 누르거나 키를 누르면 다시 ms 동안 살아남(쉬는 중이면 다시 움직임) */
  poke(): void {
    if (this.st === 'off') return;
    this.arm();
  }

  stop(): void {
    this.clearTimer();
    if (this.st !== 'off') this.set('off');
  }

  private arm(): void {
    this.clearTimer();
    if (this.st !== 'live') this.set('live');
    this.timer = this.timers.set(() => {
      this.timer = null;
      this.set('rest');
    }, this.ms);
  }

  private clearTimer(): void {
    if (this.timer !== null) {
      this.timers.clear(this.timer);
      this.timer = null;
    }
  }

  private set(s: MotionState): void {
    this.st = s;
    this.onChange(s);
  }
}
