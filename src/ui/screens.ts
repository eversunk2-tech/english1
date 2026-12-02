// 시작·준비·손 확인·카운트다운·일시정지·결과·오류 DOM 화면(spec 6.2).
import type { BandChoice } from '../game/types.ts';
import type { QuestionResult } from '../game/session.ts';
import { DIFFICULTY_NAMES, type Difficulty } from '../config.ts';
import type { CamView } from '../app/camView.ts';
import { tokenize } from '../data/words.ts';
import { h, ICONS, keepWords, svg } from './dom.ts';
import { errorMessage, type AppError } from '../camera/errors.ts';
import { DIFFICULTY_LABELS, MARKS, S, V2, VERYHARD_BAND_NOTE, difficultyDesc, signed } from './strings.ts';
import { MotionWindow, installPressFeedback, pulse, reducedMotion, titleChars } from './motion.ts';

export interface StartHandlers {
  band: BandChoice;
  difficulty: Difficulty;
  sound: boolean;
  /** v11 카메라 화면(spec 19.3-5) */
  camView: CamView;
  onBand: (b: BandChoice) => void;
  onDifficulty: (d: Difficulty) => void;
  onSound: (on: boolean) => void;
  onCamView: (v: CamView) => void;
  onCamera: () => void;
  onTouch: () => void;
}

/**
 * 제목을 낱말마다 span.tw(줄바꿈 없음), 글자마다 span.ch(--i = 순서)로 나눈다(v13, spec 22.5-5).
 * 마지막 낱말(`Word!`)은 지금처럼 span.accent 안. textContent는 원문 그대로(E1), 화면 읽기는 h1의 aria-label.
 */
function titleParts(title: string): (string | HTMLElement)[] {
  const out: (string | HTMLElement)[] = [];
  let i = 0;
  const words = titleChars(title);
  words.forEach((w, wi) => {
    const chars = w.chars.map((c, k) => {
      const ch = h('span', { class: 'ch' }, c);
      ch.style.setProperty('--i', String(w.accent ? k : i + k));
      return ch;
    });
    i += w.chars.length;
    const tw = h('span', { class: 'tw', 'aria-hidden': 'true' }, chars);
    out.push(w.accent ? h('span', { class: 'accent' }, tw) : tw);
    if (wi < words.length - 1) out.push(' ');
  });
  return out;
}

/** 시작 화면 장식 카드 4장(v13, spec 22.5-4) — 글자 없음, 누를 수 없음 */
function startDeco(): HTMLElement {
  return h('div', { class: 'start-deco', 'aria-hidden': 'true' },
    h('i', { class: 'dc dc1 y' }),
    h('i', { class: 'dc dc2 c' }),
    h('i', { class: 'dc dc3' }),
    h('i', { class: 'dc dc4 g' }, h('b', {})),
  );
}

export class Screens {
  readonly root: HTMLElement;
  /** v13: 시간에 따라 저절로 움직이는 연출(첫 진입·다시 들어오기·반복·다른 화면 들어오기). ?test=1이면 false(spec 22.8) */
  private readonly autoMotion: boolean;
  /** 이 페이지에서 시작 화면을 보여 준 횟수 — 첫 번째만 긴 연출(spec 22.5-2) */
  private startVisits = 0;
  private motionWin: MotionWindow | null = null;

  constructor(root: HTMLElement, opts?: { motion?: boolean }) {
    this.root = root;
    this.autoMotion = opts?.motion ?? true;
    installPressFeedback(root, () => !reducedMotion());
  }

  /** 사용자 동작에 대한 움직임 반응(고른 칸 고리·설명 밀림·튕김) — 움직임 줄이기면 끔, 테스트 모드에서도 켬(spec 22.8) */
  private reactOn(): boolean {
    return !reducedMotion();
  }

  private stopMotion(): void {
    this.motionWin?.stop();
    this.motionWin = null;
  }

  clear(): void {
    this.stopMotion();
    this.root.replaceChildren();
    this.root.className = '';
  }

  private set(name: string, ...children: HTMLElement[]): HTMLElement {
    this.stopMotion();
    const panel = h('section', { class: `screen screen-${name}`, 'data-screen': name }, ...children);
    this.root.replaceChildren(panel);
    this.root.className = `has-${name}`;
    return panel;
  }

