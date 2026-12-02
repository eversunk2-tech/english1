// 카드·커서·겨냥 빛·입자 그리기(spec 4.5, 5.2). 카드는 stage 캔버스(설명 띠 아래 층),
// 커서는 맨 위 cursor 캔버스(pointer-events 없음)에 그린다. v12 장갑은 stage에 카드보다 먼저(카드 아래, spec 21.3).
import { CAMVIEW, GAME, PERF } from '../config.ts';
import type { Rect, Viewport } from '../game/types.ts';
import { cardFontSize } from '../game/layout.ts';
import type { Point2 } from '../hand/tracker.ts';
import { reducedMotion, shakeOffset } from './effects.ts';
import { GLOVE_FINGER_W, gloveBounds, gloveOutline, rectsOverlap } from './glove.ts';

/** 캔버스 글꼴 — styles.css `--font`과 같은 시스템 글꼴 스택(외부 글꼴 없음, spec 17.4) */
export const FONT_STACK = 'system-ui, -apple-system, "Segoe UI", Roboto, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';
/** 낱말 카드 글자 굵기 — 글자 폭 재기(makeMeasure)와 그리기가 같은 값을 써야 E6 "글자 폭 ≤ 카드 폭 − 24"가 실제 그림과 맞는다(spec 17.5-5) */
export const CARD_FONT_WEIGHT = 900;

/** v6 색(spec 17.3 — styles.css 토큰과 같은 값) */
const INK = '#141414';
const PAPER2 = '#fffdf7';
const YELLOW = '#ffd400';
const RED = '#ff4a1c';
const GREEN = '#2fd27a';
const CARD_RADIUS = 10;
const CARD_LINE = 4;
/** 정답 카드 팝: 1 → 1.08 → 1 (160ms) */
const CAUGHT_POP_MS = 160;
const CAUGHT_POP_SCALE = 0.08;
/** 오답 카드 기울임(흔들리는 동안) */
const WRONG_TILT_RAD = (-3 * Math.PI) / 180;

export interface DrawCard {
  id: number;
  word: string;
  ko: string;
  rect: Rect;
  status: 'falling' | 'wrong' | 'caught' | 'fading' | 'gone';
  statusMs: number;
  aimed: boolean;
}

export interface DrawCursor {
  id: number;
  pos: Point2;
  /** 쥠 점수 0~1(터치 커서는 0) */
  C: number;
  closed: boolean;
  offscreen: boolean;
}

/** 손 색 1·2(spec 17.5-6) */
const TRACK_COLORS = ['#ffd400', '#7fd4ff'];

function roundRect(ctx: CanvasRenderingContext2D, r: Rect, rad: number): void {
  const rr = Math.min(rad, r.w / 2, r.h / 2);
  ctx.beginPath();
  ctx.moveTo(r.x + rr, r.y);
  ctx.arcTo(r.x + r.w, r.y, r.x + r.w, r.y + r.h, rr);
  ctx.arcTo(r.x + r.w, r.y + r.h, r.x, r.y + r.h, rr);
  ctx.arcTo(r.x, r.y + r.h, r.x, r.y, rr);
  ctx.arcTo(r.x, r.y, r.x + r.w, r.y, rr);
  ctx.closePath();
}

export class CanvasLayer {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  W = 0;
  H = 0;
  dpr = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2d context unavailable');
    this.ctx = ctx;
  }

  resize(vp: Viewport): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, PERF.DPR_MAX);
    this.W = vp.W;
    this.H = vp.H;
    this.canvas.style.width = `${vp.W}px`;
    this.canvas.style.height = `${vp.H}px`;
    this.canvas.width = Math.round(vp.W * this.dpr);
    this.canvas.height = Math.round(vp.H * this.dpr);
  }

  clear(): void {
    const c = this.ctx;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.W, this.H);
  }
}

/** 낱말 카드 글꼴 문자열(재기·그리기 공용) */
export function cardFont(px: number, weight: number = CARD_FONT_WEIGHT): string {
  return `${weight} ${px}px ${FONT_STACK}`;
}

/** 카드 글자 폭 재기(캔버스) */
export function makeMeasure(ctx: CanvasRenderingContext2D): (text: string, px: number) => number {
  return (text, px) => {
    ctx.font = cardFont(px);
    return ctx.measureText(text).width;
  };
}

