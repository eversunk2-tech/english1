import { describe, expect, it } from 'vitest';
import questionsJson from '../../src/data/questions.json';
import veryhardJson from '../../src/data/veryhard.json';
import { PLAY_BG } from '../../src/config.ts';
import { miniRect } from '../../src/app/camView.ts';
import { SCENE_IDS } from '../../src/app/sceneBag.ts';
import { bandHeight } from '../../src/game/layout.ts';
import type { QuestionsFile, Rect } from '../../src/game/types.ts';
import { ACCENT_FILLS, baseSvg, moverMotion, moverSvg, sceneSvg, spotBox, spotsArea, spotsOf } from '../../src/render/playBg.ts';

// spec 20.9 playBg.test ①~⑤ (H2~H5)

const SCREENS: [number, number][] = [
  [1024, 768],
  [1180, 820],
  [768, 1024],
  [820, 1180],
];
const overlap = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

function lum(hex: string): number {
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const f = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(v[0]!) + 0.7152 * f(v[1]!) + 0.0722 * f(v[2]!);
}

describe('playBg (spec 20.2·20.5·20.9)', () => {
  it('장면 10개 id = SCENE_IDS 순서, 장면마다 켜지는 자리 10개', () => {
    expect(PLAY_BG.SCENES.map((s) => s.id)).toEqual([...SCENE_IDS]);
    for (const s of PLAY_BG.SCENES) expect(s.spots.length, s.id).toBe(10);
    expect(PLAY_BG.SPOT_DELAY_MS).toBe(250);
    expect(PLAY_BG.SPOT_FADE_MS).toBe(300);
    expect(PLAY_BG.HALO).toBe(2);
    expect(PLAY_BG.THUMB_SCALE).toEqual({ land: 0.15, port: 0.17 });
    expect(Object.isFrozen(PLAY_BG)).toBe(true);
    expect(Object.isFrozen(PLAY_BG.SCENES[0]!.spots[0])).toBe(true);
  });

  it('① 10장면 × 화면 4종: 자리 10개가 놀이 영역 안이고 작은 창(놀이·손 확인 1.4배)과 겹치지 않는다', () => {
    for (const [W, H] of SCREENS) {
      const bandH = bandHeight(H);
      const minis = [miniRect({ W, H }, 'playing')!, miniRect({ W, H }, 'handcheck')!];
      for (const id of SCENE_IDS) {
        const spots = spotsOf(id, W, H, bandH);
        expect(spots.length).toBe(10);
        spots.forEach((sp, i) => {
          const tag = `${id} ${W}x${H} #${i}`;
          expect(sp.y - sp.size, tag).toBeGreaterThanOrEqual(bandH);
          const b = spotBox(sp);
          expect(b.y, tag).toBeGreaterThanOrEqual(bandH);
          expect(b.x, tag).toBeGreaterThanOrEqual(0);
          expect(b.x + b.w, tag).toBeLessThanOrEqual(W);
          expect(b.y + b.h, tag).toBeLessThanOrEqual(H);
          for (const m of minis) expect(overlap(b, m), `${tag} vs mini`).toBe(false);
        });
      }
    }
  });

  it('② SVG에 글자·바깥 주소·카드 종이색·겨냥 노랑 면이 없다(H4)', () => {
    for (const [W, H] of SCREENS) {
      const bandH = bandHeight(H);
      for (const id of SCENE_IDS) {
        const all = [
          sceneSvg(id, W, H, bandH),
          sceneSvg(id, W, H, bandH, { lit: 10 }),
          sceneSvg(id, W, H, bandH, { idp: 'pt', lit: 10, thumbScale: 0.15 }),
          moverSvg(id, W, H, bandH, { lit: 10 }).svg,
        ];
        for (const svg of all) {
          expect(svg).not.toMatch(/<text/i);
          expect(svg).not.toMatch(/http/i);
          expect(svg).not.toMatch(/\/\//);
          for (const m of svg.matchAll(/href\s*=\s*"([^"]*)"/g)) expect(m[1]!.startsWith('#')).toBe(true);
          for (const m of svg.matchAll(/url\(([^)]*)\)/g)) expect(m[1]!.startsWith('#')).toBe(true);
          expect(svg.toLowerCase()).not.toContain('fill="#fffdf7"');
          expect(svg.toLowerCase()).not.toContain('fill="#ffd400"');
          expect(svg.toLowerCase()).not.toContain('stop-color="#fffdf7"');
          expect(svg.toLowerCase()).not.toContain('stop-color="#ffd400"');
          // 이미지·스크립트·글꼴 없음
          expect(svg).not.toMatch(/<(image|script|foreignObject|style)/i);
        }
      }
    }
  });

  it('③ 바탕 면 색의 상대 휘도 ≤ 0.15(켜지는 것·달·별 빼고), 자리 10개(빛무리 포함) 넓이 ≤ 놀이 영역 3%(H5)', () => {
    const accents = new Set(ACCENT_FILLS.map((c) => c.toLowerCase()));
    for (const [W, H] of SCREENS) {
      const bandH = bandHeight(H);
      for (const id of SCENE_IDS) {
        const m = moverSvg(id, W, H, bandH);
        // 관람차는 칸(켜지는 자리)과 그 빛무리 정의가 바퀴 SVG 안에 있어 그것을 뺀 나머지만 본다
        const mover = m.svg.replace(/<defs>[\s\S]*?<\/defs>/, '').replace(/<g data-spot[\s\S]*$/, '');
        const base = baseSvg(id, W, H, bandH) + mover;
        for (const el of base.matchAll(/<(\w+)([^>]*)>/g)) {
          const attrs = el[2]!;
          const op = /\bopacity="([\d.]+)"/.exec(attrs);
          if (op && Number(op[1]) <= 0.1) continue; // 망점·빛줄기처럼 아주 옅은 면
          for (const c of attrs.matchAll(/\b(?:fill|stop-color)="(#[0-9a-fA-F]{6})"/g)) {
            const hex = c[1]!.toLowerCase();
            if (accents.has(hex)) continue;
            expect(lum(hex), `${id} ${hex}`).toBeLessThanOrEqual(0.15);
          }
        }
        const area = spotsArea(spotsOf(id, W, H, bandH));
        const play = W * (H - bandH);
        expect(area / play, `${id} ${W}x${H}`).toBeLessThanOrEqual(0.03);
      }
    }
  });

  it('④ 움직이는 것 이름이 문항 낱말(부록 A·D)에 없고, 방향은 옆·위·제자리 회전만(H3)', () => {
    const words = new Set(
      [...(questionsJson as QuestionsFile).questions, ...(veryhardJson as QuestionsFile).questions].map((q) => q.word.toLowerCase()),
    );
    expect(words.size).toBeGreaterThan(300);
    for (const s of PLAY_BG.SCENES) {
      expect(words.has(s.mover.name.toLowerCase()), s.mover.name).toBe(false);
      expect(['left', 'right', 'up', 'spin']).toContain(s.mover.dir);
      expect(s.mover.loopS).toBe(s.mover.dir === 'spin' ? 180 : s.mover.dir === 'up' ? 120 : 150);
    }
  });

  it('④-2 움직임: 옆은 화면 한 폭을 loopS초에, 위는 위로만(y 줄어듦), t = 0에 그림 자리', () => {
    const box = { x: 300, y: 200, w: 80, h: 90 };
    const r = moverMotion('right', 150, box, 1000, 800);
    expect(r.to).toBeGreaterThan(r.from);
    expect((r.to - r.from) / r.duration).toBeCloseTo(1000 / 150, 6);
    // 지연(음수) 만큼 지난 자리 = 0
    expect(r.from + (r.to - r.from) * (-r.delay / r.duration)).toBeCloseTo(0, 6);
    const u = moverMotion('up', 120, box, 1000, 800);
    expect(u.to).toBeLessThan(u.from);
    expect((u.from - u.to) / u.duration).toBeCloseTo(800 / 120, 6);
    expect(u.from + (u.to - u.from) * (-u.delay / u.duration)).toBeCloseTo(0, 6);
    const sp = moverMotion('spin', 180, box, 1000, 800);
    expect(sp.duration).toBe(180);
  });

  it('⑤ 같은 입력 = 같은 문자열, 자리 10개는 처음부터 다 있고 lit만큼 data-on(H2)', () => {
    for (const id of SCENE_IDS) {
      expect(sceneSvg(id, 1180, 820, 131.2)).toBe(sceneSvg(id, 1180, 820, 131.2));
      expect(moverSvg(id, 820, 1180, 150).svg).toBe(moverSvg(id, 820, 1180, 150).svg);
      for (const lit of [0, 3, 10]) {
        const all = sceneSvg(id, 1180, 820, 131.2, { lit }) + moverSvg(id, 1180, 820, 131.2, { lit }).svg;
        expect((all.match(/data-spot="/g) ?? []).length, `${id} lit ${lit}`).toBe(10);
        expect((all.match(/data-on=""/g) ?? []).length, `${id} lit ${lit}`).toBe(lit);
      }
    }
  });
});
