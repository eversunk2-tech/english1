import { describe, expect, expectTypeOf, it } from 'vitest';
import { mulberry32 } from '../../src/game/rng.ts';
import { nextScene, sanitizeSceneBag, SCENE_IDS, serializeSceneBag, type SceneBag, type SceneId } from '../../src/app/sceneBag.ts';

// spec 20.3·20.9 sceneBag.test ①~④

function draw(n: number, seed: number, start: SceneBag | null = null): { scenes: SceneId[]; bag: SceneBag | null } {
  const rng = mulberry32(seed);
  let bag = start;
  const scenes: SceneId[] = [];
  for (let i = 0; i < n; i++) {
    const r = nextScene(bag, rng);
    scenes.push(r.scene);
    bag = r.bag;
  }
  return { scenes, bag };
}

describe('sceneBag (spec 20.3)', () => {
  it('① 빈 더미에서 10번 꺼내면 10장면이 한 번씩', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const { scenes, bag } = draw(10, seed);
      expect(new Set(scenes).size).toBe(10);
      expect([...scenes].sort()).toEqual([...SCENE_IDS].sort());
      expect(bag!.i).toBe(10);
    }
  });

  it('② 11번째부터 다시 섞고, 경계에서 같은 장면 연속 없음(씨앗 1~500)', () => {
    for (let seed = 1; seed <= 500; seed++) {
      const { scenes, bag } = draw(30, seed);
      for (let i = 1; i < scenes.length; i++) expect(scenes[i], `seed ${seed} #${i}`).not.toBe(scenes[i - 1]);
      for (const k of [0, 10, 20]) expect(new Set(scenes.slice(k, k + 10)).size).toBe(10);
      expect(bag!.i).toBe(10);
    }
  });

  it('③ 이상한 저장값 → null(새로 섞음), 바른 값은 그대로 읽힘', () => {
    const good = { v: 1, order: [...SCENE_IDS], i: 3 };
    expect(sanitizeSceneBag(JSON.stringify(good))).toEqual(good);
    expect(sanitizeSceneBag(serializeSceneBag(good as SceneBag))).toEqual(good);
    const bad: unknown[] = [
      null,
      undefined,
      '',
      'xx',
      '[]',
      'null',
      JSON.stringify({ ...good, v: 2 }),
      JSON.stringify({ ...good, order: [...SCENE_IDS.slice(0, 9), 'moon'] }),
      JSON.stringify({ ...good, order: SCENE_IDS.slice(0, 9) }),
      JSON.stringify({ ...good, order: [...SCENE_IDS, 'village'] }),
      JSON.stringify({ ...good, order: [...SCENE_IDS.slice(0, 9), 'village'] }),
      JSON.stringify({ ...good, i: -1 }),
      JSON.stringify({ ...good, i: 11 }),
      JSON.stringify({ ...good, i: 1.5 }),
      JSON.stringify({ ...good, i: '3' }),
      42,
    ];
    for (const b of bad) expect(sanitizeSceneBag(b), String(b)).toBe(null);
    // 이어서 꺼내기: i = 3이면 order[3]
    const r = nextScene(good as SceneBag, mulberry32(1));
    expect(r.scene).toBe(SCENE_IDS[3]);
    expect(r.bag.i).toBe(4);
    expect(good.i).toBe(3); // 들어온 더미는 그대로
    // 다 쓴 더미(i = 10)에서 다시 섞을 때 첫 장면 ≠ 마지막 장면
    for (let seed = 1; seed <= 200; seed++) {
      const r2 = nextScene({ v: 1, order: [...SCENE_IDS], i: 10 }, mulberry32(seed));
      expect(r2.scene).not.toBe('citynight');
      expect(r2.bag.i).toBe(1);
    }
  });

  it('④ 문제 계획을 받지 않는다(H1) — 입력은 더미·난수뿐, 같은 씨앗이면 같은 장면 순서', () => {
    expectTypeOf(nextScene).parameters.toEqualTypeOf<[SceneBag | null, () => number]>();
    expect(nextScene.length).toBe(2);
    // 학년·난이도와 상관없음: 같은 씨앗 흐름 (seed ^ 0x5ce9e)이면 언제나 같은 순서
    for (const seed of [7, 123, 99999]) {
      const a = draw(25, (seed ^ 0x5ce9e) >>> 0).scenes;
      const b = draw(25, (seed ^ 0x5ce9e) >>> 0).scenes;
      expect(a).toEqual(b);
    }
  });
});
