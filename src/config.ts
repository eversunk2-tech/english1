// 모든 조정 값을 한 곳에 모은다(spec 4.6, 5.3~5.5, 10절). [추정] 값은 S7에서 실제 태블릿으로 고칠 수 있다.
// 모든 상수 객체는 깊게 얼린다 — 실행 중(테스트 훅 포함) 규칙 값을 바꿀 수 없게(spec 12.2, review M2).

type DeepReadonly<T> = T extends (infer U)[]
  ? readonly DeepReadonly<U>[]
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

export function deepFreeze<T>(obj: T): DeepReadonly<T> {
  if (obj !== null && typeof obj === 'object' && !Object.isFrozen(obj)) {
    for (const v of Object.values(obj as object)) deepFreeze(v);
    Object.freeze(obj);
  }
  return obj as DeepReadonly<T>;
}

/** 손 인식·판정 매개변수 (spec 4.6) */
export const HAND = deepFreeze({
  R_OPEN: 1.8,
  R_FIST: 0.9,
  FIST_ENTER: 0.7,
  FIST_MIN_FINGER: 0.45,
  OPEN_EXIT: 0.35,
  CONFIRM_FRAMES: 2,
  CONFIRM_MS: 50,
  ARM_OPEN_MS: 150,
  LOST_MS: 250,
  PREV_OPEN_LOOKBACK_MS: 400,
  HIT_MARGIN_MIN_PX: 24,
  HIT_MARGIN_RATIO: 0.035,
  TOUCH_HIT_MARGIN_PX: 8,
  PALM_TOO_FAR: 0.035,
  PALM_TOO_CLOSE: 0.2,
  PALM_IGNORE: 0.025,
  SECOND_HAND_RATIO: 0.6,
  TRACK_MATCH_RATIO: 0.25,
  MIN_HAND_DETECTION_CONF: 0.6,
  MIN_HAND_PRESENCE_CONF: 0.6,
  MIN_TRACKING_CONF: 0.5,
  NUM_HANDS: 2,
  MAX_TRACKS: 2,
  /** 커서 평활(spec 3.4): α = clamp(ALPHA_MIN + d / (ALPHA_DIST_RATIO · D), ALPHA_MIN, ALPHA_MAX) */
  SMOOTH_ALPHA_MIN: 0.25,
  SMOOTH_ALPHA_MAX: 0.85,
  SMOOTH_DIST_RATIO: 0.05,
} as const);

/** 한 문제 단계 (spec 5.3) */
export interface StageConfig {
  /** 이 단계가 시작하는 문제 번호(1부터) */
  fromQuestion: number;
  cards: number;
  fallMs: number;
  sameTopicDistractors: number;
}

export type Difficulty = 'easy' | 'normal' | 'hard' | 'veryhard';
export const DIFFICULTY_NAMES: readonly Difficulty[] = ['easy', 'normal', 'hard', 'veryhard'];

/** 난이도 하나의 규칙 (spec 5.3.2, 5.5) */
export interface DifficultyConfig {
  stages: readonly StageConfig[];
  /** 정답 점수 배율 */
  scoreMultiplier: number;
  /** 오답 한 번의 감점(배율을 곱하지 않는 고정 값) */
  wrongPenalty: number;
  /** v9: 한 판 10문제 중 "한 단계 위" 문항 수(spec 5.3.2·5.6.1 ①-2) */
  upCount: number;
  /** v9: 한 단계 위 문항이 나올 수 있는 첫 문제 번호(1부터, 그 번호~10번 중). upCount가 0이면 null */
  upFrom: number | null;
}