  start(o: StartHandlers): void {
    // v9: 한 줄 설명은 난이도와 학년군에 따라 바뀐다(spec 6.2) — 지금 고른 값을 기억
    let curBand = o.band;
    let curDiff = o.difficulty;
    const updateDesc = (): void => {
      descEl.replaceChildren(...keepWords(difficultyDesc(curDiff, curBand)));
      if (this.reactOn()) pulse(descEl, 'changed', 240);
    };
    // v13: 새로 고른 칸에 노란 고리 퍼짐(spec 22.5-1) — 이미 고른 칸을 다시 누르면 없음
    const picked = (el: HTMLElement): void => {
      if (el.getAttribute('aria-pressed') !== 'true' && this.reactOn()) pulse(el, 'just-picked', 420);
    };
    const bandBtn = (b: BandChoice, label: string): HTMLButtonElement =>
      h('button', {
        type: 'button',
        class: 'seg',
        'data-band': b,
        'aria-pressed': String(o.band === b),
        onclick: (e: Event) => {
          picked(e.currentTarget as HTMLElement);
          o.onBand(b);
          curBand = b;
          for (const el of this.root.querySelectorAll<HTMLButtonElement>('[data-band]')) {
            el.setAttribute('aria-pressed', String(el.dataset.band === b));
          }
          updateDesc();
        },
      }, label);
    const soundBtn = (on: boolean, label: string): HTMLButtonElement =>
      h('button', {
        type: 'button',
        class: 'seg',
        'data-sound': on ? 'on' : 'off',
        'aria-pressed': String(o.sound === on),
        onclick: (e: Event) => {
          picked(e.currentTarget as HTMLElement);
          o.onSound(on);
          for (const el of this.root.querySelectorAll<HTMLButtonElement>('[data-sound]')) {
            el.setAttribute('aria-pressed', String((el.dataset.sound === 'on') === on));
          }
        },
      }, label);
    // v11 카메라 화면 줄(spec 19.3-5): 소리 줄과 같은 고르기 칸
    const camViewBtn = (v: CamView, label: string): HTMLButtonElement =>
      h('button', {
        type: 'button',
        class: 'seg',
        'data-camview': v,
        'aria-pressed': String(o.camView === v),
        onclick: (e: Event) => {
          picked(e.currentTarget as HTMLElement);
          o.onCamView(v);
          for (const el of this.root.querySelectorAll<HTMLButtonElement>('[data-camview]')) {
            el.setAttribute('aria-pressed', String(el.dataset.camview === v));
          }
        },
      }, label);
    // 난이도 줄(spec 6.2 v2): 큰 영어 + 작은 한국어, Hard에는 별 아이콘
    const descEl = h('p', { class: 'diff-desc', id: 'difficulty-desc', 'aria-live': 'polite' }, keepWords(difficultyDesc(o.difficulty, o.band)));
    // Very Hard면 학년 줄을 흐리게(누를 수는 있음) + 안내(spec 6.2 v4)
    const bandNote = h('p', { class: 'band-note', id: 'band-note', hidden: o.difficulty !== 'veryhard' }, keepWords(VERYHARD_BAND_NOTE));
    const bandRow = h('div', { class: `opt-row band-row${o.difficulty === 'veryhard' ? ' dimmed' : ''}`, role: 'group', 'aria-label': S.bandLabel, id: 'band-row' },
      h('span', { class: 'opt-label' }, S.bandLabel),
      bandBtn('3-4', S.band34),
      bandBtn('5-6', S.band56),
      bandBtn('all', S.bandAll),
    );
    const setVeryHardLook = (vh: boolean): void => {
      bandRow.classList.toggle('dimmed', vh);
      bandNote.hidden = !vh;
    };
    const diffBtn = (d: Difficulty): HTMLButtonElement =>
      h('button', {
        type: 'button',
        class: `seg seg-diff diff-${d}`,
        'data-difficulty': d,
        'aria-pressed': String(o.difficulty === d),
        onclick: (e: Event) => {
          picked(e.currentTarget as HTMLElement);
          o.onDifficulty(d);
          for (const el of this.root.querySelectorAll<HTMLButtonElement>('[data-difficulty]')) {
            el.setAttribute('aria-pressed', String(el.dataset.difficulty === d));
          }
          curDiff = d;
          updateDesc();
          setVeryHardLook(d === 'veryhard');
        },
      },
        // Hard 별 하나, Very Hard 별 둘(색만으로 구분하지 않게). 영어 낱말은 띄어쓰기에서만 줄바꿈
        h('span', { class: 'diff-en', lang: 'en' },
          h('span', { class: 'diff-en-text' }, keepWords(DIFFICULTY_LABELS[d].en)),
          d === 'hard' || d === 'veryhard' ? svg(ICONS.star, 'icon star') : null,
          d === 'veryhard' ? svg(ICONS.star, 'icon star') : null,
        ),
        h('span', { class: 'diff-ko' }, DIFFICULTY_LABELS[d].ko),
      );
    const panel = this.set(
      'start',
      // v13: 장식 카드는 맨 앞 자식(spec 22.5-4)
      startDeco(),
      // v6(spec 17.5-1): 강조 낱말만 빨강 — textContent는 S.title 그대로(E1). v13: 글자 나눔 + aria-label(spec 22.5-5)
      h('h1', { class: 'title', lang: 'en', 'aria-label': S.title }, ...titleParts(S.title)),
      h('p', { class: 'subtitle' }, keepWords(S.subtitle)),
      h(
        'div',
        { class: 'options' },
        h('div', { class: 'band-block' }, bandRow, bandNote),
        h('div', { class: 'opt-row', role: 'group', 'aria-label': S.soundLabel },
          h('span', { class: 'opt-label' }, svg(ICONS.sound), S.soundLabel),
          soundBtn(true, S.soundOn),
          soundBtn(false, S.soundOff),
        ),
        h('div', { class: 'opt-row camview-row', role: 'group', 'aria-label': S.camViewLabel, id: 'camview-row' },
          h('span', { class: 'opt-label' }, svg(ICONS.camera), S.camViewLabel),
          camViewBtn('small', S.camViewSmall),
          camViewBtn('large', S.camViewLarge),
          camViewBtn('hidden', S.camViewHidden),
        ),
      ),
      h('div', { class: 'diff-block' },
        h('div', { class: 'opt-row', role: 'group', 'aria-label': V2.difficultyLabel, id: 'difficulty-row' },
          h('span', { class: 'opt-label' }, V2.difficultyLabel),
          ...DIFFICULTY_NAMES.map((d) => diffBtn(d)),
        ),
        descEl,
      ),
      h('div', { class: 'start-actions' },
        h('button', { type: 'button', class: 'btn btn-primary btn-big', id: 'btn-camera', onclick: () => o.onCamera() }, svg(ICONS.camera), S.startCamera),
        h('button', { type: 'button', class: 'btn btn-ghost', id: 'btn-touch', onclick: () => o.onTouch() }, svg(ICONS.hand), S.startTouch),
      ),
      h('p', { class: 'stand-hint' }, svg(ICONS.stand, 'icon stand'), h('span', {}, keepWords(S.standHint))),
      h('div', { class: 'privacy-box' },
        h('p', { class: 'privacy', id: 'privacy' }, svg(ICONS.camera), h('span', {}, keepWords(S.privacy))),
        h('p', { class: 'privacy privacy-voice', id: 'privacy-voice' }, svg(ICONS.sound), h('span', {}, keepWords(S.privacyVoice))),
      ),
    );
    // v13 첫 진입(intro-full)·두 번째부터(intro-short)·5초 움직임 창(spec 22.5-2·22.5-3)
    this.startVisits++;
    if (this.autoMotion && !reducedMotion()) {
      panel.classList.add(this.startVisits === 1 ? 'intro-full' : 'intro-short');
      this.startMotionWindow(panel);
    }
  }

