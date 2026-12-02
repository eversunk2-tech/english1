/*
 * v11c 시안 전용(Plan 2026-12-02) — 놀이 배경 10장면 + 완성 방식(② 캐릭터 색칠, ④ 장면 살아나기).
 * 외부 요청 0: 그림 파일·글꼴 없이 인라인 SVG. Build는 규칙을 src/render/playBg.ts로 옮긴다 — 이 파일은 앱에 넣지 않는다.
 * window.__v11c.render({ scene, bandH, lit, colored, character, mode })
 *   scene: SCENES의 id, lit: 켜진 스팟 수(0~10, ④), colored: 색칠한 부분 수(0~10, ②), character: 'bear'|'rabbit'|'penguin'|'robot'|'fox'|'panda'
 *   mode: 'scene'(기본) | 'gray'(장면 비교용)
 */
(() => {
  const INK = '#141414', PAPER = '#fffdf7';
  const r1 = (v) => Math.round(v * 10) / 10;
  let seed = 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const svg = (W, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block;position:absolute;inset:0">${body}</svg>`;
  function wave(W, H, base, amp, k, ph, k2 = 0, amp2 = 0) {
    let d = `M0 ${H}`;
    const xs = [];
    for (let x = 0; x < W; x += 16) xs.push(x);
    xs.push(W);
    for (const x of xs) d += ` L${x} ${r1(base + amp * Math.sin((2 * Math.PI * k * x) / W + ph) + amp2 * Math.sin((2 * Math.PI * k2 * x) / W + ph * 2))}`;
    return d + ` L${W} ${H} Z`;
  }
  const waveY = (W, base, amp, k, ph, x) => base + amp * Math.sin((2 * Math.PI * k * x) / W + ph);
  const grad = (id, a, b, c) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient></defs>`;
  function stars(W, y0, y1, n, op = 0.5, sd = 5) {
    let s = '';
    seed = sd;
    for (let i = 0; i < n; i++) s += `<circle cx="${r1(rnd() * W)}" cy="${r1(y0 + rnd() * (y1 - y0))}" r="${r1(1 + rnd() * 1.6)}" fill="${PAPER}" opacity="${op}"/>`;
    return s;
  }
  const P = (o, k) => `stroke="${INK}" stroke-width="${k || 3}" stroke-linejoin="round"`;

  // ── 장면 10개: 바탕(정지) + 움직이는 것 하나(mover, 옆·위로만) + 켜지는 자리 10개(spots, ④) ──
  // 스팟 자리는 놀이 영역 비율(x: 0~1 of W, y: 0~1 of ph). kind: window | glow | star | cabin | bloom
  const SCENES = [
    { id: 'village', ko: '해 질 녘 마을', mover: 'hot-air balloon', moverKo: '열기구(옆으로)', light: '집 창문에 불', char: 'bear' },
    { id: 'undersea', ko: '바닷속', mover: 'bubble', moverKo: '거품(위로)', light: '산호·해파리 빛', char: 'penguin' },
    { id: 'space', ko: '우주', mover: 'comet', moverKo: '별똥별(옆으로)', light: '별자리 점 잇기', char: 'robot' },
    { id: 'forest', ko: '밤 숲', mover: 'firefly', moverKo: '반딧불(옆으로)', light: '나무에 등불', char: 'fox' },
    { id: 'snowpeak', ko: '달빛 눈 산', mover: 'aurora', moverKo: '오로라(옆으로)', light: '산장·길 등불', char: 'penguin' },
    { id: 'desert', ko: '밤 사막', mover: 'kite', moverKo: '연(옆으로)', light: '텐트 등불·모닥불', char: 'fox' },
    { id: 'fairground', ko: '놀이공원', mover: 'wheel turning', moverKo: '관람차(천천히 돎)', light: '관람차 칸 불빛', char: 'rabbit' },
    { id: 'skyisland', ko: '하늘 섬', mover: 'hot-air balloon', moverKo: '열기구(옆으로)', light: '섬의 크리스털 빛', char: 'rabbit' },
    { id: 'garden', ko: '밤 정원', mover: 'butterfly', moverKo: '나비(옆으로)', light: '꽃봉오리가 핌', char: 'panda' },
    { id: 'citynight', ko: '도시 밤', mover: 'blimp', moverKo: '비행선(옆으로)', light: '빌딩 창문 불', char: 'robot' },
  ];

  function house(x, y, s, wall) {
    return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(s * 100) / 100})" ${P(0, r1(3 / s))}><rect x="-26" y="-34" width="52" height="38" fill="${wall}"/><path d="M-32 -32 L0 -58 L32 -32 Z" fill="#2a2438"/></g>`;
  }
  function pine(x, y, s, fill) {
    return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(s * 100) / 100})" ${P(0, r1(3 / s))}><rect x="-4" y="-8" width="8" height="12" fill="#3a2a22"/><path d="M0 -62 L20 -30 L11 -30 L26 -8 L-26 -8 L-11 -30 L-20 -30 Z" fill="${fill}"/></g>`;
  }
  function balloon(x, y, s) {
    return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(s * 100) / 100})" ${P(0, r1(3 / s))}><path d="M0 -40 C24 -40 30 -16 18 2 L8 14 H-8 L-18 2 C-30 -16 -24 -40 0 -40 Z" fill="#7a3a50"/><path d="M0 -40 C8 -30 8 0 0 14 M0 -40 C-8 -30 -8 0 0 14" fill="none" stroke-width="${r1(2 / s)}"/><rect x="-7" y="20" width="14" height="10" fill="#5a3a2a"/><path d="M-8 14 L-6 20 M8 14 L6 20" fill="none" stroke-width="${r1(2 / s)}"/></g>`;
  }

  /** 장면 바탕 + 스팟 자리(fraction) */
  function sceneParts(id, W, H, bandH) {
    const top = bandH, ph = H - top, s = Math.min(W, H) / 820, X = (f) => f * W, Y = (f) => top + f * ph;
    let b = '', mover = '', spots = [];
    if (id === 'village') {
      b += grad('g1', '#1a1633', '#2b2350', '#3d2c5c') + `<rect width="${W}" height="${H}" fill="url(#g1)"/>` + stars(W, top, Y(0.45), 34);
      b += `<g transform="translate(${r1(X(0.83))} ${r1(Y(0.11))})"><circle r="${r1(30 * s)}" fill="#e8d890" ${P()}/><circle cx="${r1(12 * s)}" cy="${r1(-6 * s)}" r="${r1(26 * s)}" fill="#221c40"/></g>`;
      b += `<path d="${wave(W, H, Y(0.56), 0.035 * H, 2, 0.6, 5, 0.012 * H)}" fill="#2c3466" ${P()}/>`;
      b += `<path d="${wave(W, H, Y(0.66), 0.03 * H, 3, 2.1)}" fill="#22483f" ${P()}/>`;
      const hs = [[0.16, '#5a3036'], [0.33, '#2f3f66'], [0.5, '#4f3a2a'], [0.67, '#4a2c55'], [0.84, '#2f4a4a']];
      hs.forEach(([fx, c]) => { const gy = waveY(W, Y(0.66), 0.03 * H, 3, 2.1, X(fx)) + 8; b += house(X(fx), gy, 1.45 * s, c); spots.push({ x: X(fx) - 12 * 1.45 * s, y: gy - 20 * 1.45 * s, kind: 'window', w: 14 * 1.45 * s }); spots.push({ x: X(fx) + 12 * 1.45 * s, y: gy - 20 * 1.45 * s, kind: 'window', w: 14 * 1.45 * s }); });
      [0.08, 0.25, 0.42, 0.59, 0.76, 0.93].forEach((fx, i) => { b += pine(X(fx), waveY(W, Y(0.66), 0.03 * H, 3, 2.1, X(fx)) + 6, (0.8 + 0.15 * (i % 2)) * s, '#163f37'); });
      b += `<path d="${wave(W, H, Y(0.82), 0.012 * H, 2, 4)}" fill="#2a5e3c" ${P()}/>`;
      mover = balloon(X(0.3), Y(0.24), 1.1 * s);
      spots = [0, 2, 4, 6, 8, 1, 3, 5, 7, 9].map((i) => spots[i]);
    } else if (id === 'undersea') {
      b += grad('g2', '#0a1d3a', '#0f3348', '#123c48') + `<rect width="${W}" height="${H}" fill="url(#g2)"/>`;
      for (let i = 0; i < 5; i++) b += `<path d="M${r1(X(0.1 + 0.2 * i))} ${top} L${r1(X(0.04 + 0.2 * i))} ${r1(Y(0.7))} L${r1(X(0.14 + 0.2 * i))} ${r1(Y(0.7))} Z" fill="${PAPER}" opacity=".035"/>`;
      b += `<path d="${wave(W, H, Y(0.84), 0.015 * H, 3, 1)}" fill="#3a3a30" ${P()}/>`;
      [0.05, 0.2, 0.38, 0.62, 0.8, 0.95].forEach((fx, i) => { const h = (120 + (i % 3) * 40) * s, x = X(fx), y = Y(0.86); b += `<path d="M${r1(x)} ${r1(y)} q${r1(18 * s)} ${r1(-h / 3)} 0 ${r1(-h / 1.6)} q${r1(-16 * s)} ${r1(-h / 4)} ${r1(4 * s)} ${r1(-h / 2.8)}" fill="none" stroke="#1d5a44" stroke-width="${r1(12 * s)}" stroke-linecap="round"/><path d="M${r1(x)} ${r1(y)} q${r1(18 * s)} ${r1(-h / 3)} 0 ${r1(-h / 1.6)} q${r1(-16 * s)} ${r1(-h / 4)} ${r1(4 * s)} ${r1(-h / 2.8)}" fill="none" stroke="${INK}" stroke-width="2" opacity=".5"/>`; });
      [[0.12, 0.8], [0.3, 0.83], [0.47, 0.79], [0.7, 0.82], [0.88, 0.8]].forEach(([fx, fy]) => { spots.push({ x: X(fx), y: Y(fy), kind: 'glow', color: '#ff7aa8', r: 17 * s, base: '#4a2a3a' }); });
      [[0.18, 0.3], [0.42, 0.18], [0.6, 0.4], [0.78, 0.24], [0.9, 0.5]].forEach(([fx, fy]) => { spots.push({ x: X(fx), y: Y(fy), kind: 'jelly', color: '#9be7ff', r: 20 * s, base: '#2a3a55' }); });
      spots = [0, 5, 1, 6, 2, 7, 3, 8, 4, 9].map((i) => spots[i]);
      seed = 4; for (let i = 0; i < 6; i++) mover += `<circle cx="${r1(X(0.2 + rnd() * 0.6))}" cy="${r1(Y(0.3 + rnd() * 0.5))}" r="${r1((5 + rnd() * 6) * s)}" fill="none" stroke="${PAPER}" stroke-opacity=".35" stroke-width="2"/>`;
    } else if (id === 'space') {
      b += grad('g3', '#0b0a1e', '#1a1540') + `<rect width="${W}" height="${H}" fill="url(#g3)"/>` + stars(W, top, Y(0.8), 70, 0.45, 8);
      b += `<g transform="translate(${r1(X(0.8))} ${r1(Y(0.26))})"><ellipse rx="${r1(70 * s)}" ry="${r1(16 * s)}" fill="none" stroke="#6a5aa8" stroke-width="${r1(6 * s)}"/><circle r="${r1(42 * s)}" fill="#3a2f6e" ${P()}/><path d="M${r1(-70 * s)} 0 A${r1(70 * s)} ${r1(16 * s)} 0 0 0 ${r1(70 * s)} 0" fill="none" stroke="#6a5aa8" stroke-width="${r1(6 * s)}"/></g>`;
      b += `<path d="${wave(W, H, Y(0.84), 0.02 * H, 2, 0.4)}" fill="#2e2a46" ${P()}/>`;
      [[0.15, 0.92, 30], [0.45, 0.9, 22], [0.72, 0.94, 34]].forEach(([fx, fy, r]) => { b += `<ellipse cx="${r1(X(fx))}" cy="${r1(Y(fy))}" rx="${r1(r * s)}" ry="${r1(r * 0.35 * s)}" fill="#24203a" stroke="${INK}" stroke-width="2"/>`; });
      // 별자리(국자 모양 + 꼬리) 10점
      [[0.12, 0.2], [0.2, 0.14], [0.29, 0.18], [0.36, 0.28], [0.3, 0.4], [0.42, 0.46], [0.52, 0.4], [0.6, 0.5], [0.52, 0.6], [0.66, 0.66]].forEach(([fx, fy]) => spots.push({ x: X(fx), y: Y(fy), kind: 'star', r: 9 * s }));
      mover = `<path d="M${r1(X(0.55))} ${r1(Y(0.12))} l${r1(-90 * s)} ${r1(26 * s)}" stroke="${PAPER}" stroke-opacity=".35" stroke-width="${r1(4 * s)}" stroke-linecap="round"/><circle cx="${r1(X(0.55))}" cy="${r1(Y(0.12))}" r="${r1(6 * s)}" fill="#cfe8ff"/>`;
    } else if (id === 'forest') {
      b += grad('g4', '#0f2a28', '#14352f') + `<rect width="${W}" height="${H}" fill="url(#g4)"/>` + stars(W, top, Y(0.3), 16, 0.35, 9);
      b += `<path d="${wave(W, H, Y(0.6), 0.02 * H, 2, 1)}" fill="#1a3f35" ${P()}/>`;
      const tr = [[0.06, 2.4], [0.2, 1.8], [0.36, 2.1], [0.52, 1.7], [0.68, 2.2], [0.84, 1.9], [0.96, 2.5]];
      tr.forEach(([fx, k]) => { b += pine(X(fx), Y(0.9), k * s * 1.3, '#1f5446'); });
      b += `<path d="${wave(W, H, Y(0.9), 0.01 * H, 3, 0.3)}" fill="#22503d" ${P()}/>`;
      [[0.06, 0.55], [0.2, 0.6], [0.36, 0.5], [0.52, 0.66], [0.68, 0.52], [0.84, 0.62], [0.13, 0.75], [0.44, 0.74], [0.76, 0.76], [0.94, 0.7]].forEach(([fx, fy]) => spots.push({ x: X(fx), y: Y(fy), kind: 'lantern', r: 13 * s, color: '#ffc04a' }));
      seed = 9; for (let i = 0; i < 8; i++) mover += `<circle cx="${r1(X(rnd()))}" cy="${r1(Y(0.2 + 0.5 * rnd()))}" r="${r1(3 * s)}" fill="#d8f07a" opacity=".7"/>`;
    } else if (id === 'snowpeak') {
      b += grad('g5', '#141c3a', '#25305a') + `<rect width="${W}" height="${H}" fill="url(#g5)"/>` + stars(W, top, Y(0.4), 30, 0.45, 12);
      b += `<path d="M0 ${r1(Y(0.7))} L${r1(X(0.18))} ${r1(Y(0.3))} L${r1(X(0.32))} ${r1(Y(0.55))} L${r1(X(0.5))} ${r1(Y(0.2))} L${r1(X(0.7))} ${r1(Y(0.5))} L${r1(X(0.86))} ${r1(Y(0.32))} L${W} ${r1(Y(0.6))} L${W} ${H} L0 ${H} Z" fill="#3c466a" ${P()}/>`;
      b += `<path d="M${r1(X(0.43))} ${r1(Y(0.3))} L${r1(X(0.5))} ${r1(Y(0.2))} L${r1(X(0.57))} ${r1(Y(0.3))} L${r1(X(0.53))} ${r1(Y(0.28))} L${r1(X(0.5))} ${r1(Y(0.32))} L${r1(X(0.46))} ${r1(Y(0.28))} Z" fill="#5d6a8c" ${P(0, 2)}/>`;
      b += `<path d="${wave(W, H, Y(0.78), 0.02 * H, 2, 2)}" fill="#4a5578" ${P()}/>`;
      b += house(X(0.62), Y(0.8), 1.2 * s, '#4a3a3a');
      const path = [[0.08, 0.92], [0.18, 0.86], [0.28, 0.82], [0.38, 0.78], [0.47, 0.72], [0.55, 0.66], [0.6, 0.73], [0.66, 0.73], [0.76, 0.84], [0.88, 0.9]];
      path.forEach(([fx, fy], i) => spots.push(i === 6 || i === 7 ? { x: X(0.62) + (i === 6 ? -13 : 13) * 1.2 * s, y: Y(0.8) - 20 * 1.2 * s, kind: 'window', w: 13 * 1.2 * s } : { x: X(fx), y: Y(fy), kind: 'lantern', r: 9 * s, color: '#ffc04a' }));
      mover = `<path d="M${r1(X(0.05))} ${r1(Y(0.12))} C${r1(X(0.3))} ${r1(Y(0.02))} ${r1(X(0.55))} ${r1(Y(0.2))} ${r1(X(0.95))} ${r1(Y(0.08))}" fill="none" stroke="#3fd2a0" stroke-opacity=".22" stroke-width="${r1(28 * s)}" stroke-linecap="round"/>`;
    } else if (id === 'desert') {
      b += grad('g6', '#1c1434', '#3a2448') + `<rect width="${W}" height="${H}" fill="url(#g6)"/>` + stars(W, top, Y(0.5), 40, 0.45, 15);
      b += `<path d="${wave(W, H, Y(0.62), 0.04 * H, 1, 0.8, 3, 0.01 * H)}" fill="#4a3240" ${P()}/>`;
      b += `<path d="${wave(W, H, Y(0.78), 0.03 * H, 2, 2.4)}" fill="#5a3a36" ${P()}/>`;
      [[0.1, 1], [0.86, 1.2]].forEach(([fx, k]) => { const x = X(fx), y = Y(0.82); b += `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(k * s * 100) / 100})" ${P()}><path d="M-8 0 V-70 a8 8 0 0 1 16 0 V0 Z M8 -36 h12 v-18 a6 6 0 0 1 12 0 v30 h-24 Z M-8 -28 h-12 v-14 a6 6 0 0 0 -12 0 v26 h24 Z" fill="#2c4a38"/></g>`; });
      [[0.3, 0.84], [0.5, 0.8], [0.7, 0.85]].forEach(([fx, fy], i) => { const x = X(fx), y = Y(fy); b += `<path d="M${r1(x - 34 * s)} ${r1(y)} L${r1(x)} ${r1(y - 40 * s)} L${r1(x + 34 * s)} ${r1(y)} Z" fill="${['#6a3a3a', '#3a4a6a', '#5a4a2a'][i]}" ${P()}/>`; spots.push({ x, y: y - 12 * s, kind: 'window', w: 12 * s }); });
      [[0.2, 0.9], [0.4, 0.92], [0.6, 0.9], [0.8, 0.93]].forEach(([fx, fy]) => spots.push({ x: X(fx), y: Y(fy), kind: 'lantern', r: 9 * s, color: '#ff9a3a' }));
      [[0.24, 0.66], [0.56, 0.62], [0.78, 0.68]].forEach(([fx, fy]) => spots.push({ x: X(fx), y: Y(fy), kind: 'lantern', r: 8 * s, color: '#ffc04a' }));
      spots = [0, 3, 7, 1, 4, 8, 2, 5, 9, 6].map((i) => spots[i]);
      mover = `<g transform="translate(${r1(X(0.36))} ${r1(Y(0.22))}) scale(${r1(s * 100) / 100})" ${P()}><path d="M0 -26 L18 0 L0 26 L-18 0 Z" fill="#5a3a6a"/><path d="M0 26 C10 40 -10 48 4 62" fill="none" stroke-width="2"/></g>`;
    } else if (id === 'fairground') {
      b += grad('g7', '#1a1236', '#2e1f4a') + `<rect width="${W}" height="${H}" fill="url(#g7)"/>` + stars(W, top, Y(0.4), 26, 0.4, 18);
      const cx = X(0.62), cy = Y(0.42), R = Math.min(0.26 * ph, 0.22 * W);
      b += `<path d="M${r1(cx)} ${r1(cy)} L${r1(cx - R * 0.6)} ${r1(Y(0.86))} M${r1(cx)} ${r1(cy)} L${r1(cx + R * 0.6)} ${r1(Y(0.86))}" stroke="#4a3a6a" stroke-width="${r1(10 * s)}"/>`;
      let spokes = '';
      for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * Math.PI; spokes += `<path d="M0 0 L${r1(R * Math.cos(a))} ${r1(R * Math.sin(a))}" stroke="#4a3a6a" stroke-width="${r1(4 * s)}"/>`; spots.push({ x: cx + R * Math.cos(a), y: cy + R * Math.sin(a), kind: 'cabin', r: 16 * s, color: ['#ff7a5a', '#ffd25a', '#7ad0ff', '#9aff8a', '#ff8ad8'][i % 5] }); }
      mover = `<g transform="translate(${r1(cx)} ${r1(cy)})"><circle r="${r1(R)}" fill="none" stroke="#4a3a6a" stroke-width="${r1(6 * s)}"/>${spokes}<circle r="${r1(10 * s)}" fill="#4a3a6a" ${P()}/></g>`;
      b += `<path d="${wave(W, H, Y(0.86), 0.01 * H, 2, 0)}" fill="#2a2440" ${P()}/>`;
      [[0.14, '#5a2a3a'], [0.3, '#2a3a5a']].forEach(([fx, c]) => { const x = X(fx), y = Y(0.87); b += `<path d="M${r1(x - 50 * s)} ${r1(y)} L${r1(x - 50 * s)} ${r1(y - 40 * s)} L${r1(x)} ${r1(y - 90 * s)} L${r1(x + 50 * s)} ${r1(y - 40 * s)} L${r1(x + 50 * s)} ${r1(y)} Z" fill="${c}" ${P()}/><path d="M${r1(x - 16 * s)} ${r1(y - 40 * s)} L${r1(x)} ${r1(y - 90 * s)} L${r1(x + 16 * s)} ${r1(y - 40 * s)}" fill="#3a2a4a" ${P(0, 2)}/>`; });
    } else if (id === 'skyisland') {
      b += grad('g8', '#1e1a42', '#34295a', '#4a2f5a') + `<rect width="${W}" height="${H}" fill="url(#g8)"/>` + stars(W, top, Y(0.35), 20, 0.4, 21);
      const isl = [[0.2, 0.42, 1], [0.55, 0.62, 1.4], [0.85, 0.36, 0.9], [0.36, 0.84, 0.8]];
      isl.forEach(([fx, fy, k]) => { const x = X(fx), y = Y(fy), w = 110 * k * s; b += `<path d="M${r1(x - w)} ${r1(y)} Q${r1(x)} ${r1(y + 1.3 * w)} ${r1(x + w)} ${r1(y)} Z" fill="#3a2f3a" ${P()}/><path d="M${r1(x - w)} ${r1(y)} Q${r1(x)} ${r1(y - 0.25 * w)} ${r1(x + w)} ${r1(y)} Z" fill="#2a5a46" ${P()}/>`; });
      const cr = [[0.14, 0.4], [0.24, 0.39], [0.48, 0.58], [0.56, 0.56], [0.64, 0.59], [0.8, 0.34], [0.89, 0.33], [0.31, 0.82], [0.4, 0.81], [0.6, 0.66]];
      cr.forEach(([fx, fy]) => spots.push({ x: X(fx), y: Y(fy) - 10 * s, kind: 'crystal', r: 15 * s, color: '#b49bff', base: '#3a3460' }));
      spots = [0, 2, 5, 7, 1, 3, 6, 8, 4, 9].map((i) => spots[i]);
      mover = balloon(X(0.42), Y(0.2), 1.0 * s);
    } else if (id === 'garden') {
      b += grad('g9', '#141c34', '#1e2a40') + `<rect width="${W}" height="${H}" fill="url(#g9)"/>` + stars(W, top, Y(0.35), 22, 0.4, 24);
      b += `<g transform="translate(${r1(X(0.18))} ${r1(Y(0.14))})"><circle r="${r1(26 * s)}" fill="#e8d890" ${P()}/></g>`;
      b += `<rect x="0" y="${r1(Y(0.5))}" width="${W}" height="${r1(0.5 * ph + 4)}" fill="#1c3a30" ${P()}/>`;
      for (let x = 10; x < W; x += 34 * s) b += `<rect x="${r1(x)}" y="${r1(Y(0.42))}" width="${r1(12 * s)}" height="${r1(0.1 * ph)}" fill="#3a3046" ${P(0, 2)}/>`;
      b += `<rect x="0" y="${r1(Y(0.45))}" width="${W}" height="${r1(8 * s)}" fill="#3a3046" ${P(0, 2)}/>`;
      [[0.0, 0.62, 0.3], [0.38, 0.6, 0.24], [0.7, 0.64, 0.3]].forEach(([fx, fy, fw]) => { b += `<rect x="${r1(X(fx))}" y="${r1(Y(fy))}" width="${r1(X(fw))}" height="${r1(0.12 * ph)}" rx="${r1(20 * s)}" fill="#1f4a3a" ${P()}/>`; });
      [[0.1, 0.82], [0.2, 0.86], [0.3, 0.8], [0.42, 0.86], [0.52, 0.82], [0.62, 0.88], [0.72, 0.82], [0.82, 0.86], [0.92, 0.8], [0.58, 0.58]].forEach(([fx, fy]) => spots.push({ x: X(fx), y: Y(fy), kind: 'bloom', r: 15 * s, color: ['#ff8ab5', '#ffd25a', '#b49bff', '#ff9a6a', '#8ae0ff'][Math.floor(fx * 10) % 5] }));
      mover = `<g transform="translate(${r1(X(0.66))} ${r1(Y(0.28))}) scale(${r1(s * 100) / 100})" ${P(0, 2)}><path d="M0 0 C-14 -18 -26 -6 -16 6 C-24 14 -10 22 0 6 Z" fill="#6a4a8a"/><path d="M0 0 C14 -18 26 -6 16 6 C24 14 10 22 0 6 Z" fill="#6a4a8a"/></g>`;
    } else {
      b += grad('g10', '#141432', '#26244a') + `<rect width="${W}" height="${H}" fill="url(#g10)"/>` + stars(W, top, Y(0.25), 14, 0.35, 27);
      seed = 31; let x = 0; const bld = [];
      while (x < W) { const w = (80 + rnd() * 70) * s, h = (0.3 + rnd() * 0.35) * ph; bld.push([x, w, h]); b += `<rect x="${r1(x)}" y="${r1(Y(0.86) - h)}" width="${r1(w)}" height="${r1(h)}" fill="${['#25264a', '#2c2a52', '#222c44'][Math.floor(rnd() * 3)]}" ${P()}/>`; for (let wy = Y(0.86) - h + 18 * s; wy < Y(0.86) - 24 * s; wy += 30 * s) for (let wx = x + 12 * s; wx < x + w - 18 * s; wx += 24 * s) b += `<rect x="${r1(wx)}" y="${r1(wy)}" width="${r1(9 * s)}" height="${r1(11 * s)}" fill="#1a1a30"/>`; x += w; }
      b += `<rect x="0" y="${r1(Y(0.86))}" width="${W}" height="${r1(0.14 * ph + 4)}" fill="#24242c" ${P()}/>`;
      bld.slice(0, 10).forEach(([bx, w, h], i) => spots.push({ x: bx + w / 2, y: Y(0.86) - h * (0.35 + 0.1 * (i % 4)), kind: 'window', w: 18 * s, tall: true }));
      while (spots.length < 10) spots.push({ x: X(0.1 * spots.length), y: Y(0.7), kind: 'window', w: 14 * s });
      mover = `<g transform="translate(${r1(X(0.3))} ${r1(Y(0.14))}) scale(${r1(s * 100) / 100})" ${P()}><ellipse rx="60" ry="18" fill="#4a4a6a"/><rect x="-14" y="16" width="28" height="10" fill="#3a3a5a"/></g>`;
    }
    return { base: b, mover, spots };
  }

  /** ④ 켜지는 자리 그리기: on이면 밝은 색 + 옅은 빛무리(반지름 2배, 방사형 .32 → 0) */
  function spotSvg(sp, on, prev) {
    const k = sp.kind;
    // 빛무리: 가운데 .32 → 바깥 0(방사형), 반지름 = 크기 × 2
    const halo = (c, r) => (on ? `<circle cx="${r1(sp.x)}" cy="${r1(sp.y)}" r="${r1(r * 2)}" fill="url(#hl-${c.slice(1)})"/>` : '');
    if (k === 'window') {
      const w = sp.w, h = sp.tall ? w * 1.25 : w;
      return halo('#ffd27a', w) + `<rect x="${r1(sp.x - w / 2)}" y="${r1(sp.y - h / 2)}" width="${r1(w)}" height="${r1(h)}" fill="${on ? '#ffd27a' : '#1e1a30'}" stroke="${INK}" stroke-width="2"/>`;
    }
    if (k === 'star') {
      const line = on && prev ? `<path d="M${r1(prev.x)} ${r1(prev.y)} L${r1(sp.x)} ${r1(sp.y)}" stroke="#cfe8ff" stroke-opacity=".6" stroke-width="2.5"/>` : '';
      return line + halo('#cfe8ff', sp.r) + (on ? `<path d="M${r1(sp.x)} ${r1(sp.y - sp.r * 1.6)} L${r1(sp.x + sp.r * 0.45)} ${r1(sp.y - sp.r * 0.45)} L${r1(sp.x + sp.r * 1.6)} ${r1(sp.y)} L${r1(sp.x + sp.r * 0.45)} ${r1(sp.y + sp.r * 0.45)} L${r1(sp.x)} ${r1(sp.y + sp.r * 1.6)} L${r1(sp.x - sp.r * 0.45)} ${r1(sp.y + sp.r * 0.45)} L${r1(sp.x - sp.r * 1.6)} ${r1(sp.y)} L${r1(sp.x - sp.r * 0.45)} ${r1(sp.y - sp.r * 0.45)} Z" fill="#e8f4ff" stroke="${INK}" stroke-width="1.5"/>` : `<circle cx="${r1(sp.x)}" cy="${r1(sp.y)}" r="${r1(sp.r * 0.55)}" fill="none" stroke="${PAPER}" stroke-opacity=".4" stroke-width="2" stroke-dasharray="3 3"/>`);
    }
    if (k === 'bloom') {
      if (!on) return `<path d="M${r1(sp.x)} ${r1(sp.y + sp.r * 1.6)} V${r1(sp.y)}" stroke="#2f6a4a" stroke-width="3"/><ellipse cx="${r1(sp.x)}" cy="${r1(sp.y)}" rx="${r1(sp.r * 0.45)}" ry="${r1(sp.r * 0.7)}" fill="#2f5a3a" stroke="${INK}" stroke-width="2"/>`;
      let p = `<path d="M${r1(sp.x)} ${r1(sp.y + sp.r * 1.6)} V${r1(sp.y)}" stroke="#2f6a4a" stroke-width="3"/>` + halo(sp.color, sp.r);
      for (let i = 0; i < 5; i++) { const a = (i / 5) * 2 * Math.PI; p += `<circle cx="${r1(sp.x + sp.r * 0.75 * Math.sin(a))}" cy="${r1(sp.y - sp.r * 0.75 * Math.cos(a))}" r="${r1(sp.r * 0.55)}" fill="${sp.color}" stroke="${INK}" stroke-width="2"/>`; }
      return p + `<circle cx="${r1(sp.x)}" cy="${r1(sp.y)}" r="${r1(sp.r * 0.4)}" fill="#ffe680" stroke="${INK}" stroke-width="2"/>`;
    }
    if (k === 'jelly') {
      const c = on ? sp.color : sp.base;
      return halo(sp.color, sp.r) + `<path d="M${r1(sp.x - sp.r)} ${r1(sp.y)} a${r1(sp.r)} ${r1(sp.r)} 0 0 1 ${r1(2 * sp.r)} 0 Z" fill="${c}" stroke="${INK}" stroke-width="2"/>` + [-0.6, 0, 0.6].map((d) => `<path d="M${r1(sp.x + d * sp.r)} ${r1(sp.y)} q${r1(sp.r * 0.3)} ${r1(sp.r * 0.6)} 0 ${r1(sp.r * 1.2)}" fill="none" stroke="${c}" stroke-width="2.5"/>`).join('');
    }
    if (k === 'crystal') {
      const c = on ? sp.color : sp.base;
      return halo(sp.color, sp.r) + `<path d="M${r1(sp.x)} ${r1(sp.y - sp.r * 1.4)} L${r1(sp.x + sp.r * 0.7)} ${r1(sp.y)} L${r1(sp.x)} ${r1(sp.y + sp.r * 0.8)} L${r1(sp.x - sp.r * 0.7)} ${r1(sp.y)} Z" fill="${c}" stroke="${INK}" stroke-width="2"/>`;
    }
    // glow(산호)·lantern(등불)·cabin(관람차 칸)
    const c = on ? sp.color : sp.base || '#2a2440';
    const shape = k === 'cabin' ? `<rect x="${r1(sp.x - sp.r)}" y="${r1(sp.y - sp.r * 0.8)}" width="${r1(2 * sp.r)}" height="${r1(1.6 * sp.r)}" rx="${r1(sp.r * 0.4)}" fill="${c}" stroke="${INK}" stroke-width="2.5"/>` : k === 'lantern' ? `<path d="M${r1(sp.x)} ${r1(sp.y - sp.r * 2)} V${r1(sp.y - sp.r)}" stroke="${INK}" stroke-width="2"/><rect x="${r1(sp.x - sp.r * 0.7)}" y="${r1(sp.y - sp.r)}" width="${r1(sp.r * 1.4)}" height="${r1(sp.r * 1.8)}" rx="${r1(sp.r * 0.4)}" fill="${c}" stroke="${INK}" stroke-width="2"/>` : `<path d="M${r1(sp.x)} ${r1(sp.y + sp.r)} V${r1(sp.y - sp.r * 0.2)} M${r1(sp.x)} ${r1(sp.y + sp.r * 0.3)} L${r1(sp.x - sp.r * 0.9)} ${r1(sp.y - sp.r * 0.6)} M${r1(sp.x)} ${r1(sp.y + sp.r * 0.1)} L${r1(sp.x + sp.r * 0.9)} ${r1(sp.y - sp.r * 0.8)}" stroke="${c}" stroke-width="${r1(sp.r * 0.55)}" stroke-linecap="round"/>`;
    return halo(sp.color, sp.r) + shape;
  }

  // ── ② 인형 캐릭터(독자 그림): 부분 10개 — 1 머리, 2·3 귀, 4 몸, 5·6 팔, 7·8 다리, 9 배, 10 리본(로봇은 안테나 불) ──
  const CHARS = {
    bear: { ko: '곰인형', main: '#c98a4b', light: '#f1d3a8', acc: '#ff4a1c', ear: 'round' },
    rabbit: { ko: '토끼인형', main: '#f2b8cc', light: '#fbe3ec', acc: '#2b4bff', ear: 'long' },
    penguin: { ko: '펭귄인형', main: '#4a5c8c', light: '#f4f1e8', acc: '#ff4a1c', ear: 'tuft', beak: '#ffb020' },
    robot: { ko: '로봇인형', main: '#9aa7b8', light: '#7fd4ff', acc: '#ffd25a', ear: 'bolt' },
    fox: { ko: '여우인형', main: '#e8743b', light: '#fff0dc', acc: '#2fd27a', ear: 'pointy' },
    panda: { ko: '판다인형', main: '#f4f1e8', light: '#f4f1e8', dark: '#2a2a32', acc: '#ff4a1c', ear: 'round' },
  };
  const ORDER = ['head', 'earL', 'earR', 'body', 'armL', 'armR', 'legL', 'legR', 'belly', 'bow'];
  function doll(kind, cx, by, S, colored) {
    const c = CHARS[kind], u = S / 10, on = (p) => ORDER.indexOf(p) < colored;
    const st = (p) => (on(p) ? `stroke="${INK}" stroke-width="3.5"` : `stroke="${PAPER}" stroke-opacity=".6" stroke-width="3" stroke-dasharray="7 5"`);
    const fill = (p, col) => (on(p) ? col : 'rgba(255,253,247,.06)');
    const dark = c.dark || c.main;
    const sq = kind === 'robot';
    const shape = (p, col, d) => `<g data-part="${p}">${d.replace(/FILL/g, fill(p, col)).replace(/STROKE/g, st(p))}</g>`;
    let g = '';
    g += shape('legL', kind === 'panda' ? dark : c.main, sq ? `<rect x="${-2.2 * u}" y="${3.2 * u}" width="${1.6 * u}" height="${1.6 * u}" rx="${0.3 * u}" fill="FILL" STROKE/>` : `<ellipse cx="${-1.3 * u}" cy="${4.1 * u}" rx="${1.1 * u}" ry="${0.8 * u}" fill="FILL" STROKE/>`);
    g += shape('legR', kind === 'panda' ? dark : c.main, sq ? `<rect x="${0.6 * u}" y="${3.2 * u}" width="${1.6 * u}" height="${1.6 * u}" rx="${0.3 * u}" fill="FILL" STROKE/>` : `<ellipse cx="${1.3 * u}" cy="${4.1 * u}" rx="${1.1 * u}" ry="${0.8 * u}" fill="FILL" STROKE/>`);
    g += shape('body', c.main, sq ? `<rect x="${-2.2 * u}" y="${0.6 * u}" width="${4.4 * u}" height="${3.2 * u}" rx="${0.5 * u}" fill="FILL" STROKE/>` : `<ellipse cx="0" cy="${2.2 * u}" rx="${2.2 * u}" ry="${2.1 * u}" fill="FILL" STROKE/>`);
    g += shape('belly', c.light, sq ? `<rect x="${-1.2 * u}" y="${1.4 * u}" width="${2.4 * u}" height="${1.6 * u}" rx="${0.3 * u}" fill="FILL" STROKE/>` : `<ellipse cx="0" cy="${2.5 * u}" rx="${1.3 * u}" ry="${1.2 * u}" fill="FILL" STROKE/>`);
    if (!sq && on('belly')) g += `<path d="M0 ${1.4 * u} V${3.6 * u}" stroke="${INK}" stroke-opacity=".5" stroke-width="2" stroke-dasharray="4 4"/>`; // 인형 바느질 선
    const armCol = kind === 'panda' ? dark : c.main;
    g += shape('armL', armCol, kind === 'penguin' ? `<path d="M${-2 * u} ${1 * u} Q${-3.4 * u} ${2.4 * u} ${-2.6 * u} ${3.4 * u} Q${-2 * u} ${2.6 * u} ${-1.8 * u} ${1.6 * u} Z" fill="FILL" STROKE/>` : sq ? `<rect x="${-3.4 * u}" y="${1 * u}" width="${1.1 * u}" height="${2.4 * u}" rx="${0.3 * u}" fill="FILL" STROKE/>` : `<ellipse cx="${-2.3 * u}" cy="${1.9 * u}" rx="${0.75 * u}" ry="${1.3 * u}" transform="rotate(28 ${-2.3 * u} ${1.9 * u})" fill="FILL" STROKE/>`);
    g += shape('armR', armCol, kind === 'penguin' ? `<path d="M${2 * u} ${1 * u} Q${3.4 * u} ${2.4 * u} ${2.6 * u} ${3.4 * u} Q${2 * u} ${2.6 * u} ${1.8 * u} ${1.6 * u} Z" fill="FILL" STROKE/>` : sq ? `<rect x="${2.3 * u}" y="${1 * u}" width="${1.1 * u}" height="${2.4 * u}" rx="${0.3 * u}" fill="FILL" STROKE/>` : `<ellipse cx="${2.3 * u}" cy="${1.9 * u}" rx="${0.75 * u}" ry="${1.3 * u}" transform="rotate(-28 ${2.3 * u} ${1.9 * u})" fill="FILL" STROKE/>`);
    const earCol = kind === 'panda' ? dark : c.main;
    const ear = (side) => {
      const sx = side === 'L' ? -1 : 1;
      if (c.ear === 'round') return `<circle cx="${sx * 1.8 * u}" cy="${-3.3 * u}" r="${0.9 * u}" fill="FILL" STROKE/>`;
      if (c.ear === 'long') return `<ellipse cx="${sx * 0.95 * u}" cy="${-4.6 * u}" rx="${0.6 * u}" ry="${1.8 * u}" transform="rotate(${sx * 10} ${sx * 0.95 * u} ${-4.6 * u})" fill="FILL" STROKE/>`;
      if (c.ear === 'pointy') return `<path d="M${sx * 0.9 * u} ${-3.2 * u} L${sx * 2.1 * u} ${-5 * u} L${sx * 2.4 * u} ${-2.4 * u} Z" fill="FILL" STROKE/>`;
      if (c.ear === 'tuft') return `<path d="M${sx * 0.3 * u} ${-3.6 * u} Q${sx * 1 * u} ${-4.8 * u} ${sx * 1.4 * u} ${-3.4 * u} Z" fill="FILL" STROKE/>`;
      return `<rect x="${sx > 0 ? 2.2 * u : -2.9 * u}" y="${-2.2 * u}" width="${0.7 * u}" height="${1.2 * u}" rx="${0.2 * u}" fill="FILL" STROKE/>`;
    };
    g += shape('earL', earCol, ear('L')) + shape('earR', earCol, ear('R'));
    g += shape('head', c.main, sq ? `<rect x="${-2.2 * u}" y="${-3.6 * u}" width="${4.4 * u}" height="${3.6 * u}" rx="${0.6 * u}" fill="FILL" STROKE/>` : `<circle cx="0" cy="${-1.5 * u}" r="${2.3 * u}" fill="FILL" STROKE/>`);
    // 얼굴(머리를 칠하면 검정, 아니면 점선 색)
    const fc = on('head') ? INK : 'rgba(255,253,247,.6)';
    let face = '';
    if (kind === 'panda' && on('head')) face += `<ellipse cx="${-0.85 * u}" cy="${-1.6 * u}" rx="${0.55 * u}" ry="${0.7 * u}" fill="${dark}"/><ellipse cx="${0.85 * u}" cy="${-1.6 * u}" rx="${0.55 * u}" ry="${0.7 * u}" fill="${dark}"/>`;
    if (kind === 'fox' && on('head')) face += `<path d="M${-1.6 * u} ${-0.9 * u} Q0 ${0.9 * u} ${1.6 * u} ${-0.9 * u} Q0 ${-0.2 * u} ${-1.6 * u} ${-0.9 * u} Z" fill="${c.light}"/>`;
    const eyeY = sq ? -2 * u : -1.6 * u;
    face += `<circle cx="${-0.85 * u}" cy="${eyeY}" r="${0.28 * u}" fill="${kind === 'panda' && on('head') ? PAPER : fc}"/><circle cx="${0.85 * u}" cy="${eyeY}" r="${0.28 * u}" fill="${kind === 'panda' && on('head') ? PAPER : fc}"/>`;
    if (kind === 'penguin') face += `<path d="M${-0.4 * u} ${-0.9 * u} L${0.4 * u} ${-0.9 * u} L0 ${-0.3 * u} Z" fill="${on('head') ? c.beak : 'none'}" stroke="${fc}" stroke-width="2"/>`;
    else if (sq) face += `<rect x="${-0.9 * u}" y="${-1 * u}" width="${1.8 * u}" height="${0.35 * u}" rx="${0.15 * u}" fill="${fc}"/>`;
    else face += `<ellipse cx="0" cy="${-0.85 * u}" rx="${0.32 * u}" ry="${0.22 * u}" fill="${fc}"/><path d="M${-0.4 * u} ${-0.45 * u} Q0 ${-0.15 * u} ${0.4 * u} ${-0.45 * u}" fill="none" stroke="${fc}" stroke-width="2"/>`;
    if (colored >= 10 && !sq) face += `<circle cx="${-1.45 * u}" cy="${-0.9 * u}" r="${0.35 * u}" fill="#ff8aa8" opacity=".7"/><circle cx="${1.45 * u}" cy="${-0.9 * u}" r="${0.35 * u}" fill="#ff8aa8" opacity=".7"/>`; // 다 칠하면 볼 터치
    g += face;
    // 10 리본(로봇은 안테나 불)
    g += shape('bow', c.acc, sq ? `<path d="M0 ${-3.6 * u} V${-4.6 * u}" stroke="${on('bow') ? INK : 'rgba(255,253,247,.6)'}" stroke-width="3"/><circle cx="0" cy="${-4.9 * u}" r="${0.45 * u}" fill="FILL" STROKE/>` : `<path d="M0 ${0.75 * u} L${-1.1 * u} ${0.2 * u} L${-1.1 * u} ${1.3 * u} Z M0 ${0.75 * u} L${1.1 * u} ${0.2 * u} L${1.1 * u} ${1.3 * u} Z" fill="FILL" STROKE/><circle cx="0" cy="${0.75 * u}" r="${0.3 * u}" fill="FILL" STROKE/>`);
    return `<g transform="translate(${r1(cx)} ${r1(by - 5 * u)})">${g}</g>`;
  }

  function host() {
    let el = document.getElementById('play-bg');
    if (!el) {
      el = document.createElement('div');
      el.id = 'play-bg';
      el.setAttribute('aria-hidden', 'true');
      document.getElementById('camera-dim').after(el);
    }
    return el;
  }
  function charBox(W, H) {
    const S = 0.3 * Math.min(W, H);
    return { S, cx: W - 0.3 * S - 24, by: H - 58 }; // 오른쪽 아래(카메라 켜짐 표시 위)
  }
  function compose(o, W, H) {
    const { base, mover, spots } = sceneParts(o.scene, W, H, o.bandH || 0);
    const lit = o.lit || 0;
    let sp = '';
    spots.forEach((s, i) => { sp += `<g data-spot="${i}"${i < lit ? ' data-on=""' : ''}>${spotSvg(s, i < lit, i > 0 ? spots[i - 1] : null)}</g>`; });
    let ch = '';
    if (o.character) { const b = charBox(W, H); ch = doll(o.character, b.cx, b.by, b.S, o.colored || 0); }
    const cols = ['#ffd27a', '#ff7aa8', '#9be7ff', '#cfe8ff', '#ffc04a', '#ff9a3a', '#ff7a5a', '#ffd25a', '#7ad0ff', '#9aff8a', '#ff8ad8', '#b49bff', '#ff8ab5', '#ff9a6a', '#8ae0ff'];
    const hl = cols.map((c) => `<radialGradient id="hl-${c.slice(1)}"><stop offset="0" stop-color="${c}" stop-opacity=".32"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('');
    const dots = `<defs>${hl}<pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="1.5" fill="#fffdf7" opacity=".07"/></pattern></defs>`;
    return { base, mover, spots: sp, ch, dots };
  }

  window.__v11c = {
    SCENES, CHARS, ORDER,
    render(o) {
      const W = innerWidth, H = innerHeight, el = host();
      const c = compose(o, W, H);
      el.innerHTML = svg(W, H, c.dots + c.base + `<rect width="${W}" height="${H}" fill="url(#dots)"/>` + `<g class="mover">${c.mover}</g>` + (o.lightsOff ? '' : c.spots) + c.ch);
    },
    clear() { document.getElementById('play-bg')?.remove(); },
    /** 결과 화면 축소판 */
    thumb(o, k) {
      const W = innerWidth, H = innerHeight, c = compose(o, W, H);
      const inner = svg(W, H, c.dots.replace('id="dots"', 'id="dotsT"').replace(/id="hl-/g, 'id="hlT-') + c.base.replace(/id="g(\d+)"/g, 'id="gT$1"').replace(/url\(#g(\d+)\)/g, 'url(#gT$1)') + c.mover + (o.lightsOff ? '' : c.spots.replace(/url\(#hl-/g, 'url(#hlT-')) + c.ch);
      return `<div style="position:relative;width:${r1(W * k)}px;height:${r1((H - o.bandH) * k)}px;overflow:hidden;border:3px solid ${INK};border-radius:10px;box-shadow:inset 0 0 0 2px #fff;flex:none"><div style="position:absolute;left:0;top:${r1(-o.bandH * k)}px;width:${W}px;height:${H}px;transform:scale(${k});transform-origin:0 0">${inner}</div></div>`;
    },
  };
})();