/** 게임 규칙 (spec 5.2~5.7) */
export const GAME = deepFreeze({
  QUESTIONS_PER_GAME: 10,
  /** 난이도별 단계 표 (spec 5.3.2, v9 값: Easy 그대로, Normal·Hard·Very Hard 단계마다 0.5초 빠르게 + 같은 주제 오답 한 장 더 + 한 단계 위 문항) */
  DIFFICULTIES: {
    easy: {
      stages: [
        { fromQuestion: 1, cards: 3, fallMs: 8500, sameTopicDistractors: 0 },
        { fromQuestion: 4, cards: 4, fallMs: 7000, sameTopicDistractors: 1 },
        { fromQuestion: 7, cards: 4, fallMs: 6000, sameTopicDistractors: 2 },
      ],
      scoreMultiplier: 1.0,
      wrongPenalty: 10,
      upCount: 0,
      upFrom: null,
    },
    normal: {
      stages: [
        { fromQuestion: 1, cards: 3, fallMs: 6500, sameTopicDistractors: 1 },
        { fromQuestion: 4, cards: 4, fallMs: 5500, sameTopicDistractors: 2 },
        { fromQuestion: 7, cards: 4, fallMs: 4500, sameTopicDistractors: 2 },
      ],
      scoreMultiplier: 1.2,
      wrongPenalty: 20,
      upCount: 2,
      upFrom: 7,
    },
    hard: {
      stages: [
        { fromQuestion: 1, cards: 4, fallMs: 5000, sameTopicDistractors: 2 },
        { fromQuestion: 4, cards: 4, fallMs: 4000, sameTopicDistractors: 2 },
        { fromQuestion: 7, cards: 4, fallMs: 3500, sameTopicDistractors: 3 },
      ],
      scoreMultiplier: 1.5,
      wrongPenalty: 30,
      upCount: 4,
      upFrom: 4,
    },
    /** v4: 학년과 상관없이 Very Hard 전용 풀(부록 D)에서만 정답·오답(spec 5.3.1·5.6). v9: 중학 6 + 심화 4(4~10번 중) */
    veryhard: {
      stages: [
        { fromQuestion: 1, cards: 4, fallMs: 4500, sameTopicDistractors: 3 },
        { fromQuestion: 4, cards: 4, fallMs: 3500, sameTopicDistractors: 3 },
        { fromQuestion: 7, cards: 4, fallMs: 3000, sameTopicDistractors: 3 },
      ],
      scoreMultiplier: 2.0,
      wrongPenalty: 40,
      upCount: 4,
      upFrom: 4,
    },
  } as Record<Difficulty, DifficultyConfig>,
  /** 공정성 바닥 (spec 5.3.3): T_need = BASE + n×WORD[d][band] + MOVE + GRAB, 바닥 = ceil(T_need×100/85/10)×10 */
  FALL_FLOOR: {
    BASE_MS: 300,
    /** 낱말당 읽기(v9): 난이도 × 문항 band — 나오지 않는 칸은 Hard와 같은 값(spec 5.3.3 표) */
    WORD_MS: {
      easy: { '3-4': 350, '5-6': 300, vh: 250 },
      normal: { '3-4': 350, '5-6': 300, vh: 250 },
      hard: { '3-4': 300, '5-6': 250, vh: 200 },
      veryhard: { '3-4': 300, '5-6': 250, vh: 200 },
    } as Record<Difficulty, Record<'3-4' | '5-6' | 'vh', number>>,
    MOVE_MS: 1000,
    GRAB_MS: 400,
    COMFORT_P: 0.85,
    /** v9 물리적 하한(spec 5.3.4): (COMFORT_P − P_VISIBLE) × 떨어지는 시간 ≥ 1850ms (알아채기 0.3 + 손 옮기기 1.0 + 쥐기·인식 0.55) */
    PHYS_MIN_MS: 1850,
    /** 카드가 띠 아래로 나와 잡히기 시작하는 진행도(테스트용, spec 5.3.3) */
    P_VISIBLE: 0.06,
  },
  DEFAULT_DIFFICULTY: 'normal' as Difficulty,
  START_DELAYS_MS: [0, 600, 1200, 1800] as readonly number[],
  CORRECT_NEXT_MS: 1500,
  MISS_SHOW_MS: 2000,
  WRONG_SHAKE_MS: 300,
  FADE_MS: 400,
  SCORE_FIRST_TRY: 100,
  SCORE_RETRY: 50,
  SPEED_BONUS_MAX: 50,
  COMBO_FROM: 3,
  COMBO_BONUS: 20,
  NO_HAND_PAUSE_MS: 3000,
  RESUME_OPEN_MS: 500,
  COUNTDOWN_MS: 3000,
  MAX_DT_MS: 100,
  /** v8: 섞은 카드 더미 — 바퀴 경계에서 뒤로 미루는 최근 정답 수(3판, spec 5.6.1 ②③) */
  BAG_COOLDOWN: 30,
  DEFAULT_BAND: '3-4',
} as const);

