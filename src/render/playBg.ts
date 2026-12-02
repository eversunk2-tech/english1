// v11c 놀이 배경 10장면 + 장면이 살아나기(spec 20.2·20.5). 순수 — DOM·window를 쓰지 않고 SVG 문자열만 만든다.
// 같은 입력 = 같은 결과(별·거품·반딧불 자리는 고정 씨앗). 자리 비율·색은 config PLAY_BG(시안 mock-v11c.js sceneParts 값).
// H4: 그림 속 글자 0, 바깥 주소 0, 카드 종이색(#fffdf7)·겨냥 노랑(#ffd400) 면 0.
import { CITY_BUILDINGS as BUILDINGS, PLAY_BG, type MoverDir, type SceneDef, type SpotDef, type SpotKind } from '../config.ts';
import type { Rect } from '../game/types.ts';

const INK = '#141414';
/** 별·옅은 빛(종이색 대신 — H4) */
const STAR = '#e8ecf4';
const MOON = '#e8d890';
const COMET = '#cfe8ff';
const FIREFLY = '#d8f07a';
/** 밝기 규칙(H5)에서 빼는 작은 빛: 달·별·별똥별 머리·반딧불 */
export const ACCENT_FILLS: readonly string[] = [STAR, MOON, COMET, FIREFLY];

export interface Spot {
  kind: SpotKind;
  x: number;
  y: number;
  /** 크기(px) — 빛무리 반지름 = size × HALO */
  size: number;
  color: string;
  base: string | null;
  tall: boolean;
}

interface Geom {
  W: number;
  H: number;
  top: number;
  ph: number;
  s: number;
  X: (f: number) => number;
  Y: (f: number) => number;
}

const r1 = (v: number): number => Math.round(v * 10) / 10;

function geom(W: number, H: number, bandH: number): Geom {
  const top = bandH;
  const ph = H - top;
  return { W, H, top, ph, s: Math.min(W, H) / 820, X: (f) => f * W, Y: (f) => top + f * ph };
}

/** 고정 씨앗 난수(Park–Miller) — 별·거품·반딧불 자리 */
function lcg(seed: number): () => number {
  let x = seed;
  return () => (x = (x * 16807) % 2147483647) / 2147483647;
}

export function sceneDef(id: string): SceneDef {
  const d = PLAY_BG.SCENES.find((sc) => sc.id === id) ?? PLAY_BG.SCENES[0]!;
  return d as SceneDef;
}

function wave(W: number, H: number, base: number, amp: number, k: number, ph: number, k2 = 0, amp2 = 0): string {
  let d = `M0 ${H}`;
  const xs: number[] = [];
  for (let x = 0; x < W; x += 16) xs.push(x);
  xs.push(W);
  for (const x of xs) d += ` L${x} ${r1(base + amp * Math.sin((2 * Math.PI * k * x) / W + ph) + amp2 * Math.sin((2 * Math.PI * k2 * x) / W + ph * 2))}`;
  return d + ` L${W} ${H} Z`;
}
const waveY = (W: number, base: number, amp: number, k: number, ph: number, x: number): number => base + amp * Math.sin((2 * Math.PI * k * x) / W + ph);

function grad(id: string, a: string, b: string, c?: string): string {
  const stops = c
    ? `<stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>`
    : `<stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/>`;
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient></defs>`;
}

function stars(W: number, y0: number, y1: number, n: number, op: number, sd: number): string {
  const rnd = lcg(sd);
  let out = '';
  for (let i = 0; i < n; i++) out += `<circle cx="${r1(rnd() * W)}" cy="${r1(y0 + rnd() * (y1 - y0))}" r="${r1(1 + rnd() * 1.6)}" fill="${STAR}" opacity="${op}"/>`;
  return out;
}

const P = (k = 3): string => `stroke="${INK}" stroke-width="${k}" stroke-linejoin="round"`;

function house(x: number, y: number, k: number, wall: string): string {
  return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(k * 100) / 100})" ${P(r1(3 / k))}><rect x="-26" y="-34" width="52" height="38" fill="${wall}"/><path d="M-32 -32 L0 -58 L32 -32 Z" fill="#2a2438"/></g>`;
}
function pine(x: number, y: number, k: number, fill: string): string {
  return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(k * 100) / 100})" ${P(r1(3 / k))}><rect x="-4" y="-8" width="8" height="12" fill="#3a2a22"/><path d="M0 -62 L20 -30 L11 -30 L26 -8 L-26 -8 L-11 -30 L-20 -30 Z" fill="${fill}"/></g>`;
}
function balloon(x: number, y: number, k: number): string {
  return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(k * 100) / 100})" ${P(r1(3 / k))}><path d="M0 -40 C24 -40 30 -16 18 2 L8 14 H-8 L-18 2 C-30 -16 -24 -40 0 -40 Z" fill="#7a3a50"/><path d="M0 -40 C8 -30 8 0 0 14 M0 -40 C-8 -30 -8 0 0 14" fill="none" stroke-width="${r1(2 / k)}"/><rect x="-7" y="20" width="14" height="10" fill="#5a3a2a"/><path d="M-8 14 L-6 20 M8 14 L6 20" fill="none" stroke-width="${r1(2 / k)}"/></g>`;
}