/**
 * 카드 글자 크기를 (단어, 카드 너비, 카드 높이)별로 저장해 다시 쓴다 — 매 프레임 measureText를 되풀이하지 않게(review R7).
 * 화면 크기가 바뀌면 키가 달라져 새로 잰다. 너무 커지면 비운다.
 */
const fontCache = new Map<string, number>();
const FONT_CACHE_MAX = 400;

export function cachedCardFontSize(ctx: CanvasRenderingContext2D, word: string, cardW: number, cardH: number): number {
  const key = `${word}|${cardW.toFixed(2)}|${cardH.toFixed(2)}`;
  const hit = fontCache.get(key);
  if (hit !== undefined) return hit;
  const px = cardFontSize(word, cardW, cardH, makeMeasure(ctx));
  if (fontCache.size >= FONT_CACHE_MAX) fontCache.clear();
  fontCache.set(key, px);
  return px;
}

/** 바깥으로 d만큼 넓힌 사각형 */
function grow(r: Rect, d: number): Rect {
  return { x: r.x - d, y: r.y - d, w: r.w + 2 * d, h: r.h + 2 * d };
}

/** 카드 오른쪽 위 동그라미(정답 ✓ 노랑, 오답 ✕ 종이) — 색만으로 구분하지 않게(spec 17.7) */
function drawBadge(ctx: CanvasRenderingContext2D, cx: number, cy: number, kind: 'check' | 'cross'): void {
  ctx.beginPath();
  ctx.arc(cx, cy, 15.5, 0, Math.PI * 2);
  ctx.fillStyle = kind === 'check' ? YELLOW : PAPER2;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.beginPath();
  if (kind === 'check') {
    ctx.moveTo(cx - 6.5, cy + 0.5);
    ctx.lineTo(cx - 2, cy + 5);
    ctx.lineTo(cx + 7, cy - 5);
  } else {
    ctx.moveTo(cx - 5.5, cy - 5.5);
    ctx.lineTo(cx + 5.5, cy + 5.5);
    ctx.moveTo(cx + 5.5, cy - 5.5);
    ctx.lineTo(cx - 5.5, cy + 5.5);
  }
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';
}

/**
 * 낱말 카드(spec 17.5-5, v6): 종이 몸통 → (v12 비침, 떨어지는 카드만 — 21.3-1) → 4px 검은 테두리(카드 사각형 안쪽) → 검은 900 글자.
 * ghosts: 이번 프레임 장갑(#stage에 카드 아래로 그린 것). 없으면 비침 없음.
 * 사용자 결정(2026-11-27, "떨어지는 단어들은 그림자 없이"): 하드 섀도를 그리지 않고, 겨냥돼도 떠오르지 않고 제자리에 그린다
 * — 그린 자리 = 판정 사각형. 크기·위치·글자 크기 식·판정 사각형은 그대로.
 */