/** 배치 (spec 5.4) */
export const LAYOUT = deepFreeze({
  BAND_RATIO: 0.16,
  BAND_MIN: 88,
  BAND_MAX: 150,
  LANE_LEFT: 0.06,
  LANE_RIGHT: 0.94,
  LANE_GAP_PX: 16,
  CARD_MAX_W_RATIO: 0.24,
  CARD_MAX_W_PX: 300,
  CARD_H_RATIO: 0.12,
  CARD_H_MIN: 64,
  CARD_H_MAX: 110,
  JITTER: 0.6,
  FONT_RATIO: 0.48,
  FONT_MIN_PX: 18,
  TEXT_PAD_PX: 24,
} as const);

/** 성능 (spec 10절) */
export const PERF = deepFreeze({
  CAMERA_WIDTH: 640,
  CAMERA_HEIGHT: 480,
  CAMERA_FPS: 30,
  SLOW_DETECT_MS: 40,
  FAST_DETECT_MS: 25,
  DETECT_AVG_WINDOW: 30,
  GPU_FAIL_CHECKS: 5,
  DPR_MAX: 2,
  PARTICLES_MAX: 120,
} as const);

/** 영어 읽어 주기 (spec 5.9.2, v7) */
export const SPEECH = deepFreeze({
  RATE: 0.9,
  PITCH: 1,
  /** 목록이 비어 있을 때(wait) 기다리는 가장 긴 시간 */
  VOICE_WAIT_MS: 1000,
  /** 인터넷 목소리가 이 안에 onstart를 내지 못하면 실패 → 기기 안 목소리로 다시 */
  REMOTE_START_TIMEOUT_MS: 1500,
} as const);

/** 손 인식 파일 (spec 2.4) */
export const ASSETS = deepFreeze({
  MEDIAPIPE_VERSION: '1.2.3',
  WASM_DIR: 'mediapipe/1.2.3',
  MODEL_PATH: 'models/hand_landmarker.task',
  MODEL_SIZE: 7819105,
} as const);

/** localStorage 키 (spec 5.5, 5.6, 5.9) */
export const STORAGE_KEYS = deepFreeze({
  bestPrefix: 'catchword.best.',
  /** v4: Very Hard 최고 점수(학년과 상관없이 한 칸) — v9부터 읽지도 쓰지도 않는다(옛 기록) */
  bestVeryHard: 'catchword.best.veryhard',
  /** v9: Normal·Hard·Very Hard 최고 점수 새 칸 catchword.best.v9.<band>.<normal|hard>, catchword.best.v9.veryhard (spec 5.5) */
  bestV9Prefix: 'catchword.best.v9.',
  /** v8: 섞은 카드 더미 catchword.bag.<3-4|5-6|vh-mid|vh-adv> (spec 5.6.1 ②, v9) */
  bagPrefix: 'catchword.bag.',
  /** v8의 Very Hard 더미 키 — v9에서 vh-mid·vh-adv로 나눠 옮기고 지운다(spec 5.6.1 ⑦-2). 옮기기에만 쓴다. */
  legacyBagVeryHard: 'catchword.bag.veryhard',
  /** v4 최근 정답 키 — v8에서 더미로 한 번 옮기고 지운다(spec 5.6.1 ⑦). 옮기기에만 쓴다. */
  legacyRecent: 'catchword.recent',
  legacyRecentVeryHard: 'catchword.recent.veryhard',
  sound: 'catchword.sound',
  /** 마지막으로 고른 난이도 easy|normal|hard (spec 5.5 v2) */
  difficulty: 'catchword.difficulty',
  /** v11: 카메라 화면 small|large|hidden (spec 19.3-5) */
  cameraView: 'catchword.cameraView',
  /** v11c: 놀이 배경 장면 더미 {"v":1,"order":[장면 id 10개],"i":다음 자리} (spec 20.3) */
  sceneBag: 'catchword.sceneBag',
} as const);

