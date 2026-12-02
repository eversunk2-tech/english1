// v11 큰 만화 손(장갑) 모양(spec 19.3-3). 순수 함수 — 21점을 평활한 커서 자리로 옮기고, 너무 작으면 손바닥 중심을 축으로 키운다.
// 판정은 바뀌지 않는다: 손바닥 중심(= pos = 판정 점)은 그대로다.
import type { Point2 } from '../hand/tracker.ts';

export interface GloveShape {
  /** 옮기고(필요하면) 키운 21점(화면 px) */
  pts: Point2[];
  /** |점0 − 점9|(화면 px, 키운 뒤) */
  unit: number;
  /** 손목(점0) → 점9 방향 각도(라디안, atan2) */
  angle: number;
}

const finite = (p: Point2 | undefined): p is Point2 => !!p && Number.isFinite(p.x) && Number.isFinite(p.y);

/**
 * screenLandmarks: 화면 px 21점(3.3 변환 그대로), pos: 평활한 커서 자리, raw: 이번 원시 손바닥 중심, minUnit: 손 그림 최소 크기(px).
 * 21점이 아니거나 NaN이 있으면(또는 점0과 점9가 겹쳐 크기를 알 수 없으면) null. 입력 배열은 바꾸지 않는다.
 */
export function gloveShape(screenLandmarks: readonly Point2[], pos: Point2, raw: Point2, minUnit: number): GloveShape | null {
  if (!Array.isArray(screenLandmarks) || screenLandmarks.length !== 21) return null;
  if (!finite(pos) || !finite(raw) || !screenLandmarks.every(finite)) return null;
  const dx = pos.x - raw.x;
  const dy = pos.y - raw.y;
  let pts = screenLandmarks.map((p) => ({ x: p.x + dx, y: p.y + dy }));
  const p0 = pts[0]!;
  const p9 = pts[9]!;
  let unit = Math.hypot(p9.x - p0.x, p9.y - p0.y);
  if (!(unit > 1e-6)) return null;
  const angle = Math.atan2(p9.y - p0.y, p9.x - p0.x);
  if (Number.isFinite(minUnit) && unit < minUnit) {
    const k = minUnit / unit;
    pts = pts.map((p) => ({ x: pos.x + (p.x - pos.x) * k, y: pos.y + (p.y - pos.y) * k }));
    unit = minUnit;
  }
  return { pts, unit, angle };
}