export function drawCards(ctx: CanvasRenderingContext2D, cards: readonly DrawCard[], ghosts?: readonly DrawGlove[]): void {
  const still = reducedMotion();
  const ghostGloves = ghostList(ghosts);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const c of cards) {
    if (c.status === 'gone') continue;
    let alpha = 1;
    let dx = 0;
    let bg = PAPER2;
    let tilt = 0;
    let scale = 1;
    if (c.status === 'fading') alpha = Math.max(0, 1 - c.statusMs / GAME.FADE_MS);
    if (c.status === 'wrong') {
      bg = RED;
      dx = shakeOffset(c.statusMs, GAME.WRONG_SHAKE_MS);
      if (!still && c.statusMs < GAME.WRONG_SHAKE_MS) tilt = WRONG_TILT_RAD;
    }
    if (c.status === 'caught') {
      bg = GREEN;
      if (!still && c.statusMs < CAUGHT_POP_MS) scale = 1 + CAUGHT_POP_SCALE * Math.sin((Math.PI * c.statusMs) / CAUGHT_POP_MS);
    }
    const r: Rect = { x: c.rect.x + dx, y: c.rect.y, w: c.rect.w, h: c.rect.h };
    const px = cachedCardFontSize(ctx, c.word, c.rect.w, c.rect.h);
    const transformed = tilt !== 0 || scale !== 1;
    if (transformed) {
      // 카드 가운데를 축으로 기울이기·팝(그리기만 — 판정 사각형은 그대로)
      ctx.save();
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      ctx.translate(cx, cy);
      if (tilt !== 0) ctx.rotate(tilt);
      if (scale !== 1) ctx.scale(scale, scale);
      ctx.translate(-cx, -cy);
    }
    ctx.globalAlpha = alpha;
    if (c.aimed && c.status === 'falling') {
      // 겨냥: 바깥에 노란 7px 고리 + 그 바깥 검은 3px 선(밝은 배경에서도 보이게). 흐림 없는 선만.
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      roundRect(ctx, grow(r, 8.5), CARD_RADIUS + 8.5);
      ctx.stroke();
      ctx.lineWidth = 7;
      ctx.strokeStyle = YELLOW;
      roundRect(ctx, grow(r, 3.5), CARD_RADIUS + 3.5);
      ctx.stroke();
    }
    // 몸통 → 테두리(선 굵기의 절반만큼 안으로 — 테두리가 카드 사각형 안에 들게)
    ctx.fillStyle = bg;
    roundRect(ctx, r, CARD_RADIUS);
    ctx.fill();
    // v12 비침(spec 21.3-1): 몸통 → 비침 → 테두리 → 글자. 떨어지는 카드만(정답·오답·흐려짐 제외)
    if (c.status === 'falling' && ghostGloves.length > 0) {
      drawGhostInCard(ctx, grow(r, -CARD_LINE), CARD_RADIUS - CARD_LINE, ghostGloves, CAMVIEW.GLOVE_GHOST_ALPHA);
    }
    ctx.lineWidth = CARD_LINE;
    ctx.strokeStyle = INK;
    roundRect(ctx, grow(r, -CARD_LINE / 2), CARD_RADIUS - CARD_LINE / 2);
    ctx.stroke();
    ctx.fillStyle = INK;
    if (c.status === 'caught') {
      // 윗부분 22%에 흰 광택 띠
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      roundRect(ctx, { x: r.x + 8, y: r.y + 5, w: r.w - 16, h: r.h * 0.22 }, 6);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.font = cardFont(Math.round(px * 0.85));
      ctx.fillText(c.word, r.x + r.w / 2, r.y + r.h * 0.36);
      ctx.font = cardFont(Math.max(16, Math.round(px * 0.6)), 800);
      ctx.fillText(c.ko, r.x + r.w / 2, r.y + r.h * 0.74, r.w - 16);
      drawBadge(ctx, r.x + r.w - 3, r.y + 1, 'check');
    } else {
      ctx.font = cardFont(px);
      ctx.fillText(c.word, r.x + r.w / 2, r.y + r.h / 2);
      if (c.status === 'wrong') drawBadge(ctx, r.x + r.w - 3, r.y + 1, 'cross');
    }
    if (transformed) ctx.restore();
  }
  ctx.globalAlpha = 1;
}

/** 커서 손 모양(spec 17.5-6): 둥근 장갑(편 손) / 둥근 네모 + 마디 선 3개(쥔 손). 좌표는 커서 가운데 기준, 1.25배로 그린다. */
const OPEN_HAND_D =
  'M-11 4 v-12 a3 3 0 0 1 6 0 v6 v-11 a3 3 0 0 1 6 0 v11 v-9 a3 3 0 0 1 6 0 v10 v-6 a3 3 0 0 1 6 0 v10 a12 12 0 0 1 -12 12 h-2 a10 10 0 0 1 -9 -6 l-5 -8 a3 3 0 0 1 5 -3 z';
let openHandPath: Path2D | null = null;
const HAND_SCALE = 1.25;

function drawHand(ctx: CanvasRenderingContext2D, x: number, y: number, closed: boolean, color: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(HAND_SCALE, HAND_SCALE);
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  if (closed) {
    roundRect(ctx, { x: -13, y: -11, w: 26, h: 22 }, 7);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.beginPath();
    for (const kx of [-5, 1, 7]) {
      ctx.moveTo(kx, -11);
      ctx.lineTo(kx, -3);
    }
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    if (!openHandPath) openHandPath = new Path2D(OPEN_HAND_D);
    ctx.translate(-1, -2);
    ctx.fill(openHandPath);
    ctx.lineWidth = 2.5;
    ctx.stroke(openHandPath);
  }
  ctx.restore();
}