/** 마을·눈 산 집의 땅 높이(시안 waveY + 8) */
function villageGround(g: Geom, fx: number): number {
  return waveY(g.W, g.Y(0.66), 0.03 * g.H, 3, 2.1, g.X(fx)) + 8 * g.s;
}

/** 관람차 바퀴 중심·반지름 */
function wheel(g: Geom): { cx: number; cy: number; R: number } {
  return { cx: g.X(0.62), cy: g.Y(0.42), R: Math.min(0.26 * g.ph, 0.22 * g.W) };
}

/** 켜지는 자리 10개(정해진 순서) — 화면 px */
export function spotsOf(sceneId: string, W: number, H: number, bandH: number): Spot[] {
  const g = geom(W, H, bandH);
  const def = sceneDef(sceneId);
  const wh = wheel(g);
  return def.spots.map((sp: SpotDef) => {
    let x = g.X(sp.x) + (sp.dx ?? 0) * g.s;
    let y = g.Y(sp.y) + (sp.hy ?? 0) * g.H + (sp.dy ?? 0) * g.s;
    if (sp.a !== undefined) {
      const ang = sp.a * 2 * Math.PI;
      x = wh.cx + wh.R * Math.cos(ang);
      y = wh.cy + wh.R * Math.sin(ang);
    }
    return { kind: sp.kind, x, y, size: sp.r * g.s, color: sp.color, base: sp.base ?? null, tall: sp.tall === true };
  });
}

/** 자리 모양(빛무리 빼고)의 사각형 — 작은 창과 겹치지 않는지·놀이 영역 안인지 재는 데 쓴다 */
export function spotBox(sp: Spot): Rect {
  const r = sp.size;
  let x0 = -r, x1 = r, y0 = -r, y1 = r;
  switch (sp.kind) {
    case 'window':
      if (sp.tall) { y0 = -1.25 * r; y1 = 1.25 * r; }
      break;
    case 'star':
      x0 = y0 = -1.6 * r; x1 = y1 = 1.6 * r;
      break;
    case 'bloom':
      x0 = -1.3 * r; x1 = 1.3 * r; y0 = -1.3 * r; y1 = 1.6 * r;
      break;
    case 'jelly':
      y1 = 1.2 * r;
      break;
    case 'crystal':
      x0 = -0.7 * r; x1 = 0.7 * r; y0 = -1.4 * r; y1 = 0.8 * r;
      break;
    case 'lantern':
      x0 = -0.7 * r; x1 = 0.7 * r; y0 = -2 * r; y1 = 0.8 * r;
      break;
    case 'cabin':
      y0 = -0.8 * r; y1 = 0.8 * r;
      break;
    default:
      break;
  }
  const pad = 2;
  return { x: sp.x + x0 - pad, y: sp.y + y0 - pad, w: x1 - x0 + 2 * pad, h: y1 - y0 + 2 * pad };
}

const haloId = (idp: string, c: string): string => `${idp}-hl-${c.slice(1)}`;

/** 빛무리 그라디언트(같은 색 방사형, 가운데 HALO_ALPHA → 바깥 0) */
function haloDefs(spots: readonly Spot[], idp: string): string {
  const cols = [...new Set(spots.map((sp) => sp.color))];
  return cols
    .map((c) => `<radialGradient id="${haloId(idp, c)}"><stop offset="0" stop-color="${c}" stop-opacity="${PLAY_BG.HALO_ALPHA}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`)
    .join('');
}