  /** 5초 움직임 창(spec 22.5-3): 시작·결과 화면 공용. 안에서 누르거나 키를 누르면 다시 5초 */
  private startMotionWindow(panel: HTMLElement): void {
    const win = new MotionWindow((st) => {
      panel.toggleAttribute('data-live', st !== 'off');
      panel.toggleAttribute('data-rest', st === 'rest');
    });
    const poke = (): void => win.poke();
    panel.addEventListener('pointerdown', poke, true);
    panel.addEventListener('keydown', poke, true);
    this.motionWin = win;
    win.start();
  }

  loading(text: string, sub?: string): void {
    this.set(
      'loading',
      h('div', { class: 'spinner', 'aria-hidden': 'true' }),
      h('p', { class: 'loading-text', id: 'loading-text', 'aria-live': 'polite' }, text),
      sub ? h('p', { class: 'loading-sub' }, sub) : h('span', {}),
    );
  }

  setLoadingText(text: string): void {
    const el = this.root.querySelector('#loading-text');
    if (el) el.textContent = text;
  }

  /** 손 확인 화면. START 카드는 손으로 잡거나(카메라) 누른다(터치). */
  handcheck(touch: boolean, onStartTap: () => void): void {
    this.set(
      'handcheck',
      h('p', { class: 'hc-text', id: 'hc-text', 'aria-live': 'polite' }, touch ? S.handcheckTouch : S.handcheckShowPalm),
      h('button', { type: 'button', class: 'grab-card', id: 'start-card', lang: 'en', onclick: () => onStartTap() }, S.startCard),
      h('p', { class: 'hc-hint', id: 'hc-hint', 'aria-live': 'polite' }),
    );
  }

