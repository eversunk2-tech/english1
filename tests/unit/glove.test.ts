import { describe, expect, it } from 'vitest';
import { gloveShape } from '../../src/render/glove.ts';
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

describe('gloveShape (spec 19.3-3)', () => {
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

  it('pos − raw만큼 모든 점이 옮겨진다(크면 크기 그대로)', () => {
    const p = hand(300, 400, 100);
    const raw = palm(p);
    const pos = { x: raw.x + 12, y: raw.y - 7 };
    const g = gloveShape(p, pos, raw, 50)!;
    expect(g).not.toBeNull();
    g.pts.forEach((q, i) => {
      expect(q.x).toBeCloseTo(p[i]!.x + 12, 9);
      expect(q.y).toBeCloseTo(p[i]!.y - 7, 9);
    });
    expect(g.unit).toBeCloseTo(100, 9);
    // 손목 → 점9가 위쪽(−y)
    expect(g.angle).toBeCloseTo(-Math.PI / 2, 9);
  });

  it('unit이 최소보다 작으면 손바닥 중심(= pos)을 축으로 키운다 — 손바닥 중심 그대로, |0−9| = 최소', () => {
    const p = hand(500, 500, 30);
    const raw = palm(p);
    const pos = { x: raw.x + 5, y: raw.y + 5 };
    const g = gloveShape(p, pos, raw, 61.5)!;
    expect(g.unit).toBeCloseTo(61.5, 9);
    expect(Math.hypot(g.pts[9]!.x - g.pts[0]!.x, g.pts[9]!.y - g.pts[0]!.y)).toBeCloseTo(61.5, 9);
    const c = palm(g.pts);
    expect(c.x).toBeCloseTo(pos.x, 9);
    expect(c.y).toBeCloseTo(pos.y, 9);
    // 모양(비율)은 그대로: 점마다 pos에서 같은 배율
    const k = 61.5 / 30;
    g.pts.forEach((q, i) => {
      expect(q.x - pos.x).toBeCloseTo((p[i]!.x + 5 - pos.x) * k, 9);
      expect(q.y - pos.y).toBeCloseTo((p[i]!.y + 5 - pos.y) * k, 9);
    });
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