/** 켜지는 자리 하나의 모습(on = 켜짐: 밝은 색 + 빛무리, 검은 윤곽). prev = 앞 자리(별자리 선) */
export function spotSvg(sp: Spot, on: boolean, prev: Spot | null, idp = 'pb'): string {
  const r = sp.size;
  const x = sp.x;
  const y = sp.y;
  const halo = on ? `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * PLAY_BG.HALO)}" fill="url(#${haloId(idp, sp.color)})"/>` : '';
  switch (sp.kind) {
    case 'window': {
      const w = 2 * r;
      const h = sp.tall ? 2.5 * r : 2 * r;
      return halo + `<rect x="${r1(x - w / 2)}" y="${r1(y - h / 2)}" width="${r1(w)}" height="${r1(h)}" fill="${on ? sp.color : sp.base ?? '#1e1a30'}" stroke="${INK}" stroke-width="2"/>`;
    }
    case 'star': {
      if (!on) return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 0.55)}" fill="none" stroke="${STAR}" stroke-opacity=".4" stroke-width="2" stroke-dasharray="3 3"/>`;
      const line = prev ? `<path d="M${r1(prev.x)} ${r1(prev.y)} L${r1(x)} ${r1(y)}" stroke="${COMET}" stroke-opacity=".6" stroke-width="2.5"/>` : '';
      const a = r * 1.6;
      const b = r * 0.45;
      return line + halo + `<path d="M${r1(x)} ${r1(y - a)} L${r1(x + b)} ${r1(y - b)} L${r1(x + a)} ${r1(y)} L${r1(x + b)} ${r1(y + b)} L${r1(x)} ${r1(y + a)} L${r1(x - b)} ${r1(y + b)} L${r1(x - a)} ${r1(y)} L${r1(x - b)} ${r1(y - b)} Z" fill="${sp.color}" stroke="${INK}" stroke-width="1.5"/>`;
    }
    case 'bloom': {
      const stem = `<path d="M${r1(x)} ${r1(y + r * 1.6)} V${r1(y)}" stroke="#2f6a4a" stroke-width="3"/>`;
      if (!on) return stem + `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r * 0.45)}" ry="${r1(r * 0.7)}" fill="#2f5a3a" stroke="${INK}" stroke-width="2"/>`;
      let p = stem + halo;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * 2 * Math.PI;
        p += `<circle cx="${r1(x + r * 0.75 * Math.sin(a))}" cy="${r1(y - r * 0.75 * Math.cos(a))}" r="${r1(r * 0.55)}" fill="${sp.color}" stroke="${INK}" stroke-width="2"/>`;
      }
      return p + `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 0.4)}" fill="#ffe680" stroke="${INK}" stroke-width="2"/>`;
    }
    case 'jelly': {
      const c = on ? sp.color : sp.base ?? '#2a3a55';
      return (
        halo +
        `<path d="M${r1(x - r)} ${r1(y)} a${r1(r)} ${r1(r)} 0 0 1 ${r1(2 * r)} 0 Z" fill="${c}" stroke="${INK}" stroke-width="2"/>` +
        [-0.6, 0, 0.6].map((d) => `<path d="M${r1(x + d * r)} ${r1(y)} q${r1(r * 0.3)} ${r1(r * 0.6)} 0 ${r1(r * 1.2)}" fill="none" stroke="${c}" stroke-width="2.5"/>`).join('')
      );
    }
    case 'crystal': {
      const c = on ? sp.color : sp.base ?? '#3a3460';
      return halo + `<path d="M${r1(x)} ${r1(y - r * 1.4)} L${r1(x + r * 0.7)} ${r1(y)} L${r1(x)} ${r1(y + r * 0.8)} L${r1(x - r * 0.7)} ${r1(y)} Z" fill="${c}" stroke="${INK}" stroke-width="2"/>`;
    }
    case 'cabin': {
      const c = on ? sp.color : sp.base ?? '#2a2440';
      return halo + `<rect x="${r1(x - r)}" y="${r1(y - r * 0.8)}" width="${r1(2 * r)}" height="${r1(1.6 * r)}" rx="${r1(r * 0.4)}" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;
    }
    case 'lantern': {
      const c = on ? sp.color : sp.base ?? '#2a2440';
      return (
        halo +
        `<path d="M${r1(x)} ${r1(y - r * 2)} V${r1(y - r)}" stroke="${INK}" stroke-width="2"/><rect x="${r1(x - r * 0.7)}" y="${r1(y - r)}" width="${r1(r * 1.4)}" height="${r1(r * 1.8)}" rx="${r1(r * 0.4)}" fill="${c}" stroke="${INK}" stroke-width="2"/>`
      );
    }
    default: {
      // glow(산호): 가지 세 개
      const c = on ? sp.color : sp.base ?? '#4a2a3a';
      return (
        halo +
        `<path d="M${r1(x)} ${r1(y + r)} V${r1(y - r * 0.2)} M${r1(x)} ${r1(y + r * 0.3)} L${r1(x - r * 0.9)} ${r1(y - r * 0.6)} M${r1(x)} ${r1(y + r * 0.1)} L${r1(x + r * 0.9)} ${r1(y - r * 0.8)}" stroke="${c}" stroke-width="${r1(r * 0.55)}" stroke-linecap="round" fill="none"/>`
      );
    }
  }
}

/**
 * 자리 10개 묶음. layers 'both'(놀이 화면): 자리마다 꺼진 모습 + 켜진 모습(.pb-on, CSS 투명도로 켬 — H2 새 요소 0),
 * 'state'(결과 축소판): 지금 상태 하나만.
 */
export function spotsGroupSvg(spots: readonly Spot[], lit: number, idp: string, layers: 'both' | 'state'): string {
  let out = '';
  spots.forEach((sp, i) => {
    const prev = i > 0 ? spots[i - 1]! : null;
    if (layers === 'both') {
      out += `<g data-spot="${i}"${i < lit ? ' data-on=""' : ''}><g class="pb-off">${spotSvg(sp, false, prev, idp)}</g><g class="pb-on">${spotSvg(sp, true, prev, idp)}</g></g>`;
    } else {
      out += `<g>${spotSvg(sp, i < lit, prev, idp)}</g>`;
    }
  });
  return out;
}

/** 장면 바탕(정지, 켜지는 자리·움직이는 것 빼고) — 밝기 규칙(H5) 검사도 이것으로 */
export function baseSvg(sceneId: string, W: number, H: number, bandH: number, idp = 'pb'): string {
  const g = geom(W, H, bandH);
  const { X, Y, s, ph, top } = g;
  const id = sceneDef(sceneId).id;
  const gid = `${idp}-sky`;
  let b = '';
  if (id === 'village') {
    b += grad(gid, '#1a1633', '#2b2350', '#3d2c5c') + `<rect width="${W}" height="${H}" fill="url(#${gid})"/>` + stars(W, top, Y(0.45), 34, 0.5, 5);
    b += `<g transform="translate(${r1(X(0.83))} ${r1(Y(0.11))})"><circle r="${r1(30 * s)}" fill="${MOON}" ${P()}/><circle cx="${r1(12 * s)}" cy="${r1(-6 * s)}" r="${r1(26 * s)}" fill="#221c40"/></g>`;
    b += `<path d="${wave(W, H, Y(0.56), 0.035 * H, 2, 0.6, 5, 0.012 * H)}" fill="#2c3466" ${P()}/>`;
    b += `<path d="${wave(W, H, Y(0.66), 0.03 * H, 3, 2.1)}" fill="#22483f" ${P()}/>`;
    const hs: [number, string][] = [[0.16, '#5a3036'], [0.33, '#2f3f66'], [0.5, '#4f3a2a'], [0.67, '#4a2c55'], [0.84, '#2f4a4a']];
    for (const [fx, c] of hs) b += house(X(fx), villageGround(g, fx), 1.45 * s, c);
    [0.08, 0.25, 0.42, 0.59, 0.76, 0.93].forEach((fx, i) => {
      b += pine(X(fx), waveY(W, Y(0.66), 0.03 * H, 3, 2.1, X(fx)) + 6 * s, (0.8 + 0.15 * (i % 2)) * s, '#163f37');
    });
    b += `<path d="${wave(W, H, Y(0.82), 0.012 * H, 2, 4)}" fill="#2a5e3c" ${P()}/>`;
  } else if (id === 'undersea') {
    b += grad(gid, '#0a1d3a', '#0f3348', '#123c48') + `<rect width="${W}" height="${H}" fill="url(#${gid})"/>`;
    for (let i = 0; i < 5; i++) b += `<path d="M${r1(X(0.1 + 0.2 * i))} ${r1(top)} L${r1(X(0.04 + 0.2 * i))} ${r1(Y(0.7))} L${r1(X(0.14 + 0.2 * i))} ${r1(Y(0.7))} Z" fill="#ffffff" opacity=".035"/>`;
    b += `<path d="${wave(W, H, Y(0.84), 0.015 * H, 3, 1)}" fill="#3a3a30" ${P()}/>`;
    [0.05, 0.2, 0.38, 0.62, 0.8, 0.95].forEach((fx, i) => {
      const h = (120 + (i % 3) * 40) * s;
      const x = X(fx);
      const y = Y(0.86);
      const d = `M${r1(x)} ${r1(y)} q${r1(18 * s)} ${r1(-h / 3)} 0 ${r1(-h / 1.6)} q${r1(-16 * s)} ${r1(-h / 4)} ${r1(4 * s)} ${r1(-h / 2.8)}`;
      b += `<path d="${d}" fill="none" stroke="#1d5a44" stroke-width="${r1(12 * s)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="2" opacity=".5"/>`;
    });
  } else if (id === 'space') {
    b += grad(gid, '#0b0a1e', '#1a1540') + `<rect width="${W}" height="${H}" fill="url(#${gid})"/>` + stars(W, top, Y(0.8), 70, 0.45, 8);
    b += `<g transform="translate(${r1(X(0.8))} ${r1(Y(0.26))})"><ellipse rx="${r1(70 * s)}" ry="${r1(16 * s)}" fill="none" stroke="#6a5aa8" stroke-width="${r1(6 * s)}"/><circle r="${r1(42 * s)}" fill="#3a2f6e" ${P()}/><path d="M${r1(-70 * s)} 0 A${r1(70 * s)} ${r1(16 * s)} 0 0 0 ${r1(70 * s)} 0" fill="none" stroke="#6a5aa8" stroke-width="${r1(6 * s)}"/></g>`;
    b += `<path d="${wave(W, H, Y(0.84), 0.02 * H, 2, 0.4)}" fill="#2e2a46" ${P()}/>`;
    for (const [fx, fy, rr] of [[0.15, 0.92, 30], [0.45, 0.9, 22], [0.72, 0.94, 34]] as const) {
      b += `<ellipse cx="${r1(X(fx))}" cy="${r1(Y(fy))}" rx="${r1(rr * s)}" ry="${r1(rr * 0.35 * s)}" fill="#24203a" stroke="${INK}" stroke-width="2"/>`;
    }
  } else if (id === 'forest') {
    b += grad(gid, '#0f2a28', '#14352f') + `<rect width="${W}" height="${H}" fill="url(#${gid})"/>` + stars(W, top, Y(0.3), 16, 0.35, 9);
    b += `<path d="${wave(W, H, Y(0.6), 0.02 * H, 2, 1)}" fill="#1a3f35" ${P()}/>`;
    for (const [fx, k] of [[0.06, 2.4], [0.2, 1.8], [0.36, 2.1], [0.52, 1.7], [0.68, 2.2], [0.84, 1.9], [0.96, 2.5]] as const) b += pine(X(fx), Y(0.9), k * s * 1.3, '#1f5446');
    b += `<path d="${wave(W, H, Y(0.9), 0.01 * H, 3, 0.3)}" fill="#22503d" ${P()}/>`;
  } else if (id === 'snowpeak') {
    b += grad(gid, '#141c3a', '#25305a') + `<rect width="${W}" height="${H}" fill="url(#${gid})"/>` + stars(W, top, Y(0.4), 30, 0.45, 12);
    b += `<path d="M0 ${r1(Y(0.7))} L${r1(X(0.18))} ${r1(Y(0.3))} L${r1(X(0.32))} ${r1(Y(0.55))} L${r1(X(0.5))} ${r1(Y(0.2))} L${r1(X(0.7))} ${r1(Y(0.5))} L${r1(X(0.86))} ${r1(Y(0.32))} L${W} ${r1(Y(0.6))} L${W} ${H} L0 ${H} Z" fill="#3c466a" ${P()}/>`;
    b += `<path d="M${r1(X(0.43))} ${r1(Y(0.3))} L${r1(X(0.5))} ${r1(Y(0.2))} L${r1(X(0.57))} ${r1(Y(0.3))} L${r1(X(0.53))} ${r1(Y(0.28))} L${r1(X(0.5))} ${r1(Y(0.32))} L${r1(X(0.46))} ${r1(Y(0.28))} Z" fill="#5d6a8c" ${P(2)}/>`;
    b += `<path d="${wave(W, H, Y(0.78), 0.02 * H, 2, 2)}" fill="#4a5578" ${P()}/>`;
    b += house(X(0.62), Y(0.8), 1.2 * s, '#4a3a3a');
  } else if (id === 'desert') {
    b += grad(gid, '#1c1434', '#3a2448') + `<rect width="${W}" height="${H}" fill="url(#${gid})"/>` + stars(W, top, Y(0.5), 40, 0.45, 15);
    b += `<path d="${wave(W, H, Y(0.62), 0.04 * H, 1, 0.8, 3, 0.01 * H)}" fill="#4a3240" ${P()}/>`;
    b += `<path d="${wave(W, H, Y(0.78), 0.03 * H, 2, 2.4)}" fill="#5a3a36" ${P()}/>`;
    for (const [fx, k] of [[0.1, 1], [0.86, 1.2]] as const) {
      b += `<g transform="translate(${r1(X(fx))} ${r1(Y(0.82))}) scale(${r1(k * s * 100) / 100})" ${P()}><path d="M-8 0 V-70 a8 8 0 0 1 16 0 V0 Z M8 -36 h12 v-18 a6 6 0 0 1 12 0 v30 h-24 Z M-8 -28 h-12 v-14 a6 6 0 0 0 -12 0 v26 h24 Z" fill="#2c4a38"/></g>`;
    }
    ([[0.3, 0.84], [0.5, 0.8], [0.7, 0.85]] as const).forEach(([fx, fy], i) => {
      const x = X(fx);
      const y = Y(fy);
      b += `<path d="M${r1(x - 34 * s)} ${r1(y)} L${r1(x)} ${r1(y - 40 * s)} L${r1(x + 34 * s)} ${r1(y)} Z" fill="${['#6a3a3a', '#3a4a6a', '#5a4a2a'][i]}" ${P()}/>`;
    });
  } else if (id === 'fairground') {
    b += grad(gid, '#1a1236', '#2e1f4a') + `<rect width="${W}" height="${H}" fill="url(#${gid})"/>` + stars(W, top, Y(0.4), 26, 0.4, 18);
    const { cx, cy, R } = wheel(g);
    b += `<path d="M${r1(cx)} ${r1(cy)} L${r1(cx - R * 0.6)} ${r1(Y(0.86))} M${r1(cx)} ${r1(cy)} L${r1(cx + R * 0.6)} ${r1(Y(0.86))}" stroke="#4a3a6a" stroke-width="${r1(10 * s)}"/>`;
    b += `<path d="${wave(W, H, Y(0.86), 0.01 * H, 2, 0)}" fill="#2a2440" ${P()}/>`;
    for (const [fx, c] of [[0.14, '#5a2a3a'], [0.3, '#2a3a5a']] as const) {
      const x = X(fx);
      const y = Y(0.87);
      b += `<path d="M${r1(x - 50 * s)} ${r1(y)} L${r1(x - 50 * s)} ${r1(y - 40 * s)} L${r1(x)} ${r1(y - 90 * s)} L${r1(x + 50 * s)} ${r1(y - 40 * s)} L${r1(x + 50 * s)} ${r1(y)} Z" fill="${c}" ${P()}/><path d="M${r1(x - 16 * s)} ${r1(y - 40 * s)} L${r1(x)} ${r1(y - 90 * s)} L${r1(x + 16 * s)} ${r1(y - 40 * s)}" fill="#3a2a4a" ${P(2)}/>`;
    }
  } else if (id === 'skyisland') {
    b += grad(gid, '#1e1a42', '#34295a', '#4a2f5a') + `<rect width="${W}" height="${H}" fill="url(#${gid})"/>` + stars(W, top, Y(0.35), 20, 0.4, 21);
    for (const [fx, fy, k] of [[0.2, 0.42, 1], [0.55, 0.62, 1.4], [0.85, 0.36, 0.9], [0.36, 0.84, 0.8]] as const) {
      const x = X(fx);
      const y = Y(fy);
      const w = 110 * k * s;
      b += `<path d="M${r1(x - w)} ${r1(y)} Q${r1(x)} ${r1(y + 1.3 * w)} ${r1(x + w)} ${r1(y)} Z" fill="#3a2f3a" ${P()}/><path d="M${r1(x - w)} ${r1(y)} Q${r1(x)} ${r1(y - 0.25 * w)} ${r1(x + w)} ${r1(y)} Z" fill="#2a5a46" ${P()}/>`;
    }
  } else if (id === 'garden') {
    b += grad(gid, '#141c34', '#1e2a40') + `<rect width="${W}" height="${H}" fill="url(#${gid})"/>` + stars(W, top, Y(0.35), 22, 0.4, 24);
    b += `<g transform="translate(${r1(X(0.18))} ${r1(Y(0.14))})"><circle r="${r1(26 * s)}" fill="${MOON}" ${P()}/></g>`;
    b += `<rect x="0" y="${r1(Y(0.5))}" width="${W}" height="${r1(0.5 * ph + 4)}" fill="#1c3a30" ${P()}/>`;
    for (let x = 10; x < W; x += 34 * s) b += `<rect x="${r1(x)}" y="${r1(Y(0.42))}" width="${r1(12 * s)}" height="${r1(0.1 * ph)}" fill="#3a3046" ${P(2)}/>`;
    b += `<rect x="0" y="${r1(Y(0.45))}" width="${W}" height="${r1(8 * s)}" fill="#3a3046" ${P(2)}/>`;
    for (const [fx, fy, fw] of [[0.0, 0.62, 0.3], [0.38, 0.6, 0.24], [0.7, 0.64, 0.3]] as const) {
      b += `<rect x="${r1(X(fx))}" y="${r1(Y(fy))}" width="${r1(X(fw))}" height="${r1(0.12 * ph)}" rx="${r1(20 * s)}" fill="#1f4a3a" ${P()}/>`;
    }
  } else {
    // citynight
    b += grad(gid, '#141432', '#26244a') + `<rect width="${W}" height="${H}" fill="url(#${gid})"/>` + stars(W, top, Y(0.25), 14, 0.35, 27);
    const fills = ['#25264a', '#2c2a52', '#222c44'];
    BUILDINGS.forEach(([bx, bw, bh], i) => {
      const x = X(bx);
      const w = X(bw);
      const h = bh * ph;
      const yTop = Y(0.86) - h;
      b += `<rect x="${r1(x)}" y="${r1(yTop)}" width="${r1(w)}" height="${r1(h)}" fill="${fills[i % 3]}" ${P()}/>`;
      for (let wy = yTop + 18 * s; wy < Y(0.86) - 24 * s; wy += 30 * s) {
        for (let wx = x + 12 * s; wx < x + w - 18 * s; wx += 24 * s) b += `<rect x="${r1(wx)}" y="${r1(wy)}" width="${r1(9 * s)}" height="${r1(11 * s)}" fill="#1a1a30"/>`;
      }
    });
    b += `<rect x="0" y="${r1(Y(0.86))}" width="${W}" height="${r1(0.14 * ph + 4)}" fill="#24242c" ${P()}/>`;
  }
  return b;
}