/**
 * v11 카메라 화면(spec 19.3): 작은 창 높이 = clamp(MINI_H_MIN, MINI_H_RATIO·H, MINI_H_MAX)px, 너비 = 높이·W/H,
 * 왼쪽 아래 MINI_GAP 띄움. 손 확인 화면은 ×HANDCHECK_SCALE. 만화 손 크기 = GLOVE_UNIT_RATIO·min(W,H) 고정(v12 spec 21.2), 판정 점 고리 반지름 GLOVE_RING_R(맨 위 층).
 */
export const CAMVIEW = deepFreeze({
  DEFAULT: 'small',
  MINI_H_RATIO: 0.19,
  MINI_H_MIN: 120,
  MINI_H_MAX: 200,
  MINI_GAP: 16,
  HANDCHECK_SCALE: 1.4,
  /** v12 장갑 손 크기(정해진 값): unit = 0.06·min(W,H) — 거리와 상관없이 늘 같음(spec 21.2) */
  GLOVE_UNIT_RATIO: 0.06,
  /** v12 판정 점 고리 반지름(맨 위 층, spec 21.3) */
  GLOVE_RING_R: 14,
  /** v12 검은 외곽선 = 비율·unit(최소 min px, spec 21.2) */
  GLOVE_OUTLINE_RATIO: { open: 0.16, closed: 0.22, min: 4 },
  /** v12 카드 너머 비침 불투명도(spec 21.3-1) */
  GLOVE_GHOST_ALPHA: 0.3,
} as const);


// ───── v11c 놀이 배경 10장면 + 장면이 살아나기 (spec 20) ─────

/** 켜지는 자리 모양(spec 20.2·20.5) */
export type SpotKind = 'window' | 'glow' | 'jelly' | 'star' | 'lantern' | 'cabin' | 'crystal' | 'bloom';
/** 움직이는 것의 방향(H3 — 아래로는 없음) */
export type MoverDir = 'left' | 'right' | 'up' | 'spin';

/**
 * 켜지는 자리 하나(정해진 순서로 켬). 자리 = 시안 mock-v11c.js sceneParts의 비율.
 * x = x·W + dx·s (+ 관람차면 바퀴 둘레 a바퀴 자리), y = bandH + y·ph + hy·H + dy·s, 크기 r·s(빛무리 반지름 = 크기 × HALO).
 * color = 켜진 색(빛무리도 같은 색), base = 꺼진 색(없으면 모양별 기본).
 */
export interface SpotDef {
  kind: SpotKind;
  x: number;
  y: number;
  r: number;
  color: string;
  base?: string;
  dx?: number;
  dy?: number;
  hy?: number;
  /** 관람차 칸: 바퀴 중심(x, y)에서 a바퀴(0~1) 돈 자리 */
  a?: number;
  /** 빌딩 창: 세로로 긴 창 */
  tall?: boolean;
}

export interface SceneDef {
  id: string;
  mover: { name: string; dir: MoverDir; loopS: number };
  spots: SpotDef[];
}

