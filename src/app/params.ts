// spec 11: URL 매개변수.
import type { BandChoice } from '../game/types.ts';
import type { Difficulty } from '../config.ts';
import { parseCamView, type CamView } from './camView.ts';
import { isSceneId, type SceneId } from './sceneBag.ts';

export type InputParam = 'camera' | 'pointer' | 'replay';

export interface Params {
  input: InputParam;
  band: BandChoice | null;
  /** ?seed= — ?test=1이 함께 있을 때만(v8), 아니면 null */
  seed: number | null;
  debug: boolean;
  record: boolean;
  test: boolean;
  delegate: 'auto' | 'GPU' | 'CPU';
  manualClock: boolean;
  /** ?difficulty=easy|normal|hard|veryhard — 있으면 기억한 값보다 우선(spec 6.2 v2·v4) */
  difficulty: Difficulty | null;
  /** v11: ?camview=small|large|hidden — 있으면 기억한 값보다 우선(저장도 함, spec 19.3-5). 이상한 값은 무시(null) */
  camView: CamView | null;
  /** v11c: ?scene=<장면 id> — ?test=1이 함께 있을 때만, 이상한 값은 null(spec 20.3) */
  scene: SceneId | null;
  /** v13: ?motion=1 — ?test=1이 함께 있을 때만 true. 테스트 모드에서 저절로 움직이는 연출을 켠다(spec 22.8) */
  motion: boolean;
}

export function parseParams(search: string): Params {
  const q = new URLSearchParams(search);
  const input = q.get('input');
  const band = q.get('band');
  const seedStr = q.get('seed');
  const test = q.get('test') === '1';
  // ?seed=는 ?test=1이 함께 있을 때만(spec 5.6.1 ⑧ v8) — 보통 사용자가 seed 붙은 주소로 열면 무시하고 판마다 무작위
  const seed = test && seedStr !== null && /^\d+$/.test(seedStr) ? Number(seedStr) >>> 0 : null;
  const delegate = (q.get('delegate') ?? '').toUpperCase();
  const diff = (q.get('difficulty') ?? '').toLowerCase();
  return {
    input: input === 'pointer' || input === 'replay' ? input : 'camera',
    band: band === '3-4' || band === '5-6' || band === 'all' ? band : null,
    seed,
    debug: q.get('debug') === '1',
    record: q.get('record') === '1',
    test,
    delegate: delegate === 'CPU' ? 'CPU' : delegate === 'GPU' ? 'GPU' : 'auto',
    // ?clock=manual은 ?test=1이 함께 있을 때만(spec 11·12.2, review R1)
    manualClock: test && q.get('clock') === 'manual',
    difficulty: diff === 'easy' || diff === 'normal' || diff === 'hard' || diff === 'veryhard' ? diff : null,
    camView: parseCamView(q.get('camview')),
    scene: test && isSceneId(q.get('scene')) ? (q.get('scene') as SceneId) : null,
    motion: test && q.get('motion') === '1',
  };
}