export type MoverBox = Rect;

/** 움직이는 것(정지 자리 그림)과 그 사각형 — 시안 sceneParts의 mover 자리 */
function moverBody(sceneId: string, g: Geom, idp: string, spots: readonly Spot[], lit: number, layers: 'both' | 'state'): { body: string; box: MoverBox } {
  const { X, Y, s } = g;
  const id = sceneDef(sceneId).id;
  const around = (x: number, y: number, x0: number, y0: number, x1: number, y1: number, k: number): MoverBox => ({
    x: x + x0 * k - 3,
    y: y + y0 * k - 3,
    w: (x1 - x0) * k + 6,
    h: (y1 - y0) * k + 6,
  });
  if (id === 'village' || id === 'skyisland') {
    const [fx, fy, k] = id === 'village' ? [0.3, 0.24, 1.1 * s] : [0.42, 0.2, 1.0 * s];
    return { body: balloon(X(fx), Y(fy), k), box: around(X(fx), Y(fy), -30, -40, 30, 30, k) };
  }
  if (id === 'undersea') {
    const rnd = lcg(4);
    let body = '';
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < 6; i++) {
      const cx = X(0.2 + rnd() * 0.6);
      const cy = Y(0.3 + rnd() * 0.5);
      const rr = (5 + rnd() * 6) * s;
      body += `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(rr)}" fill="none" stroke="${STAR}" stroke-opacity=".35" stroke-width="2"/>`;
      x0 = Math.min(x0, cx - rr); x1 = Math.max(x1, cx + rr); y0 = Math.min(y0, cy - rr); y1 = Math.max(y1, cy + rr);
    }
    return { body, box: { x: x0 - 3, y: y0 - 3, w: x1 - x0 + 6, h: y1 - y0 + 6 } };
  }
  if (id === 'space') {
    const hx = X(0.55);
    const hy = Y(0.12);
    const body = `<path d="M${r1(hx)} ${r1(hy)} l${r1(-90 * s)} ${r1(26 * s)}" stroke="${STAR}" stroke-opacity=".35" stroke-width="${r1(4 * s)}" stroke-linecap="round"/><circle cx="${r1(hx)}" cy="${r1(hy)}" r="${r1(6 * s)}" fill="${COMET}"/>`;
    return { body, box: around(hx, hy, -94, -8, 8, 30, s) };
  }
  if (id === 'forest') {
    const rnd = lcg(9);
    let body = '';
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const rr = 3 * s;
    for (let i = 0; i < 8; i++) {
      const cx = X(rnd());
      const cy = Y(0.2 + 0.5 * rnd());
      body += `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(rr)}" fill="${FIREFLY}" opacity=".7"/>`;
      x0 = Math.min(x0, cx - rr); x1 = Math.max(x1, cx + rr); y0 = Math.min(y0, cy - rr); y1 = Math.max(y1, cy + rr);
    }
    return { body, box: { x: x0 - 3, y: y0 - 3, w: x1 - x0 + 6, h: y1 - y0 + 6 } };
  }
  if (id === 'snowpeak') {
    const sw = 28 * s;
    const body = `<path d="M${r1(X(0.05))} ${r1(Y(0.12))} C${r1(X(0.3))} ${r1(Y(0.02))} ${r1(X(0.55))} ${r1(Y(0.2))} ${r1(X(0.95))} ${r1(Y(0.08))}" fill="none" stroke="#3fd2a0" stroke-opacity=".22" stroke-width="${r1(sw)}" stroke-linecap="round"/>`;
    return { body, box: { x: X(0.05) - sw, y: Y(0.02) - sw, w: X(0.9) + 2 * sw, h: Y(0.2) - Y(0.02) + 2 * sw } };
  }
  if (id === 'desert') {
    const x = X(0.36);
    const y = Y(0.22);
    const body = `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(s * 100) / 100})" ${P()}><path d="M0 -26 L18 0 L0 26 L-18 0 Z" fill="#5a3a6a"/><path d="M0 26 C10 40 -10 48 4 62" fill="none" stroke-width="2"/></g>`;
    return { body, box: around(x, y, -20, -28, 20, 64, s) };
  }
  if (id === 'fairground') {
    const { cx, cy, R } = wheel(g);
    let spokes = '';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 2 * Math.PI;
      spokes += `<path d="M${r1(cx)} ${r1(cy)} L${r1(cx + R * Math.cos(a))} ${r1(cy + R * Math.sin(a))}" stroke="#4a3a6a" stroke-width="${r1(4 * s)}"/>`;
    }
    // 관람차 칸(켜지는 자리)은 바퀴와 함께 돈다
    const body =
      `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(R)}" fill="none" stroke="#4a3a6a" stroke-width="${r1(6 * s)}"/>${spokes}<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(10 * s)}" fill="#4a3a6a" ${P()}/>` +
      spotsGroupSvg(spots, lit, idp, layers);
    const half = R + Math.max(...spots.map((sp) => sp.size)) * PLAY_BG.HALO + 4;
    return { body, box: { x: cx - half, y: cy - half, w: 2 * half, h: 2 * half } };
  }
  if (id === 'garden') {
    const x = X(0.66);
    const y = Y(0.28);
    const body = `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(s * 100) / 100})" ${P(2)}><path d="M0 0 C-14 -18 -26 -6 -16 6 C-24 14 -10 22 0 6 Z" fill="#6a4a8a"/><path d="M0 0 C14 -18 26 -6 16 6 C24 14 10 22 0 6 Z" fill="#6a4a8a"/></g>`;
    return { body, box: around(x, y, -28, -20, 28, 24, s) };
  }
  // citynight: 비행선
  const x = X(0.3);
  const y = Y(0.14);
  const body = `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(s * 100) / 100})" ${P()}><ellipse rx="60" ry="18" fill="#4a4a6a"/><rect x="-14" y="16" width="28" height="10" fill="#3a3a5a"/></g>`;
  return { body, box: around(x, y, -62, -20, 62, 28, s) };
}

