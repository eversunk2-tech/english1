import { describe, expect, it } from 'vitest';
import { gloveBounds, gloveOutline, gloveShape, rectsOverlap } from '../../src/render/glove.ts';
import { CAMVIEW } from '../../src/config.ts';
import type { Point2 } from '../../src/hand/tracker.ts';

/** 손목(0) 아래, 손가락 위로 편 손 21점(화면 px). unit = |0−9| = size */
function hand(cx: number, cy: number, size: number): Point2[] {
  const L: [number, number][] = [
    [0, 0], [-0.36, -0.14], [-0.62, -0.36], [-0.8, -0.6], [-0.95, -0.82],
    [-0.33, -0.86], [-0.39, -1.26], [-0.42, -1.52], [-0.44, -1.74],
    [0, -1], [0, -1.43], [0, -1.71], [0, -1.96],
    [0.28, -0.93], [0.33, -1.31], [0.36, -1.56], [0.38, -1.78],
    [0.52, -0.8], [0.62, -1.08], [0.68, -1.27], [0.73, -1.45],
  ];
  return L.map(([x, y]) => ({ x: cx + x * size, y: cy + y * size }));
}

/** 손바닥 중심(점 0·5·9·13·17 평균, spec 3.4) */
function palm(p: readonly Point2[]): Point2 {
  const idx = [0, 5, 9, 13, 17];
  return { x: idx.reduce((a, i) => a + p[i]!.x, 0) / 5, y: idx.reduce((a, i) => a + p[i]!.y, 0) / 5 };
}

describe('gloveShape (spec 19.3-3 → v12 21.2 크기 고정)', () => {
  it('21점이 아니거나 NaN이면 null', () => {
    const p = hand(300, 300, 100);
    const c = palm(p);
    expect(gloveShape(p.slice(0, 20), c, c, 10)).toBeNull();
    expect(gloveShape([...p, { x: 1, y: 1 }], c, c, 10)).toBeNull();
    expect(gloveShape([], c, c, 10)).toBeNull();
    const bad = p.slice();
    bad[7] = { x: NaN, y: 3 };
    expect(gloveShape(bad, c, c, 10)).toBeNull();
    expect(gloveShape(p, { x: NaN, y: 0 }, c, 10)).toBeNull();
    expect(gloveShape(p, c, { x: 0, y: Infinity }, 10)).toBeNull();
  });

  it('pos − raw만큼 모든 점이 옮겨진다(같은 크기 손: unit = 인자 → 배율 1)', () => {
    const p = hand(300, 400, 100);
    const raw = palm(p);
    const pos = { x: raw.x + 12, y: raw.y - 7 };
    const g = gloveShape(p, pos, raw, 100)!;
    expect(g).not.toBeNull();
    g.pts.forEach((q, i) => {
      expect(q.x).toBeCloseTo(p[i]!.x + 12, 9);
      expect(q.y).toBeCloseTo(p[i]!.y - 7, 9);
    });
    expect(g.unit).toBeCloseTo(100, 9);
    // 손목 → 점9가 위쪽(−y)
    expect(g.angle).toBeCloseTo(-Math.PI / 2, 9);
  });

  it('크면 줄인다(v12): unit 100 → 49.2, 손바닥 중심 = pos, 점마다 pos에서 같은 배율', () => {
    const p = hand(300, 400, 100);
    const raw = palm(p);
    const pos = { x: raw.x - 9, y: raw.y + 4 };
    const g = gloveShape(p, pos, raw, 49.2)!;
    expect(g.unit).toBeCloseTo(49.2, 9);
    expect(Math.hypot(g.pts[9]!.x - g.pts[0]!.x, g.pts[9]!.y - g.pts[0]!.y)).toBeCloseTo(49.2, 9);
    const c = palm(g.pts);
    expect(c.x).toBeCloseTo(pos.x, 9);
    expect(c.y).toBeCloseTo(pos.y, 9);
    const k = 49.2 / 100;
    g.pts.forEach((q, i) => {
      expect(q.x - pos.x).toBeCloseTo((p[i]!.x - 9 - pos.x) * k, 9);
      expect(q.y - pos.y).toBeCloseTo((p[i]!.y + 4 - pos.y) * k, 9);
    });
    expect(g.angle).toBeCloseTo(-Math.PI / 2, 9);
  });

  it('작으면 키운다: unit 30 → 49.2, 손바닥 중심(= pos) 그대로, |0−9| = 49.2', () => {
    const p = hand(500, 500, 30);
    const raw = palm(p);
    const pos = { x: raw.x + 5, y: raw.y + 5 };
    const g = gloveShape(p, pos, raw, 49.2)!;
    expect(g.unit).toBeCloseTo(49.2, 9);
    expect(Math.hypot(g.pts[9]!.x - g.pts[0]!.x, g.pts[9]!.y - g.pts[0]!.y)).toBeCloseTo(49.2, 9);
    const c = palm(g.pts);
    expect(c.x).toBeCloseTo(pos.x, 9);
    expect(c.y).toBeCloseTo(pos.y, 9);
    // 모양(비율)은 그대로: 점마다 pos에서 같은 배율
    const k = 49.2 / 30;
    g.pts.forEach((q, i) => {
      expect(q.x - pos.x).toBeCloseTo((p[i]!.x + 5 - pos.x) * k, 9);
      expect(q.y - pos.y).toBeCloseTo((p[i]!.y + 5 - pos.y) * k, 9);
    });
  });

  it('거리와 상관없이 같은 크기: 손 크기 40·165 모두 unit = 0.06·min(W,H)', () => {
    const U = CAMVIEW.GLOVE_UNIT_RATIO * Math.min(1180, 820);
    expect(U).toBeCloseTo(49.2, 9);
    for (const size of [40, 165]) {
      const p = hand(600, 400, size);
      const c = palm(p);
      expect(gloveShape(p, c, c, U)!.unit).toBeCloseTo(U, 9);
    }
  });

  it('같은 입력 = 같은 결과, 입력 배열을 바꾸지 않는다', () => {
    const p = hand(200, 260, 20);
    const copy = JSON.parse(JSON.stringify(p)) as Point2[];
    const raw = palm(p);
    const pos = { x: 210, y: 250 };
    const a = gloveShape(p, pos, raw, 60);
    const b = gloveShape(p, pos, raw, 60);
    expect(a).toEqual(b);
    expect(p).toEqual(copy);
    expect(pos).toEqual({ x: 210, y: 250 });
  });
});