const WIN = '#ffd27a';
const WIN_OFF = '#1e1a30';
/** 마을 집 창문: 집 fx의 땅 높이(언덕 물결 sin)를 따라간다 — 시안 house() 자리 */
const villageWin = (fx: number, side: -1 | 1): SpotDef => ({
  kind: 'window',
  x: fx,
  y: 0.66,
  hy: 0.03 * Math.sin(6 * Math.PI * fx + 2.1),
  dx: side * 17.4,
  dy: -21,
  r: 10.15,
  color: WIN,
  base: WIN_OFF,
});
const CABIN_COLORS = ['#ff7a5a', '#ffd25a', '#7ad0ff', '#9aff8a', '#ff8ad8'] as const;
const BLOOM_COLORS = ['#ff8ab5', '#ffd25a', '#b49bff', '#ff9a6a', '#8ae0ff'] as const;
/** 도시 밤 빌딩: [왼쪽 x, 너비, 높이(놀이 영역 비)] — 바닥 y = 0.86 */
export const CITY_BUILDINGS = Object.freeze(
  (
    [
  [0, 0.1, 0.48],
  [0.1, 0.09, 0.36],
  [0.19, 0.11, 0.58],
  [0.3, 0.08, 0.42],
  [0.38, 0.1, 0.62],
  [0.48, 0.09, 0.38],
  [0.57, 0.11, 0.54],
  [0.68, 0.08, 0.45],
  [0.76, 0.1, 0.6],
  [0.86, 0.07, 0.4],
  [0.93, 0.07, 0.52],
    ] as const
  ).map((b) => Object.freeze([b[0], b[1], b[2]] as const)),
);
/** 빌딩 i(1~10)의 창 하나 — 높이 비 fy */
const cityWin = (i: number, fy: number): SpotDef => {
  const b = CITY_BUILDINGS[i]!;
  return { kind: 'window', x: b[0] + b[1] / 2, y: fy, r: 9, tall: true, color: WIN, base: '#1a1a30' };
};

/**
 * 10장면(spec 20.2 표, id 순서 = 기본 목록). 자리 비율·색은 시안 sceneParts 값.
 * 바뀐 것(Build, 20.2 "겹치면 자리 비율만 옮긴다"·H5 3%): 작은 창(손 확인 1.4배)과 겹치던 자리를 옮기고,
 * 빛무리 포함 넓이가 놀이 영역 3%를 넘던 모양(산호·해파리·관람차 칸·크리스털·꽃·숲 등불)은 크기를 줄였다.
 */