/** 망점 무늬(17절 포스터 질감 7%) — 종이색 대신 흰색(H4) */
const dotsDef = (idp: string): string =>
  `<pattern id="${idp}-dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="1.5" fill="#ffffff" opacity=".07"/></pattern>`;

export interface SceneSvgOpts {
  /** 그라디언트 id 앞말(문서 안에서 겹치지 않게). 기본 'pb' */
  idp?: string;
  /** 켜진 자리 수(0~10) */
  lit?: number;
  /** 움직이는 것을 제자리에 함께 그림(결과 축소판). 기본 false — 놀이 화면은 moverSvg를 따로 움직인다 */
  withMover?: boolean;
  /** 결과 축소판: 설명 띠를 잘라 내고 k배로(놀이 영역만) */
  thumbScale?: number;
}

/**
 * 정지 장면 SVG(놀이 화면 전체 W×H). 바탕 + 망점 + 켜지는 자리 10개(관람차는 바퀴와 함께 돌므로 moverSvg 쪽).
 * 결과 축소판(thumbScale)은 자리를 지금 상태 하나만, 움직이는 것은 제자리에.
 */
export function sceneSvg(sceneId: string, W: number, H: number, bandH: number, opts: SceneSvgOpts = {}): string {
  const idp = opts.idp ?? 'pb';
  const lit = Math.max(0, Math.min(10, opts.lit ?? 0));
  const thumb = opts.thumbScale !== undefined;
  const layers = thumb ? 'state' : 'both';
  const g = geom(W, H, bandH);
  const def = sceneDef(sceneId);
  const spots = spotsOf(def.id, W, H, bandH);
  const spin = def.mover.dir === 'spin';
  let body = `<defs>${dotsDef(idp)}${haloDefs(spots, idp)}</defs>` + baseSvg(def.id, W, H, bandH, idp) + `<rect width="${W}" height="${H}" fill="url(#${idp}-dots)"/>`;
  if (opts.withMover || thumb) body += moverBody(def.id, g, idp, spots, lit, layers).body;
  if (!spin) body += spotsGroupSvg(spots, lit, idp, layers);
  if (thumb) {
    const k = opts.thumbScale!;
    const ph = H - bandH;
    return `<svg width="${r1(W * k)}" height="${r1(ph * k)}" viewBox="0 ${r1(bandH)} ${W} ${r1(ph)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${body}</svg>`;
  }
  return `<svg class="pb-scene" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">${body}</svg>`;
}