  setHandcheck(text: string, hint: string | null): void {
    const t = this.root.querySelector('#hc-text');
    if (t && t.textContent !== text) t.textContent = text;
    const hEl = this.root.querySelector('#hc-hint');
    if (hEl && hEl.textContent !== (hint ?? '')) hEl.textContent = hint ?? '';
  }

  countdown(n: number): void {
    const existing = this.root.querySelector('#countdown');
    if (existing) {
      if (existing.textContent !== String(n)) existing.textContent = String(n);
      return;
    }
    this.set('countdown', h('div', { class: 'countdown', id: 'countdown', 'aria-live': 'assertive' }, String(n)));
  }

  paused(noHand: boolean, onResume: () => void, onHome: () => void): void {
    this.set(
      'paused',
      h('div', { class: 'card-panel' },
        h('h2', {}, keepWords(noHand ? S.pausedNoHand : S.pausedTitle)),
        noHand ? h('p', { class: 'muted' }, keepWords(S.pausedNoHandResume)) : h('span', {}),
        h('div', { class: 'row' },
          h('button', { type: 'button', class: 'btn btn-primary', id: 'btn-resume', onclick: () => onResume() }, S.resume),
          h('button', { type: 'button', class: 'btn btn-ghost', id: 'btn-home', onclick: () => onHome() }, S.home),
        ),
      ),
    );
  }