/**
 * 손 커서(spec 17.5-6): 반지름 30px. 바깥 검은 12px 고리 → 안쪽 종이 6px 고리 → 쥠 정도(C)만큼 손 색 6px 호(위에서 시계 방향).
 * 검은 고리 + 흰 고리 두 겹이라 어떤 배경에서도 보인다. 화면 밖이면 투명도 0.35.
 */
export function drawCursors(ctx: CanvasRenderingContext2D, cursors: readonly DrawCursor[]): void {
  for (const c of cursors) {
    const color = trackColor(c.id);
    const R = 30;
    ctx.globalAlpha = c.offscreen ? 0.35 : 1;
    ctx.beginPath();
    ctx.arc(c.pos.x, c.pos.y, R, 0, Math.PI * 2);
    ctx.lineWidth = 12;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.strokeStyle = PAPER2;
    ctx.stroke();
    if (c.C > 0.01) {
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(c.pos.x, c.pos.y, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, c.C));
      ctx.stroke();
      ctx.lineCap = 'butt';
    }
    drawHand(ctx, c.pos.x, c.pos.y, c.closed, color);
  }
  ctx.globalAlpha = 1;
}

/** v11 만화 손(spec 19.3-3, v12 21절) */
export interface DrawGlove {
  id: number;
  /** 손바닥 중심(= 판정 점, 고리 자리) */
  pos: Point2;
  /** gloveShape()로 옮기고 크기를 맞춘 21점 */
  pts: readonly Point2[];
  unit: number;
  /** 손목 → 점9 방향(라디안) */
  angle: number;
  /** 쥠 점수 0~1 */
  C: number;
  /** 판정 결과(gesture.confirmed === 'CLOSED') */
  closed: boolean;
  offscreen: boolean;
}

const GLOVE_PALM = [0, 1, 2, 5, 9, 13, 17] as const;
const GLOVE_FINGERS = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, 16],
  [17, 18, 19, 20],
] as const;
const GLOVE_KNUCKLES = [6, 10, 14, 18] as const;
/** 화면 밖 손 투명도(spec 19.3-3 그대로) */
const OFFSCREEN_ALPHA = 0.35;
/** v12 판정 점 고리 선 = 반지름 22일 때 11/5/6px을 반지름 비율로(14 → 7/3.2/3.8, spec 21.5) */
const RING_INK_K = 11 / 22;
const RING_PAPER_K = 5 / 22;
const RING_ARC_K = 6 / 22;