describe('외곽선·둘레 사각형·겹침 (spec 21.2·21.3-1)', () => {
  it('gloveOutline: 편 0.16u / 쥔 0.22u, 최소 4px', () => {
    expect(gloveOutline(49.2, false)).toBeCloseTo(0.16 * 49.2, 9);
    expect(gloveOutline(49.2, true)).toBeCloseTo(0.22 * 49.2, 9);
    expect(gloveOutline(10, false)).toBe(4);
    expect(gloveOutline(10, true)).toBe(4);
  });

  it('gloveBounds가 21점을 모두 담는다(손가락 폭 반 + 외곽선 반 포함)', () => {
    for (const size of [20, 49.2, 120]) {
      const p = hand(400, 300, size);
      const c = palm(p);
      const g = gloveShape(p, c, c, size)!;
      for (const closed of [false, true]) {
        const out = gloveOutline(g.unit, closed);
        const b = gloveBounds(g, out);
        const pad = (0.36 * g.unit) / 2 + out / 2;
        for (const q of g.pts) {
          expect(q.x - pad).toBeGreaterThanOrEqual(b.x - 1e-9);
          expect(q.y - pad).toBeGreaterThanOrEqual(b.y - 1e-9);
          expect(q.x + pad).toBeLessThanOrEqual(b.x + b.w + 1e-9);
          expect(q.y + pad).toBeLessThanOrEqual(b.y + b.h + 1e-9);
        }
        // 손목 소매(점0에서 폭 1u, 아래로 0.28u)까지
        expect(b.y + b.h).toBeGreaterThanOrEqual(g.pts[0]!.y + 0.28 * g.unit);
        expect(b.x).toBeLessThanOrEqual(g.pts[0]!.x - 0.5 * g.unit);
      }
    }
  });

  it('rectsOverlap: 겹치면 true, 변이 맞닿기만 하면 false, 떨어지면 false', () => {
    const a = { x: 0, y: 0, w: 10, h: 10 };
    expect(rectsOverlap(a, { x: 5, y: 5, w: 10, h: 10 })).toBe(true);
    expect(rectsOverlap(a, { x: 2, y: 2, w: 2, h: 2 })).toBe(true);
    expect(rectsOverlap(a, { x: 10, y: 0, w: 5, h: 5 })).toBe(false);
    expect(rectsOverlap(a, { x: 0, y: 10, w: 5, h: 5 })).toBe(false);
    expect(rectsOverlap(a, { x: -5, y: -5, w: 5, h: 5 })).toBe(false);
    expect(rectsOverlap(a, { x: 20, y: 20, w: 5, h: 5 })).toBe(false);
    expect(rectsOverlap({ x: 5, y: 5, w: 10, h: 10 }, a)).toBe(true);
  });
});
