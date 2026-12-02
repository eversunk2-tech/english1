// v11 카메라 화면(spec 19.3): 작게(기본)·크게·숨기기. 순수 함수 — 작은 창 사각형과 창 속 손 점 자리.
import { CAMVIEW } from '../config.ts';
import type { Rect, Viewport } from '../game/types.ts';
import type { Point2 } from '../hand/tracker.ts';

export type CamView = 'small' | 'large' | 'hidden';
export const CAM_VIEWS: readonly CamView[] = ['small', 'large', 'hidden'];

/** small|large|hidden만 받는다(대소문자 그대로, 빈 값·다른 값은 null) */
export function parseCamView(s: unknown): CamView | null {
  return s === 'small' || s === 'large' || s === 'hidden' ? s : null;
}

/** 작은 창이 보이는 화면: 손 확인·3·2·1·놀이·일시정지(시작·준비·결과·오류에서는 숨김, spec 19.3-2) */
const MINI_SCREENS = new Set(['handcheck', 'countdown', 'playing', 'paused']);

/**
 * "작게"의 작은 창 사각형(CSS px, 왼쪽 아래). 높이 = clamp(120, 0.19·H, 200), 너비 = 높이·W/H(화면과 같은 비),
 * 손 확인 화면은 둘 다 ×1.4. 창을 보이지 않는 화면이면 null. (safe-area는 CSS에서 더 띄운다 — 여기서는 16px 기준)
 */
export function miniRect(vp: Viewport, screen: string): Rect | null {
  if (!MINI_SCREENS.has(screen)) return null;
  const W = Math.max(1, vp.W);
  const H = Math.max(1, vp.H);
  const base = Math.min(CAMVIEW.MINI_H_MAX, Math.max(CAMVIEW.MINI_H_MIN, CAMVIEW.MINI_H_RATIO * H));
  const k = screen === 'handcheck' ? CAMVIEW.HANDCHECK_SCALE : 1;
  const h = base * k;
  const w = (h * W) / H;
  return { x: CAMVIEW.MINI_GAP, y: H - CAMVIEW.MINI_GAP - h, w, h };
}

/** 화면 위 손바닥 중심 → 작은 창 속 같은 비율의 자리(창 = 화면 전체의 축소판) */
export function miniDot(pos: Point2, vp: Viewport, rect: Rect): Point2 {
  return { x: rect.x + (pos.x * rect.w) / Math.max(1, vp.W), y: rect.y + (pos.y * rect.h) / Math.max(1, vp.H) };
}

/**
 * v12 장갑을 그리는 층(spec 21.3): 손 확인·3·2·1·놀이·일시정지 → `stage`(#stage, 카드보다 먼저 = 카드 아래),
 * 결과 → `top`(#cursor-layer, 맨 위 — 결과 바탕이 불투명 종이라 아래에 그리면 안 보임), 그 밖(시작·준비·오류) → null(그리지 않음).
 */
export function gloveLayer(screen: string): 'stage' | 'top' | null {
  if (screen === 'handcheck' || screen === 'countdown' || screen === 'playing' || screen === 'paused') return 'stage';
  if (screen === 'result') return 'top';
  return null;
}
