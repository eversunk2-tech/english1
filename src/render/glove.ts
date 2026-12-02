// 만화 손(장갑) 모양(spec 19.3-3 → v12 21.2). 순수 함수 — 21점을 평활한 커서 자리로 옮기고, 손바닥 중심을 축으로 정해진 크기로 맞춘다.
// 판정은 바뀌지 않는다: 손바닥 중심(= pos = 판정 점)은 그대로다.
import { CAMVIEW } from '../config.ts';
import type { Rect } from '../game/types.ts';
import type { Point2 } from '../hand/tracker.ts';

export interface GloveShape {
  /** 옮기고 크기를 맞춘 21점(화면 px) */
  pts: Point2[];
  /** |점0 − 점9|(화면 px, 맞춘 뒤 = 인자 unit) */
  unit: number;
  /** 손목(점0) → 점9 방향 각도(라디안, atan2) */
  angle: number;
}

const finite = (p: Point2 | undefined): p is Point2 => !!p && Number.isFinite(p.x) && Number.isFinite(p.y);

/**
 * screenLandmarks: 화면 px 21점(3.3 변환 그대로), pos: 평활한 커서 자리, raw: 이번 원시 손바닥 중심,
 * unit: 손 그림의 정해진 크기(px, v12 = `CAMVIEW.GLOVE_UNIT_RATIO·min(W,H)`).
 * 늘 손바닥 중심(pos)을 축으로 `unit / 원래 unit`배(키우기·줄이기 모두, spec 21.2). unit이 유한한 양수가 아니면 크기는 그대로.
 * 21점이 아니거나 NaN이 있으면(또는 점0과 점9가 겹쳐 크기를 알 수 없으면) null. 입력 배열은 바꾸지 않는다.
 */
export function gloveShape(screenLandmarks: readonly Point2[], pos: Point2, raw: Point2, unit: number): GloveShape | null {
  if (!Array.isArray(screenLandmarks) || screenLandmarks.length !== 21) return null;
  if (!finite(pos) || !finite(raw) || !screenLandmarks.every(finite)) return null;
  const dx = pos.x - raw.x;
  const dy = pos.y - raw.y;
  let pts = screenLandmarks.map((p) => ({ x: p.x + dx, y: p.y + dy }));
  const p0 = pts[0]!;
  const p9 = pts[9]!;
  let u = Math.hypot(p9.x - p0.x, p9.y - p0.y);
  if (!(u > 1e-6)) return null;
  const angle = Math.atan2(p9.y - p0.y, p9.x - p0.x);
  if (Number.isFinite(unit) && unit > 0) {
    const k = unit / u;
    pts = pts.map((p) => ({ x: pos.x + (p.x - pos.x) * k, y: pos.y + (p.y - pos.y) * k }));
    u = unit;
  }
  return { pts, unit: u, angle };
}

/** 검은 외곽선 두께(px): 편 손 0.16·unit, 쥔 손 0.22·unit, 최소 4px(spec 21.2) */
export function gloveOutline(unit: number, closed: boolean): number {
  const r = CAMVIEW.GLOVE_OUTLINE_RATIO;
  return Math.max(r.min, (closed ? r.closed : r.open) * unit);
}

/** 손가락 폭 = unit × (엄지, 검지, 중지, 약지, 새끼) — 그리기(canvasRenderer)와 둘레 사각형이 같은 값을 쓴다 */
export const GLOVE_FINGER_W = [0.36, 0.34, 0.35, 0.33, 0.28] as const;
/** 손목 소매: 점0에서 폭 1.0u·높이 0.34u(손가락 반대쪽으로 0.28u) — 가장 먼 모서리까지 약 0.61u */
const SLEEVE_REACH = Math.hypot(0.5, 0.34);

/**
 * 장갑 둘레 사각형(spec 21.3-1 비침 겹침 비교용): 21점 + 손가락 폭 반 + 외곽선 반, 손목 소매 모서리까지 담는다.
 * 넉넉하게(실제 그림보다 조금 클 수 있음) — 겹침 비교만 하고, 그리기는 카드 안쪽으로 clip한다.
 */
export function gloveBounds(shape: { pts: readonly Point2[]; unit: number }, outline: number): Rect {
  const u = shape.unit;
  const pad = (Math.max(...GLOVE_FINGER_W) * u) / 2 + outline / 2;
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of shape.pts) {
    if (p.x < x0) x0 = p.x;
    if (p.y < y0) y0 = p.y;
    if (p.x > x1) x1 = p.x;
    if (p.y > y1) y1 = p.y;
  }
  x0 -= pad;
  y0 -= pad;
  x1 += pad;
  y1 += pad;
  const w0 = shape.pts[0];
  if (w0) {
    // 소매 선(0.07u, 최소 2)의 반까지
    const s = SLEEVE_REACH * u + Math.max(2, 0.07 * u) / 2;
    x0 = Math.min(x0, w0.x - s);
    y0 = Math.min(y0, w0.y - s);
    x1 = Math.max(x1, w0.x + s);
    y1 = Math.max(y1, w0.y + s);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** 두 사각형이 겹치나(넓이가 있는 겹침만 — 변이 맞닿기만 하면 false) */
export function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}
