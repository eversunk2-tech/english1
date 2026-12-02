import { describe, expect, it } from 'vitest';
import { gloveLayer, miniDot, miniRect, parseCamView } from '../../src/app/camView.ts';
import { CAMVIEW, STORAGE_KEYS } from '../../src/config.ts';

// spec 19.3-2: 높이 = clamp(120, 0.19·H, 200), 너비 = 높이·W/H, 왼쪽 아래 16px, 손 확인 ×1.4 — 기대값은 여기서 식으로 따로 계산한다
function expected(W: number, H: number, k: number): { x: number; y: number; w: number; h: number } {
  const h = Math.min(200, Math.max(120, 0.19 * H)) * k;
  const w = (h * W) / H;
  return { x: 16, y: H - 16 - h, w, h };
}

const SIZES = [
  { W: 1180, H: 820, play: [16, 648, 224, 156], hc: [16, 586, 314, 218] },
  { W: 820, H: 1180, play: [16, 964, 139, 200], hc: [16, 884, 195, 280] },
  { W: 1024, H: 768, play: [16, 606, 195, 146], hc: [16, 548, 272, 204] },
  { W: 768, H: 1024, play: [16, 814, 146, 194], hc: [16, 736, 204, 272] },
] as const;

describe('camView (spec 19.3)', () => {
  it('설정값과 저장 키', () => {
    expect(CAMVIEW).toMatchObject({ DEFAULT: 'small', MINI_H_RATIO: 0.19, MINI_H_MIN: 120, MINI_H_MAX: 200, MINI_GAP: 16, HANDCHECK_SCALE: 1.4, GLOVE_UNIT_RATIO: 0.06, GLOVE_RING_R: 14, GLOVE_GHOST_ALPHA: 0.3 });
    expect(CAMVIEW.GLOVE_OUTLINE_RATIO).toEqual({ open: 0.16, closed: 0.22, min: 4 });
    expect('GLOVE_MIN_UNIT_RATIO' in CAMVIEW).toBe(false);
    expect(Object.isFrozen(CAMVIEW.GLOVE_OUTLINE_RATIO)).toBe(true);
    expect(Object.isFrozen(CAMVIEW)).toBe(true);
    expect(STORAGE_KEYS.cameraView).toBe('catchword.cameraView');
  });

  it('parseCamView: small|large|hidden만, 대소문자·빈 값·big → null', () => {
    expect(parseCamView('small')).toBe('small');
    expect(parseCamView('large')).toBe('large');
    expect(parseCamView('hidden')).toBe('hidden');
    for (const bad of ['Small', 'HIDDEN', '', 'big', ' small', null, undefined, 1]) expect(parseCamView(bad), String(bad)).toBe(null);
  });

  it('miniRect: 화면 4종 놀이·손 확인이 식과 같고(19.3-2 표와 ±1px), 창 비 = 화면 비', () => {
    for (const s of SIZES) {
      const vp = { W: s.W, H: s.H };
      for (const [screen, k, table] of [
        ['playing', 1, s.play],
        ['countdown', 1, s.play],
        ['paused', 1, s.play],
        ['handcheck', 1.4, s.hc],
      ] as const) {
        const r = miniRect(vp, screen)!;
        const e = expected(s.W, s.H, k);
        const tag = `${s.W}×${s.H} ${screen}`;
        expect(r, tag).not.toBeNull();
        expect(r.x, tag).toBeCloseTo(e.x, 6);
        expect(r.y, tag).toBeCloseTo(e.y, 6);
        expect(r.w, tag).toBeCloseTo(e.w, 6);
        expect(r.h, tag).toBeCloseTo(e.h, 6);
        const [tx, ty, tw, th] = table;
        expect(Math.abs(r.x - tx), tag).toBeLessThanOrEqual(1);
        expect(Math.abs(r.y - ty), tag).toBeLessThanOrEqual(1);
        expect(Math.abs(r.w - tw), tag).toBeLessThanOrEqual(1);
        expect(Math.abs(r.h - th), tag).toBeLessThanOrEqual(1);
        expect(Math.abs(r.w / r.h - s.W / s.H), tag).toBeLessThanOrEqual(0.01);
        // 화면 안, 왼쪽 아래
        expect(r.y + r.h, tag).toBeCloseTo(s.H - 16, 6);
      }
    }
  });

  it('miniRect: 높이 120~200으로 자름', () => {
    expect(miniRect({ W: 400, H: 300 }, 'playing')!.h).toBe(120);
    expect(miniRect({ W: 1600, H: 1400 }, 'playing')!.h).toBe(200);
    expect(miniRect({ W: 1600, H: 1400 }, 'handcheck')!.h).toBeCloseTo(280, 6);
  });

  it('miniRect: 시작·준비·결과·오류에서는 null', () => {
    for (const screen of ['start', 'loading', 'result', 'error']) expect(miniRect({ W: 1180, H: 820 }, screen), screen).toBeNull();
  });

  it('miniDot: 화면 가운데 → 창 가운데, 오른쪽 아래 → 창 오른쪽 아래, 왼쪽 위 → 창 왼쪽 위', () => {
    const vp = { W: 1180, H: 820 };
    const r = miniRect(vp, 'playing')!;
    const c = miniDot({ x: 590, y: 410 }, vp, r);
    expect(c.x).toBeCloseTo(r.x + r.w / 2, 6);
    expect(c.y).toBeCloseTo(r.y + r.h / 2, 6);
    const br = miniDot({ x: 1180, y: 820 }, vp, r);
    expect(br.x).toBeCloseTo(r.x + r.w, 6);
    expect(br.y).toBeCloseTo(r.y + r.h, 6);
    const tl = miniDot({ x: 0, y: 0 }, vp, r);
    expect(tl).toEqual({ x: r.x, y: r.y });
  });

  it('gloveLayer (v12 spec 21.3): 손 확인·3·2·1·놀이·일시정지 → stage, 결과 → top, 시작·준비·오류 → null', () => {
    for (const sc of ['handcheck', 'countdown', 'playing', 'paused']) expect(gloveLayer(sc), sc).toBe('stage');
    expect(gloveLayer('result')).toBe('top');
    for (const sc of ['start', 'loading', 'error', '', 'other']) expect(gloveLayer(sc), sc).toBe(null);
  });
});
