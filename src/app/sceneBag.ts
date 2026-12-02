// v11c 놀이 배경 장면 더미(spec 20.3). 순수 — DOM·window·저장소를 쓰지 않는다.
// 10장면을 섞어 차례로 쓰고, 10개를 다 본 뒤 다시 섞는다(같은 장면 연속 없음).
// H1: 문제 계획(학년·난이도·주제·정답)을 받지 않는다 — 입력은 더미와 난수뿐.
import { shuffle, type Rng } from '../game/rng.ts';

export const SCENE_IDS = [
  'village',
  'undersea',
  'space',
  'forest',
  'snowpeak',
  'desert',
  'fairground',
  'skyisland',
  'garden',
  'citynight',
] as const;

export type SceneId = (typeof SCENE_IDS)[number];

/** 저장 꼴: {"v":1,"order":[장면 id 10개],"i":다음 자리} */
export interface SceneBag {
  v: 1;
  order: SceneId[];
  i: number;
}

export function isSceneId(s: unknown): s is SceneId {
  return typeof s === 'string' && (SCENE_IDS as readonly string[]).includes(s);
}

/**
 * 저장된 문자열 → 더미. 없거나 이상하면(JSON 아님·v ≠ 1·모르는 id·개수 틀림·겹침·i 범위 밖) null(= 새로 섞음).
 * i는 0~10(10 = 다 씀 → 다음에 다시 섞음).
 */
export function sanitizeSceneBag(raw: unknown): SceneBag | null {
  if (typeof raw !== 'string') return null;
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return null;
  const o = v as { v?: unknown; order?: unknown; i?: unknown };
  if (o.v !== 1 || !Array.isArray(o.order)) return null;
  const order = o.order as unknown[];
  if (order.length !== SCENE_IDS.length || !order.every(isSceneId)) return null;
  if (new Set(order).size !== SCENE_IDS.length) return null;
  if (typeof o.i !== 'number' || !Number.isInteger(o.i) || o.i < 0 || o.i > SCENE_IDS.length) return null;
  return { v: 1, order: order.slice() as SceneId[], i: o.i };
}

export function serializeSceneBag(bag: SceneBag): string {
  return JSON.stringify({ v: 1, order: bag.order, i: bag.i });
}

/**
 * 다음 장면 꺼내기. 더미가 없거나 다 썼으면 새로 섞는다 — 새 첫 장면이 바로 앞 장면과 같으면 첫째·둘째를 바꾼다.
 * 들어온 더미는 바꾸지 않고 새 더미를 돌려준다.
 */
export function nextScene(bag: SceneBag | null, rng: Rng): { scene: SceneId; bag: SceneBag } {
  let cur: SceneBag;
  if (bag === null || bag.i >= bag.order.length) {
    const prev = bag !== null && bag.i > 0 ? bag.order[bag.i - 1] : undefined;
    const order = shuffle(rng, SCENE_IDS);
    if (prev !== undefined && order[0] === prev) {
      const t = order[0];
      order[0] = order[1]!;
      order[1] = t;
    }
    cur = { v: 1, order, i: 0 };
  } else {
    cur = { v: 1, order: bag.order.slice(), i: bag.i };
  }
  const scene = cur.order[cur.i]!;
  return { scene, bag: { v: 1, order: cur.order, i: cur.i + 1 } };
}