export const PLAY_BG = deepFreeze({
  SCENES: [
    {
      id: 'village',
      mover: { name: 'hot-air balloon', dir: 'right', loopS: 150 },
      // 집 5채 × 창 2: 집마다 왼쪽 창을 먼저, 그다음 오른쪽 창(시안 순서 0,2,4,6,8,1,3,5,7,9)
      spots: [
        villageWin(0.16, -1), villageWin(0.33, -1), villageWin(0.5, -1), villageWin(0.67, -1), villageWin(0.84, -1),
        villageWin(0.16, 1), villageWin(0.33, 1), villageWin(0.5, 1), villageWin(0.67, 1), villageWin(0.84, 1),
      ],
    },
    {
      id: 'undersea',
      mover: { name: 'bubble', dir: 'up', loopS: 120 },
      // 산호 5 + 해파리 5 번갈아
      spots: [
        { kind: 'glow', x: 0.34, y: 0.83, r: 12, color: '#ff7aa8', base: '#4a2a3a' },
        { kind: 'jelly', x: 0.18, y: 0.3, r: 13, color: '#9be7ff', base: '#2a3a55' },
        { kind: 'glow', x: 0.48, y: 0.79, r: 12, color: '#ff7aa8', base: '#4a2a3a' },
        { kind: 'jelly', x: 0.42, y: 0.18, r: 13, color: '#9be7ff', base: '#2a3a55' },
        { kind: 'glow', x: 0.61, y: 0.84, r: 12, color: '#ff7aa8', base: '#4a2a3a' },
        { kind: 'jelly', x: 0.6, y: 0.4, r: 13, color: '#9be7ff', base: '#2a3a55' },
        { kind: 'glow', x: 0.74, y: 0.81, r: 12, color: '#ff7aa8', base: '#4a2a3a' },
        { kind: 'jelly', x: 0.78, y: 0.24, r: 13, color: '#9be7ff', base: '#2a3a55' },
        { kind: 'glow', x: 0.88, y: 0.8, r: 12, color: '#ff7aa8', base: '#4a2a3a' },
        { kind: 'jelly', x: 0.9, y: 0.5, r: 13, color: '#9be7ff', base: '#2a3a55' },
      ],
    },
    {
      id: 'space',
      mover: { name: 'comet', dir: 'right', loopS: 150 },
      // 별자리(국자 + 꼬리) 10점 — 켜질 때 앞 별과 선으로 이음
      spots: (
        [
          [0.12, 0.2], [0.2, 0.14], [0.29, 0.18], [0.36, 0.28], [0.3, 0.4],
          [0.42, 0.46], [0.52, 0.4], [0.6, 0.5], [0.52, 0.6], [0.66, 0.66],
        ] as const
      ).map(([x, y]): SpotDef => ({ kind: 'star', x, y, r: 9, color: '#e8f4ff' })),
    },
    {
      id: 'forest',
      mover: { name: 'firefly', dir: 'right', loopS: 150 },
      spots: (
        [
          [0.06, 0.55], [0.2, 0.6], [0.36, 0.5], [0.52, 0.66], [0.68, 0.52],
          [0.84, 0.62], [0.33, 0.72], [0.44, 0.76], [0.76, 0.76], [0.94, 0.7],
        ] as const
      ).map(([x, y]): SpotDef => ({ kind: 'lantern', x, y, r: 12, color: '#ffc04a' })),
    },
    {
      id: 'snowpeak',
      mover: { name: 'aurora', dir: 'right', loopS: 150 },
      // 산길 등불 8 + 산장 창문 2(7·8번째)
      spots: [
        { kind: 'lantern', x: 0.1, y: 0.6, r: 9, color: '#ffc04a' },
        { kind: 'lantern', x: 0.2, y: 0.52, r: 9, color: '#ffc04a' },
        { kind: 'lantern', x: 0.31, y: 0.63, r: 9, color: '#ffc04a' },
        { kind: 'lantern', x: 0.38, y: 0.78, r: 9, color: '#ffc04a' },
        { kind: 'lantern', x: 0.47, y: 0.72, r: 9, color: '#ffc04a' },
        { kind: 'lantern', x: 0.55, y: 0.66, r: 9, color: '#ffc04a' },
        { kind: 'window', x: 0.62, y: 0.8, dx: -15.6, dy: -24, r: 7.8, color: WIN, base: WIN_OFF },
        { kind: 'window', x: 0.62, y: 0.8, dx: 15.6, dy: -24, r: 7.8, color: WIN, base: WIN_OFF },
        { kind: 'lantern', x: 0.76, y: 0.84, r: 9, color: '#ffc04a' },
        { kind: 'lantern', x: 0.88, y: 0.9, r: 9, color: '#ffc04a' },
      ],
    },
    {
      id: 'desert',
      mover: { name: 'kite', dir: 'right', loopS: 150 },
      // 텐트 등불 3 + 모닥불 4 + 언덕 등불 3(시안 순서 0,3,7,1,4,8,2,5,9,6)
      spots: [
        { kind: 'window', x: 0.3, y: 0.84, dy: -12, r: 6, color: WIN, base: WIN_OFF },
        { kind: 'lantern', x: 0.38, y: 0.93, r: 9, color: '#ff9a3a' },
        { kind: 'lantern', x: 0.22, y: 0.56, r: 8, color: '#ffc04a' },
        { kind: 'window', x: 0.5, y: 0.8, dy: -12, r: 6, color: WIN, base: WIN_OFF },
        { kind: 'lantern', x: 0.55, y: 0.92, r: 9, color: '#ff9a3a' },
        { kind: 'lantern', x: 0.56, y: 0.62, r: 8, color: '#ffc04a' },
        { kind: 'window', x: 0.7, y: 0.85, dy: -12, r: 6, color: WIN, base: WIN_OFF },
        { kind: 'lantern', x: 0.74, y: 0.92, r: 9, color: '#ff9a3a' },
        { kind: 'lantern', x: 0.78, y: 0.68, r: 8, color: '#ffc04a' },
        { kind: 'lantern', x: 0.92, y: 0.9, r: 9, color: '#ff9a3a' },
      ],
    },
    {
      id: 'fairground',
      mover: { name: 'ferris wheel', dir: 'spin', loopS: 180 },
      // 관람차 칸 10개(5가지 색) — 바퀴 중심 (0.62, 0.42)
      spots: Array.from({ length: 10 }, (_, i): SpotDef => ({
        kind: 'cabin',
        x: 0.62,
        y: 0.42,
        a: i / 10,
        r: 12,
        color: CABIN_COLORS[i % 5]!,
      })),
    },
    {
      id: 'skyisland',
      mover: { name: 'hot-air balloon', dir: 'right', loopS: 150 },
      // 섬 위 크리스털 10개(시안 순서 0,2,5,7,1,3,6,8,4,9)
      spots: (
        [
          [0.14, 0.4], [0.48, 0.58], [0.8, 0.34], [0.31, 0.82], [0.24, 0.39],
          [0.56, 0.56], [0.89, 0.33], [0.4, 0.81], [0.64, 0.59], [0.6, 0.66],
        ] as const
      ).map(([x, y]): SpotDef => ({ kind: 'crystal', x, y, dy: -10, r: 12, color: '#b49bff', base: '#3a3460' })),
    },
    {
      id: 'garden',
      mover: { name: 'butterfly', dir: 'right', loopS: 150 },
      // 꽃봉오리 10개가 핌(5가지 색) — 왼쪽 아래(작은 창 자리)는 비우고 위 잔디에 셋
      spots: (
        [
          [0.1, 0.56], [0.22, 0.58], [0.34, 0.84], [0.43, 0.88], [0.52, 0.82],
          [0.58, 0.58], [0.61, 0.87], [0.7, 0.82], [0.79, 0.87], [0.88, 0.82],
        ] as const
      ).map(([x, y], i): SpotDef => ({ kind: 'bloom', x, y, r: 12, color: BLOOM_COLORS[i % 5]! })),
    },
    {
      id: 'citynight',
      mover: { name: 'blimp', dir: 'right', loopS: 150 },
      // 빌딩 10채(1~10번)에 창문 불 하나씩
      spots: [
        cityWin(1, 0.58), cityWin(2, 0.4), cityWin(3, 0.6), cityWin(4, 0.42), cityWin(5, 0.66),
        cityWin(6, 0.5), cityWin(7, 0.62), cityWin(8, 0.44), cityWin(9, 0.66), cityWin(10, 0.5),
      ],
    },
  ] as SceneDef[],
  /** 정답 판정 뒤 켜기 시작(ms, H6) */
  SPOT_DELAY_MS: 250,
  /** 켜짐 투명도 전환(ms, H6) */
  SPOT_FADE_MS: 300,
  /** 빛무리 반지름 = 크기 × HALO, 가운데 투명도 HALO_ALPHA → 바깥 0 */
  HALO: 2,
  HALO_ALPHA: 0.32,
  /** 결과 화면 축소판 배율(가로·세로 화면) */
  THUMB_SCALE: { land: 0.15, port: 0.17 },
} as const);