function glovePath(ctx: CanvasRenderingContext2D, pts: readonly Point2[], idx: readonly number[], close: boolean): void {
  ctx.beginPath();
  idx.forEach((i, k) => {
    const p = pts[i]!;
    if (k === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  if (close) ctx.closePath();
}

/** 색 '#rrggbb' 두 개를 t만큼 섞기(a·(1−t) + b·t, sRGB 값 그대로 — 캔버스 알파 섞기와 같은 식) */
export function mixHex(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (v: number, sh: number): number => (v >> sh) & 255;
  const m = (sh: number): number => Math.round(ch(pa, sh) * (1 - t) + ch(pb, sh) * t);
  return `rgb(${m(16)}, ${m(8)}, ${m(0)})`;
}

interface GlovePaint {
  ink: string;
  color: string;
  sleeve: string;
}

/**
 * 장갑 하나(spec 19.3-3, v12 21.2): ① 검은 외곽(손바닥 다각형 채움 + 선, 손가락 폴리라인 w + 외곽) ② 같은 모양을 손 색으로
 * ③ 쥔 손 마디 선 ④ 손목 소매. 선 굵기는 unit 비율(외곽 0.16/0.22u 최소 4, 소매 0.07u 최소 2, 마디 0.05u 최소 1.5). 흐림·필터 없음.
 */
function paintGlove(ctx: CanvasRenderingContext2D, g: DrawGlove, paint: GlovePaint): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const out = gloveOutline(g.unit, g.closed);
  const u = g.unit;
  // ① 검은 외곽
  ctx.fillStyle = paint.ink;
  ctx.strokeStyle = paint.ink;
  ctx.lineWidth = out;
  glovePath(ctx, g.pts, GLOVE_PALM, true);
  ctx.fill();
  ctx.stroke();
  GLOVE_FINGERS.forEach((f, k) => {
    ctx.lineWidth = GLOVE_FINGER_W[k]! * u + out;
    glovePath(ctx, g.pts, f, false);
    ctx.stroke();
  });
  // ② 손 색
  ctx.fillStyle = paint.color;
  ctx.strokeStyle = paint.color;
  glovePath(ctx, g.pts, GLOVE_PALM, true);
  ctx.fill();
  GLOVE_FINGERS.forEach((f, k) => {
    ctx.lineWidth = GLOVE_FINGER_W[k]! * u;
    glovePath(ctx, g.pts, f, false);
    ctx.stroke();
  });
  // ③ 쥔 손: 마디 선(손목→점9에 수직, 길이 0.2u)
  const perp = g.angle + Math.PI / 2;
  if (g.closed) {
    const hx = Math.cos(perp) * 0.1 * u;
    const hy = Math.sin(perp) * 0.1 * u;
    ctx.beginPath();
    for (const i of GLOVE_KNUCKLES) {
      const p = g.pts[i]!;
      ctx.moveTo(p.x - hx, p.y - hy);
      ctx.lineTo(p.x + hx, p.y + hy);
    }
    ctx.lineWidth = Math.max(1.5, 0.05 * u);
    ctx.strokeStyle = paint.ink;
    ctx.stroke();
  }
  // ④ 손목 소매: 점0에 폭 1.0u·높이 0.34u, 손가락 반대쪽으로
  const w0 = g.pts[0]!;
  ctx.save();
  ctx.translate(w0.x, w0.y);
  ctx.rotate(perp);
  ctx.fillStyle = paint.sleeve;
  roundRect(ctx, { x: -0.5 * u, y: -0.06 * u, w: u, h: 0.34 * u }, 0.12 * u);
  ctx.fill();
  ctx.lineWidth = Math.max(2, 0.07 * u);
  ctx.strokeStyle = paint.ink;
  ctx.stroke();
  ctx.restore();
}

function endGloves(ctx: CanvasRenderingContext2D): void {
  ctx.globalAlpha = 1;
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';
}

/**
 * 장갑들(spec 21.2·21.3): v12부터 고리는 여기서 그리지 않는다(맨 위 층 drawPalmRings).
 * 놀이·손 확인·3·2·1·일시정지는 #stage에 카드보다 먼저(카드 아래), 결과 화면만 #cursor-layer(맨 위)에 그린다 — 부르는 쪽(App)이 고른다.
 */
export function drawGloves(ctx: CanvasRenderingContext2D, gloves: readonly DrawGlove[]): void {
  for (const g of gloves) {
    ctx.globalAlpha = g.offscreen ? OFFSCREEN_ALPHA : 1;
    paintGlove(ctx, g, { ink: INK, color: trackColor(g.id), sleeve: PAPER2 });
  }
  endGloves(ctx);
}

/**
 * 판정 점 고리(spec 21.3, 맨 위 층): 반지름 R, 검정 → 종이 → 쥠 정도(C)만큼 손 색 호(위에서 시계 방향), 쥔 손이면 가득.
 * 선 굵기는 반지름 비율(R 14 → 검정 7·종이 3.2·호 3.8). 화면 밖 손은 투명도 0.35.
 */
export function drawPalmRings(ctx: CanvasRenderingContext2D, rings: readonly DrawCursor[], R: number): void {
  for (const c of rings) {
    ctx.globalAlpha = c.offscreen ? OFFSCREEN_ALPHA : 1;
    const C = c.closed ? 1 : c.C;
    ctx.beginPath();
    ctx.arc(c.pos.x, c.pos.y, R, 0, Math.PI * 2);
    ctx.lineWidth = RING_INK_K * R;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = RING_PAPER_K * R;
    ctx.strokeStyle = PAPER2;
    ctx.stroke();
    if (C > 0.01) {
      ctx.lineWidth = RING_ARC_K * R;
      ctx.strokeStyle = trackColor(c.id);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(c.pos.x, c.pos.y, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, C));
      ctx.stroke();
      ctx.lineCap = 'butt';
    }
  }
  ctx.globalAlpha = 1;
}

/** 비침에 쓰는 장갑 + 둘레 사각형(카드와 겹치는지 사각형끼리만 비교, spec 21.3-1 성능) */
interface GhostGlove {
  g: DrawGlove;
  bounds: Rect;
}

function ghostList(gloves: readonly DrawGlove[] | undefined): GhostGlove[] {
  if (!gloves || gloves.length === 0) return [];
  return gloves.map((g) => ({ g, bounds: gloveBounds(g, gloveOutline(g.unit, g.closed)) }));
}

/**
 * 떨어지는 카드 안 비침(spec 21.3-1 ②): 카드 안쪽(테두리 안 둥근 사각형)으로 clip하고, 겹치는 장갑만 같은 모양으로 다시 그린다.
 * 카드 몸통은 불투명 종이(PAPER2)라, "장갑 그림 전체를 불투명도 a로 한 장처럼 얹은 것"과 같은 색이 되도록
 * 색을 미리 종이와 섞어(종이·(1−a) + 색·a) 불투명하게 그린다 — 장갑 안 외곽선·손 색이 서로 겹쳐 더 진해지지 않는다(21.3-1 대비 표의 색 그대로).
 * 화면 밖 손은 a × 0.35. 1번 → 2번 순서.
 */
function drawGhostInCard(ctx: CanvasRenderingContext2D, inner: Rect, radius: number, ghosts: readonly GhostGlove[], alpha: number): void {
  let clipped = false;
  for (const { g, bounds } of ghosts) {
    if (!rectsOverlap(bounds, inner)) continue;
    if (!clipped) {
      ctx.save();
      roundRect(ctx, inner, radius);
      ctx.clip();
      clipped = true;
    }
    const a = alpha * (g.offscreen ? OFFSCREEN_ALPHA : 1);
    paintGlove(ctx, g, { ink: mixHex(PAPER2, INK, a), color: mixHex(PAPER2, trackColor(g.id), a), sleeve: PAPER2 });
  }
  if (clipped) {
    ctx.restore();
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'miter';
  }
}

/**
 * DOM 큰 카드(손 확인 START) 비침(spec 21.3-1): 맨 위 층(#cursor-layer)에 카드 사각형(둥근 모서리 radius)으로 잘라 장갑을 불투명도 alpha로.
 * 이 층은 이 자리에 다른 그림이 없을 때(지운 직후) 불러야 한다 — 장갑을 그린 뒤 그 자리 알파에 alpha를 곱해(destination-in)
 * 장갑 그림 전체를 한 장처럼 옅게 한다(외곽선·손 색이 서로 겹쳐 진해지지 않음). 글자 위에도 옅게 얹힌다(대비 7.2 이상).
 */
export function drawGloveGhostIn(ctx: CanvasRenderingContext2D, rect: Rect, gloves: readonly DrawGlove[], alpha: number, radius = 14): void {
  const hits = ghostList(gloves).filter((h) => rectsOverlap(h.bounds, rect));
  if (hits.length === 0) return;
  ctx.save();
  roundRect(ctx, rect, radius);
  ctx.clip();
  drawGloves(
    ctx,
    hits.map((h) => h.g),
  );
  ctx.globalCompositeOperation = 'destination-in';
  ctx.globalAlpha = 1;
  ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.restore();
}

/** v11 작은 창 속 손 점(spec 19.3-2): 지름 14px 손 색 원 + 검은 3px 테두리, 화면 밖 손은 투명도 0.35 */
export function drawMiniDots(ctx: CanvasRenderingContext2D, dots: readonly { id: number; pos: Point2; offscreen: boolean }[]): void {
  for (const d of dots) {
    ctx.globalAlpha = d.offscreen ? 0.35 : 1;
    ctx.beginPath();
    ctx.arc(d.pos.x, d.pos.y, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = trackColor(d.id);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** 디버그: 21점 뼈대 */
const BONES: readonly (readonly [number, number])[] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];

export function drawSkeleton(ctx: CanvasRenderingContext2D, pts: readonly Point2[], color: string): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  for (const [a, b] of BONES) {
    const p = pts[a];
    const q = pts[b];
    if (!p || !q) continue;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(q.x, q.y);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  for (const p of pts) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function trackColor(id: number): string {
  return TRACK_COLORS[(id - 1) % TRACK_COLORS.length] ?? YELLOW;
}