export interface MoverMotion {
  dir: MoverDir;
  /** 놀이 화면 위 사각형(CSS px) */
  box: MoverBox;
  /** 옆·위: 움직임 시작·끝 이동량(px, translateX/Y), 회전은 0 */
  from: number;
  to: number;
  /** 한 바퀴 시간(s), 시작 자리를 그림 자리(0)로 맞추는 음수 지연(s) */
  duration: number;
  delay: number;
}

/**
 * 움직이는 것의 움직임(spec 20.5): 옆 = 화면 한 폭을 loopS초에(화면 밖에서 들어와 밖으로), 위 = 화면 높이를 loopS초에,
 * 회전 = 한 바퀴 loopS초. t = 0에서 그림 자리(시안 자리)에 오도록 음수 지연.
 */
export function moverMotion(dir: MoverDir, loopS: number, box: MoverBox, W: number, H: number): MoverMotion {
  if (dir === 'spin') return { dir, box, from: 0, to: 0, duration: loopS, delay: 0 };
  if (dir === 'up') {
    const from = H - box.y;
    const to = -(box.y + box.h);
    const dist = from - to;
    const duration = (loopS * dist) / Math.max(1, H);
    return { dir, box, from, to, duration, delay: -(from / dist) * duration };
  }
  const right = dir === 'right';
  const from = right ? -(box.x + box.w) : W - box.x;
  const to = right ? W - box.x : -(box.x + box.w);
  const dist = Math.abs(to - from);
  const duration = (loopS * dist) / Math.max(1, W);
  return { dir, box, from, to, duration, delay: -(Math.abs(from) / dist) * duration };
}

