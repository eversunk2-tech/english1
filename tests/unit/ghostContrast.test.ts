import { describe, expect, it } from 'vitest';
import { CAMVIEW } from '../../src/config.ts';
import { mixHex } from '../../src/render/canvasRenderer.ts';

// spec 21.3-1 카드 너머 비침 대비 — 기대값은 여기서 WCAG 식으로 따로 계산한다(색 섞기는 캔버스처럼 sRGB 값 그대로).
const INK = '#141414';
const PAPER = '#fffdf7';
const HANDS = { yellow: '#ffd400', sky: '#7fd4ff' };
const A = CAMVIEW.GLOVE_GHOST_ALPHA;

type RGB = [number, number, number];
const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
/** a·(1−t) + b·t */
const mix = (a: RGB, b: RGB, t: number): RGB => a.map((v, i) => v * (1 - t) + b[i]! * t) as RGB;
function lum(c: RGB): number {
  const f = (v: number): number => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
}
function contrast(a: RGB, b: RGB): number {
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

describe('카드 너머 비침 대비 (spec 21.3-1)', () => {
  const ink = rgb(INK);
  const paper = rgb(PAPER);

  it('비침 불투명도는 0.3', () => {
    expect(A).toBe(0.3);
  });

  it('① 한 손 비침 외곽선 위 글자 ≥ 4.5 (약 8.1)', () => {
    const c = contrast(ink, mix(paper, ink, A));
    expect(c).toBeGreaterThanOrEqual(4.5);
    expect(c).toBeGreaterThan(7.5);
  });

  it('② 두 손 비침이 겹친 외곽선(가장 진한 곳) ≥ 4.5 (약 5.0)', () => {
    const c = contrast(ink, mix(mix(paper, ink, A), ink, A));
    expect(c).toBeGreaterThanOrEqual(4.5);
  });

  it('③ 손 색 면(노랑·하늘 × 0.3) 위 글자 ≥ 4.5', () => {
    for (const [name, hex] of Object.entries(HANDS)) {
      expect(contrast(ink, mix(paper, rgb(hex), A)), name).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('④ DOM START: 글자·종이 모두 손 색 0.3 섞임 ≥ 4.5 (약 7.2), 외곽선만 지나는 곳 ≥ 4.5', () => {
    for (const [name, hex] of Object.entries(HANDS)) {
      const h = rgb(hex);
      const c = contrast(mix(ink, h, A), mix(paper, h, A));
      expect(c, name).toBeGreaterThanOrEqual(4.5);
      expect(c, name).toBeGreaterThan(7);
    }
    expect(contrast(ink, mix(paper, ink, A))).toBeGreaterThanOrEqual(4.5);
  });

  it('(그리지 않는 이유) 빨강 오답 카드 위 비침 외곽선은 4.5 아래', () => {
    expect(contrast(ink, mix(rgb('#ff4a1c'), ink, A))).toBeLessThan(4.5);
  });

  it('mixHex(캔버스 비침 색 미리 섞기)가 같은 식: 종이·(1−a) + 색·a', () => {
    for (const hex of [INK, HANDS.yellow, HANDS.sky]) {
      const want = mix(paper, rgb(hex), A).map(Math.round);
      expect(mixHex(PAPER, hex, A)).toBe(`rgb(${want[0]}, ${want[1]}, ${want[2]})`);
    }
  });
});