  result(o: {
    score: number;
    correct: number;
    total: number;
    best: number;
    newRecord: boolean;
    results: QuestionResult[];
    showGrabCard: boolean;
    /** v2: 고른 조합, 도전 권유, 판 전체 오답 요약, 디버그(문제별 잡은 시각) */
    band: BandChoice;
    difficulty: Difficulty;
    challenge: string | null;
    wrongCount: number;
    wrongDeducted: number;
    /** v11c: 그 판 장면 축소판(SVG 문자열 — 앱이 만든 그림, 글자 없음)과 켜진 수. 배경을 그리지 않은 판이면 null(spec 20.5) */
    bg?: { svg: string; lit: number; total: number } | null;
    debug: boolean;
    onAgain: () => void;
    onHome: () => void;
    onWord: (word: string) => void;
  }): void {
    const rows = o.results.map((r, i) => {
      const net = r.score - r.deducted;
      const tr = h('tr', { 'data-row': i },
        h('td', {}, h('button', { type: 'button', class: 'word-btn', lang: 'en', onclick: () => o.onWord(r.q.word) }, r.q.word)),
        h('td', {}, r.q.ko),
        h('td', { lang: 'en', class: 'clue-cell' },
          r.q.clue,
          o.debug
            ? h('div', { class: 'debug-row', lang: 'ko' }, V2.debugRow(r.grabMs === null ? null : r.grabMs / 1000, tokenize(r.q.clue).length, r.fallMs / 1000))
            : null,
        ),
        h('td', { class: `mark mark-${r.mark}`, 'aria-label': r.mark }, MARKS[r.mark]),
        h('td', { class: 'row-score' },
          h('b', { class: `net ${net > 0 ? 'pos' : net < 0 ? 'neg' : 'zero'}`, lang: 'en' }, signed(net)),
          r.wrongs.length > 0
            ? h('div', { class: 'wrong-note' },
                h('div', {}, keepWords(V2.wrongRow(r.wrongs.length, r.deducted))),
                // 한국어 "오답:"과 영어 단어를 나눈다 — 화면 읽기 프로그램이 각각 알맞은 목소리로 읽게(review V2-R1)
                h('div', { class: 'wrong-words' }, `${V2.wrongWordsLabel} `, h('span', { lang: 'en' }, r.wrongs.join(', '))),
              )
            : null,
        ),
      );
      // v13: 복습표 줄 들어오기 차례(25ms 간격, 10줄까지 — spec 22.5-6)
      tr.style.setProperty('--ri', String(Math.min(i, 9)));
      return tr;
    });
    const panel = this.set(
      'result',
      h('div', { class: 'result-grid' },
        h('div', { class: 'result-summary' },
          h('div', { class: 'result-combo', id: 'result-combo' }, V2.resultCombo(o.band, o.difficulty)),
          h('div', { class: 'big-score', id: 'result-score' }, h('span', { lang: 'en' }, S.score), h('b', {}, String(o.score))),
          h('div', { class: 'result-line', id: 'result-correct' }, `${S.resultCorrectLabel} `, h('b', {}, S.resultCorrect(o.correct, o.total))),
          h('div', { class: 'result-line', id: 'result-best' }, `${S.resultBest} `, h('b', {}, String(o.best))),
          o.bg
            ? h('div', { class: 'bg-done', id: 'bg-done' },
                svg(o.bg.svg, 'bg-thumb'),
                h('div', { class: 'bg-done-text' },
                  h('span', { class: 'bg-done-title' }, keepWords(S.bgDoneTitle)),
                  h('b', { class: 'bg-done-count', id: 'bg-done-count' }, S.bgDoneCount(o.bg.lit, o.bg.total)),
                ),
              )
            : h('span', {}),
          o.newRecord ? h('div', { class: 'new-record', id: 'new-record', lang: 'en' }, S.newRecord) : h('span', {}),
          o.challenge ? h('p', { class: 'challenge', id: 'challenge' }, keepWords(o.challenge)) : h('span', {}),
          o.showGrabCard ? h('button', { type: 'button', class: 'grab-card small', id: 'again-card', lang: 'en', onclick: () => o.onAgain() }, S.playAgainCard) : h('span', {}),
          h('div', { class: 'row' },
            h('button', { type: 'button', class: 'btn btn-primary', id: 'btn-again', onclick: () => o.onAgain() }, S.playAgain),
            h('button', { type: 'button', class: 'btn btn-ghost', id: 'btn-home', onclick: () => o.onHome() }, S.home),
          ),
          h('p', { class: 'muted rest' }, S.restArm),
        ),
        h('div', { class: 'result-table-wrap' },
          h('p', { class: 'wrong-summary', id: 'wrong-summary' }, V2.wrongSummary(o.wrongCount, o.wrongDeducted)),
          h('table', { class: 'review', id: 'review' },
            h('thead', {}, h('tr', {}, h('th', {}, S.reviewWord), h('th', {}, S.reviewKo), h('th', {}, S.reviewClue), h('th', {}, S.reviewMark), h('th', {}, V2.reviewScore))),
            h('tbody', {}, rows),
          ),
        ),
      ),
    );
    // v13b: 결과 화면 흐르는 빛도 5초 움직임 창(spec 22.5-3)
    if (this.autoMotion && !reducedMotion()) this.startMotionWindow(panel);
  }

  error(err: AppError, onRetry: () => void, onTouch: () => void): void {
    this.set(
      'error',
      h('div', { class: 'card-panel' },
        h('h2', { id: 'error-title' }, keepWords(S.errorTitle)),
        h('p', { class: 'error-msg', id: 'error-msg' }, keepWords(errorMessage(err.kind))),
        h('div', { class: 'row' },
          h('button', { type: 'button', class: 'btn btn-primary', id: 'btn-retry', onclick: () => onRetry() }, S.retry),
          h('button', { type: 'button', class: 'btn btn-ghost', id: 'btn-touch', onclick: () => onTouch() }, S.startTouch),
        ),
        h('p', { class: 'error-name', id: 'error-name' }, S.errorDetail(err.name)),
      ),
    );
  }

  /** 손으로 잡을 수 있는 카드(START·AGAIN)의 화면 사각형 */
  grabCardRect(): DOMRect | null {
    const el = this.root.querySelector<HTMLElement>('.grab-card');
    return el ? el.getBoundingClientRect() : null;
  }

  setGrabCardAimed(on: boolean): void {
    this.root.querySelector('.grab-card')?.classList.toggle('aimed', on);
  }
}