/** 움직이는 것 SVG(작은 요소 하나 — 사각형 크기만) + 움직임 값 */
export function moverSvg(sceneId: string, W: number, H: number, bandH: number, opts: { idp?: string; lit?: number } = {}): { svg: string; motion: MoverMotion } {
  const idp = (opts.idp ?? 'pb') + 'm';
  const g = geom(W, H, bandH);
  const def = sceneDef(sceneId);
  const spots = spotsOf(def.id, W, H, bandH);
  const spin = def.mover.dir === 'spin';
  const { body, box } = moverBody(def.id, g, idp, spots, opts.lit ?? 0, 'both');
  const defs = spin ? `<defs>${haloDefs(spots, idp)}</defs>` : '';
  const svg = `<svg width="${r1(box.w)}" height="${r1(box.h)}" viewBox="${r1(box.x)} ${r1(box.y)} ${r1(box.w)} ${r1(box.h)}" aria-hidden="true" focusable="false">${defs}${body}</svg>`;
  return { svg, motion: moverMotion(def.mover.dir, def.mover.loopS, box, W, H) };
}

/** 빛무리 포함 자리 10개 넓이 합(px², 원판 합 — 겹침을 빼지 않아 실제보다 크거나 같다, H5) */
export function spotsArea(spots: readonly Spot[]): number {
  return spots.reduce((a, sp) => a + Math.PI * (sp.size * PLAY_BG.HALO) ** 2, 0);
}
