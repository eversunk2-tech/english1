/*
 * v11b 시안 전용(Plan 2026-12-02) — 놀이 화면 배경 그림 후보 1~5와 추천 조합(1+3)을 인라인 SVG로 그린다.
 * 외부 요청 0: 그림 파일·글꼴 없이 모두 코드. Build는 이 규칙을 src/render/playBg.ts(+ styles.css)로 옮긴다 — 이 파일은 앱에 넣지 않는다.
 * 쓰는 법: window.__bg.render(kind, opts)
 *   kind: 'landscape'(1) | 'topic'(2) | 'stickers'(3) | 'notebook'(4) | 'reactive'(5) | 'combo'(1+3) | 'none'
 *   opts: { bandH, filled(0~10), popLast, group('forest'|'kitchen'|'town'|'stage'|'sky'), react('calm'|'combo'|'wrong') }
 */
(() => {
  const INK = '#141414', PAPER = '#fffdf7', YELLOW = '#ffd400', RED = '#ff4a1c', GREEN = '#2fd27a', COBALT = '#2b4bff', SKYB = '#7fd4ff';
  const r1 = (v) => Math.round(v * 10) / 10;
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // 주기 물결(타일 양 끝이 맞물리게 k는 정수) — 언덕 윤곽
  function wave(W, H, base, amp, k, ph, k2 = 0, amp2 = 0) {
    let d = `M0 ${H} L0 ${r1(base + amp * Math.sin(ph))}`;
    for (let x = 0; x <= W; x += 16) {
      const y = base + amp * Math.sin((2 * Math.PI * k * x) / W + ph) + amp2 * Math.sin((2 * Math.PI * k2 * x) / W + ph * 2);
      d += ` L${x} ${r1(y)}`;
    }
    return d + ` L${W} ${r1(base + amp * Math.sin(2 * Math.PI * k + ph) + amp2 * Math.sin(2 * Math.PI * k2 + ph * 2))} L${W} ${H} Z`;
  }
  const svg = (W, H, body, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" ${extra} style="display:block">${body}</svg>`;

  function stars(W, y0, y1, n, op = 0.55) {
    let s = '';
    seed = 5;
    for (let i = 0; i < n; i++) {
      const x = rnd() * W, y = y0 + rnd() * (y1 - y0), r = 1.2 + rnd() * 1.6;
      s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${PAPER}" opacity="${op}"/>`;
    }
    return s;
  }
  function cloud(x, y, s, fill = '#463d7c') {
    return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(s * 100) / 100})" stroke="${INK}" stroke-width="${r1(3 / s)}" stroke-linejoin="round">
      <path d="M-60 18 a22 22 0 0 1 8 -40 a30 30 0 0 1 52 -12 a24 24 0 0 1 44 10 a20 20 0 0 1 14 42 z" fill="${fill}"/>
      <path d="M-44 -14 a30 30 0 0 1 44 -14" fill="none" stroke="rgba(255,253,247,.18)" stroke-width="${r1(5 / s)}" stroke-linecap="round"/></g>`;
  }
  function house(x, y, s, wall = '#7a3a33', lit = true) {
    return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(s * 100) / 100})" stroke="${INK}" stroke-width="${r1(3 / s)}" stroke-linejoin="round">
      <rect x="-22" y="-26" width="44" height="30" fill="${wall}"/><path d="M-28 -24 L0 -48 L28 -24 Z" fill="#2a2438"/>
      <rect x="-12" y="-18" width="10" height="10" fill="${lit ? YELLOW : '#2a2438'}" stroke-width="${r1(2 / s)}"/><rect x="5" y="-14" width="9" height="18" fill="#2a2438" stroke-width="${r1(2 / s)}"/></g>`;
  }
  function tree(x, y, s, fill = '#163f37') {
    return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(s * 100) / 100})" stroke="${INK}" stroke-width="${r1(3 / s)}" stroke-linejoin="round">
      <rect x="-4" y="-8" width="8" height="12" fill="#3a2a22"/><path d="M0 -62 L20 -30 L11 -30 L26 -8 L-26 -8 L-11 -30 L-20 -30 Z" fill="${fill}"/></g>`;
  }

  // ── 1. 천천히 흐르는 풍경(해 질 녘 마을) — 층 3개: 구름(빠름) / 먼 언덕(가장 느림) / 마을·가까운 언덕 ──
  function landscapeLayers(W, H, bandH) {
    const top = bandH;
    const cloudsTile = (() => {
      let b = '';
      const ys = [0.16, 0.34, 0.24, 0.42];
      [[0.08, 0], [0.36, 1], [0.62, 2], [0.86, 3]].forEach(([fx, i]) => { b += cloud(fx * W, top + ys[i] * (H - top), (0.55 + 0.1 * (i % 2)) * Math.min(W, H) / 820); });
      return svg(W, H, b);
    })();
    const far = svg(W, H, `<path d="${wave(W, H, top + 0.56 * (H - top), 0.035 * H, 2, 0.6, 5, 0.012 * H)}" fill="#2c3466" stroke="${INK}" stroke-width="3"/>`);
    const nearB = (() => {
      const gy = top + 0.74 * (H - top);
      const s = Math.min(W, H) / 820;
      let b = `<path d="${wave(W, H, top + 0.66 * (H - top), 0.03 * H, 3, 2.1)}" fill="#22483f" stroke="${INK}" stroke-width="3"/>`;
      [[0.18, 0.9], [0.27, 0.75], [0.55, 0.85], [0.74, 1], [0.93, 0.8]].forEach(([fx, k]) => { b += tree(fx * W, top + 0.665 * (H - top) + 0.03 * H * Math.sin(2 * Math.PI * 3 * fx + 2.1) + 4, k * s); });
      [[0.38, 1], [0.46, 0.85], [0.66, 0.95], [0.84, 0.9]].forEach(([fx, k], i) => { b += house(fx * W, top + 0.665 * (H - top) + 0.03 * H * Math.sin(2 * Math.PI * 3 * fx + 2.1) + 6, k * s, ['#7a3a33', '#2f4f7a', '#6a4a2a', '#5a3060'][i], i !== 2); });
      b += `<path d="${wave(W, H, gy + 0.06 * (H - top), 0.012 * H, 2, 4)}" fill="#2a5e3c" stroke="${INK}" stroke-width="3"/>`;
      return svg(W, H, b);
    })();
    const sky = svg(W, H, `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1633"/><stop offset=".6" stop-color="#2b2350"/><stop offset="1" stop-color="#3d2c5c"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#sk)"/>${stars(W, top, top + 0.5 * (H - top), 34)}
      <g transform="translate(${r1(0.83 * W)} ${r1(top + 0.11 * (H - top))})"><circle r="${r1(0.04 * Math.min(W, H))}" fill="#ffe680" stroke="${INK}" stroke-width="3"/><circle cx="${r1(0.016 * Math.min(W, H))}" cy="${r1(-0.008 * Math.min(W, H))}" r="${r1(0.034 * Math.min(W, H))}" fill="#221c40"/></g>`);
    return { sky, layers: [['bg-far', far], ['bg-clouds', cloudsTile], ['bg-near', nearB]] };
  }

  // ── 3. 스티커 10개(정답마다 하나) — 그림 모양: 별·풍선·연·새·무지개·나무·집·깃발·꽃·불꽃놀이 ──
  const STICKERS = [
    { name: 'star', at: [0.12, 0.17] },
    { name: 'balloon', at: [0.3, 0.3] },
    { name: 'kite', at: [0.69, 0.2] },
    { name: 'bird', at: [0.5, 0.1] },
    { name: 'rainbow', at: [0.47, 0.5] },
    { name: 'tree', at: [0.34, 0.8] },
    { name: 'house', at: [0.6, 0.79] },
    { name: 'flag', at: [0.82, 0.68] },
    { name: 'flower', at: [0.47, 0.93] },
    { name: 'fireworks', at: [0.87, 0.36] },
  ];
  function stickerShape(name, fillOn) {
    const f = (c) => (fillOn ? c : 'none');
    switch (name) {
      case 'star': return `<path d="M0 -30 L9 -10 L30 -9 L13 5 L19 27 L0 15 L-19 27 L-13 5 L-30 -9 L-9 -10 Z" fill="${f(YELLOW)}"/>`;
      case 'balloon': return `<path d="M0 -32 C20 -32 26 -12 18 4 C12 16 4 20 0 22 C-4 20 -12 16 -18 4 C-26 -12 -20 -32 0 -32 Z" fill="${f(RED)}"/><path d="M0 22 L-4 28 L4 28 Z" fill="${f(RED)}"/><path d="M0 28 C6 36 -6 40 2 48" fill="none"/>`;
      case 'kite': return `<path d="M0 -32 L22 -4 L0 30 L-22 -4 Z" fill="${f(SKYB)}"/><path d="M0 -32 L0 30 M-22 -4 L22 -4" fill="none"/><path d="M0 30 C8 38 -8 42 4 50" fill="none"/>`;
      case 'bird': return `<path d="M-28 -2 C-16 -16 -6 -14 0 -2 C6 -14 16 -16 28 -2 C16 -8 6 -4 0 6 C-6 -4 -16 -8 -28 -2 Z" fill="${f(PAPER)}"/>`;
      case 'rainbow': return `<path d="M-38 14 A38 38 0 0 1 38 14 L26 14 A26 26 0 0 0 -26 14 Z" fill="${f(RED)}"/><path d="M-26 14 A26 26 0 0 1 26 14 L15 14 A15 15 0 0 0 -15 14 Z" fill="${f(YELLOW)}"/><path d="M-15 14 A15 15 0 0 1 15 14 L5 14 A5 5 0 0 0 -5 14 Z" fill="${f(GREEN)}"/>`;
      case 'tree': return `<rect x="-5" y="10" width="10" height="16" fill="${f('#8a5a3a')}"/><circle cx="0" cy="-6" r="22" fill="${f(GREEN)}"/>`;
      case 'house': return `<rect x="-22" y="-6" width="44" height="32" fill="${f(PAPER)}"/><path d="M-28 -4 L0 -30 L28 -4 Z" fill="${f(RED)}"/><rect x="-8" y="6" width="16" height="20" fill="${f(YELLOW)}"/>`;
      case 'flag': return `<path d="M-14 30 L-14 -32" fill="none"/><path d="M-14 -32 L24 -22 L-14 -10 Z" fill="${f(COBALT)}"/>`;
      case 'flower': return `<path d="M0 6 L0 30" fill="none"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${r1(13 * Math.sin((a * Math.PI) / 180))}" cy="${r1(-8 - 13 * Math.cos((a * Math.PI) / 180))}" r="10" fill="${f('#ff8ab5')}"/>`).join('')}<circle cx="0" cy="-8" r="8" fill="${f(YELLOW)}"/>`;
      case 'fireworks': return [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a, i) => { const s = Math.sin((a * Math.PI) / 180), c = Math.cos((a * Math.PI) / 180); return `<path d="M${r1(10 * s)} ${r1(-10 * c)} L${r1(32 * s)} ${r1(-32 * c)}" fill="none" stroke-width="7"/>`; }).join('') + `<circle r="8" fill="${f(YELLOW)}"/>`;
      default: return '';
    }
  }
  function sticker(name, x, y, s, state, pop) {
    // state: 'empty'(점선 자리) | 'on'(붙은 스티커: 흰 칼선 + 색 + 검은 선)
    const tr = `translate(${r1(x)} ${r1(y)}) scale(${r1(s * 100) / 100})`;
    if (state === 'empty') {
      return `<g transform="${tr}" fill="none" stroke="rgba(255,253,247,.34)" stroke-width="${r1(2.6 / s)}" stroke-dasharray="${r1(6 / s)} ${r1(5 / s)}" stroke-linecap="round" stroke-linejoin="round">${stickerShape(name, false).replace(/fill="[^"]*"/g, 'fill="none"').replace(/stroke-width="7"/g, '')}</g>`;
    }
    const shape = stickerShape(name, true);
    const cut = shape.replace(/fill="(?!none)[^"]*"/g, `fill="${PAPER}"`).replace(/stroke-width="7"/g, '');
    return `<g class="${pop ? 'pop' : ''}" style="transform-box:fill-box;transform-origin:center"><g transform="${tr}" stroke-linejoin="round" stroke-linecap="round">
      <g stroke="${PAPER}" stroke-width="${r1(13 / s)}" fill="${PAPER}">${cut}</g>
      <g stroke="${INK}" stroke-width="${r1(3.2 / s)}">${shape}</g></g></g>`;
  }
  function stickerLayer(W, H, bandH, filled, popLast, mode) {
    const top = bandH, ph = H - top, s = (Math.min(W, H) / 820) * 1.15;
    let b = '';
    STICKERS.forEach((st, i) => {
      let x, y;
      if (mode === 'board') { // 3번 단독: 스티커 판(2줄 × 5칸)
        const col = i % 5, row = Math.floor(i / 5);
        x = W * (0.14 + 0.18 * col); y = top + ph * (row ? 0.62 : 0.3);
        b += `<rect x="${r1(x - 52 * s)}" y="${r1(y - 52 * s)}" width="${r1(104 * s)}" height="${r1(104 * s)}" rx="${r1(14 * s)}" fill="rgba(255,253,247,.05)" stroke="rgba(255,253,247,.16)" stroke-width="2"/>`;
      } else { x = W * st.at[0]; y = top + ph * st.at[1]; }
      const on = i < filled;
      b += sticker(st.name, x, y, s * (st.name === 'rainbow' && mode !== 'board' ? 1.25 : 1), on ? 'on' : 'empty', popLast && i === filled - 1);
    });
    return svg(W, H, b);
  }

  // ── 2. 주제별 배경 5장면 ──
  const GROUPS = { forest: ['animal', 'nature'], kitchen: ['food', 'home', 'clothes'], town: ['school', 'place', 'people', 'transport'], stage: ['music', 'sports', 'action', 'body'], sky: ['time', 'feeling'] };
  function topicScene(W, H, bandH, group) {
    const top = bandH, ph = H - top, s = Math.min(W, H) / 820;
    let b = '';
    if (group === 'forest') {
      b += `<rect width="${W}" height="${H}" fill="#12302b"/>${stars(W, top, top + 0.3 * ph, 14, 0.35)}`;
      b += `<path d="${wave(W, H, top + 0.62 * ph, 0.02 * H, 2, 1)}" fill="#1b4237" stroke="${INK}" stroke-width="3"/>`;
      [[0.04, 2.2], [0.14, 1.6], [0.86, 2], [0.96, 2.4], [0.3, 1.1], [0.7, 1.2], [0.5, 0.9]].forEach(([fx, k]) => { b += tree(fx * W, top + 0.66 * ph, k * s * 1.6, '#1f5446'); });
      b += `<path d="${wave(W, H, top + 0.86 * ph, 0.01 * H, 3, 0.3)}" fill="#24563f" stroke="${INK}" stroke-width="3"/>`;
      seed = 9; for (let i = 0; i < 16; i++) b += `<circle cx="${r1(rnd() * W)}" cy="${r1(top + (0.25 + 0.55 * rnd()) * ph)}" r="3" fill="${YELLOW}" opacity=".7"/>`;
    } else if (group === 'kitchen') {
      b += `<defs><pattern id="tile" width="${r1(48 * s)}" height="${r1(48 * s)}" patternUnits="userSpaceOnUse"><rect width="${r1(48 * s)}" height="${r1(48 * s)}" fill="#2f3a4a"/><path d="M0 0H${r1(48 * s)}V${r1(48 * s)}" fill="none" stroke="#25303e" stroke-width="3"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#tile)"/>`;
      const wx = 0.62 * W, wy = top + 0.12 * ph, ww = 0.26 * W, wh = 0.26 * ph;
      b += `<rect x="${r1(wx)}" y="${r1(wy)}" width="${r1(ww)}" height="${r1(wh)}" fill="#1a1633" stroke="${INK}" stroke-width="5"/><path d="M${r1(wx + ww / 2)} ${r1(wy)}V${r1(wy + wh)}M${r1(wx)} ${r1(wy + wh / 2)}H${r1(wx + ww)}" stroke="#4a3a2a" stroke-width="6"/>`;
      b += `<rect x="${r1(0.06 * W)}" y="${r1(top + 0.36 * ph)}" width="${r1(0.4 * W)}" height="10" fill="#6a4a2a" stroke="${INK}" stroke-width="3"/>`;
      [[0.1, '#7a3a33'], [0.2, '#2f4f7a'], [0.3, '#3f6a4a'], [0.4, '#6a4a2a']].forEach(([fx, c]) => { b += `<g transform="translate(${r1(fx * W)} ${r1(top + 0.36 * ph)}) scale(${r1(s * 100) / 100})" stroke="${INK}" stroke-width="3"><path d="M-16 0 V-30 H16 V0 Z" fill="${c}"/><path d="M16 -24 h8 v12 h-8" fill="none"/></g>`; });
      b += `<rect x="0" y="${r1(top + 0.8 * ph)}" width="${W}" height="${r1(0.2 * ph + 4)}" fill="#4a3426" stroke="${INK}" stroke-width="4"/>`;
    } else if (group === 'town') {
      b += `<rect width="${W}" height="${H}" fill="#1c1a36"/>${stars(W, top, top + 0.25 * ph, 16, 0.4)}`;
      seed = 3; let x = 0;
      while (x < W) { const w = (70 + rnd() * 80) * s, h = (0.25 + rnd() * 0.3) * ph, c = ['#2c2a50', '#33305c', '#283046'][Math.floor(rnd() * 3)]; b += `<rect x="${r1(x)}" y="${r1(top + 0.78 * ph - h)}" width="${r1(w)}" height="${r1(h)}" fill="${c}" stroke="${INK}" stroke-width="3"/>`; for (let wy = top + 0.78 * ph - h + 16 * s; wy < top + 0.78 * ph - 24 * s; wy += 30 * s) for (let wx = x + 12 * s; wx < x + w - 20 * s; wx += 26 * s) if (rnd() < 0.35) b += `<rect x="${r1(wx)}" y="${r1(wy)}" width="${r1(10 * s)}" height="${r1(12 * s)}" fill="${YELLOW}" opacity=".75"/>`; x += w; }
      b += `<rect x="0" y="${r1(top + 0.78 * ph)}" width="${W}" height="${r1(0.22 * ph + 4)}" fill="#2a2a2e" stroke="${INK}" stroke-width="4"/><path d="M0 ${r1(top + 0.89 * ph)}H${W}" stroke="${PAPER}" stroke-opacity=".3" stroke-width="5" stroke-dasharray="40 30"/>`;
      b += `<g transform="translate(${r1(0.66 * W)} ${r1(top + 0.86 * ph)}) scale(${r1(s * 140) / 100})" stroke="${INK}" stroke-width="3"><rect x="-60" y="-34" width="120" height="40" rx="8" fill="#b8862a"/><rect x="-50" y="-28" width="22" height="14" fill="#1c1a36"/><rect x="-22" y="-28" width="22" height="14" fill="#1c1a36"/><rect x="6" y="-28" width="22" height="14" fill="#1c1a36"/><circle cx="-34" cy="8" r="9" fill="${INK}"/><circle cx="34" cy="8" r="9" fill="${INK}"/></g>`;
    } else if (group === 'stage') {
      b += `<rect width="${W}" height="${H}" fill="#221626"/>`;
      b += `<path d="M${r1(0.3 * W)} ${top} L${r1(0.2 * W)} ${r1(top + 0.8 * ph)} L${r1(0.5 * W)} ${r1(top + 0.8 * ph)} Z" fill="${PAPER}" opacity=".06"/><path d="M${r1(0.7 * W)} ${top} L${r1(0.5 * W)} ${r1(top + 0.8 * ph)} L${r1(0.8 * W)} ${r1(top + 0.8 * ph)} Z" fill="${PAPER}" opacity=".06"/>`;
      for (const side of [0, 1]) { let d = ''; const x0 = side ? W : 0, dir = side ? -1 : 1; for (let i = 0; i < 4; i++) d += `<path d="M${r1(x0 + dir * i * 0.035 * W)} ${top} q${r1(dir * 0.02 * W)} ${r1(0.4 * ph)} 0 ${r1(0.8 * ph)} h${r1(dir * 0.035 * W)} q${r1(-dir * 0.02 * W)} ${r1(-0.4 * ph)} 0 ${r1(-0.8 * ph)} z" fill="${i % 2 ? '#5a1a26' : '#6a2030'}" stroke="${INK}" stroke-width="3"/>`; b += d; }
      b += `<rect x="0" y="${r1(top + 0.8 * ph)}" width="${W}" height="${r1(0.2 * ph + 4)}" fill="#4a3020" stroke="${INK}" stroke-width="4"/>`;
      for (let i = 1; i < 8; i++) b += `<path d="M${r1((i * W) / 8)} ${r1(top + 0.8 * ph)}V${H}" stroke="#3a2418" stroke-width="3"/>`;
      [[0.42, '♪'], [0.58, '♫']].forEach(([fx, t]) => { b += `<text x="${r1(fx * W)}" y="${r1(top + 0.3 * ph)}" font-size="${r1(70 * s)}" font-weight="900" fill="#3a2a46" stroke="${INK}" stroke-width="2" text-anchor="middle">${t}</text>`; });
    } else {
      b += `<defs><linearGradient id="sk2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141a3a"/><stop offset="1" stop-color="#2b2a5a"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sk2)"/>${stars(W, top, H, 50, 0.5)}`;
      b += cloud(0.2 * W, top + 0.3 * ph, 0.8 * s) + cloud(0.7 * W, top + 0.55 * ph, 0.7 * s);
      const cx = 0.84 * W, cy = top + 0.7 * ph;
      b += `<g transform="translate(${r1(cx)} ${r1(cy)}) scale(${r1(s * 100) / 100})" stroke="${INK}" stroke-width="3"><rect x="-34" y="-60" width="68" height="${r1(0.4 * ph / s + 60)}" fill="#3a3466"/><path d="M-42 -58 L0 -110 L42 -58 Z" fill="#2a2450"/><circle cy="-24" r="24" fill="#e8dcc0"/><path d="M0 -24 V-40 M0 -24 L12 -18" stroke-width="4" stroke-linecap="round"/></g>`;
    }
    return svg(W, H, b);
  }

  // ── 4. 공책 낙서(종이 + 연필 선, 정지) ──
  function notebook(W, H, bandH) {
    const s = Math.min(W, H) / 820;
    let b = `<rect width="${W}" height="${H}" fill="#f3ead8"/>`;
    for (let y = bandH + 30; y < H; y += 38) b += `<path d="M0 ${y}H${W}" stroke="${COBALT}" stroke-opacity=".18" stroke-width="2"/>`;
    b += `<path d="M${r1(0.07 * W)} 0V${H}" stroke="${RED}" stroke-opacity=".4" stroke-width="3"/>`;
    const g = 'stroke="#6b6658" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"';
    const at = (fx, fy, k, d) => `<g transform="translate(${r1(fx * W)} ${r1(bandH + fy * (H - bandH))}) scale(${r1(k * s * 100) / 100}) rotate(${r1((fx - 0.5) * 20)})" ${g}>${d}</g>`;
    b += at(0.16, 0.2, 1.2, '<path d="M-20 24 L0 -26 L20 24 M-12 6 H12"/>');
    b += at(0.82, 0.16, 1.1, '<path d="M-14 -26 V24 M-14 4 a14 14 0 1 1 0 4"/>');
    b += at(0.6, 0.5, 1.2, '<path d="M18 -18 a24 24 0 1 0 0 36"/>');
    b += at(0.3, 0.58, 1, '<path d="M0 -30 L9 -10 L30 -9 L13 5 L19 27 L0 15 L-19 27 L-13 5 L-30 -9 L-9 -10 Z"/>');
    b += at(0.88, 0.62, 1, '<path d="M-34 0 H30 M14 -14 L30 0 L14 14"/>');
    b += at(0.45, 0.85, 1, '<circle r="26"/><circle cx="-9" cy="-6" r="2.5"/><circle cx="9" cy="-6" r="2.5"/><path d="M-12 8 q12 12 24 0"/>');
    b += at(0.72, 0.86, 1, '<path d="M0 0 a6 6 0 0 1 12 0 a12 12 0 0 1 -24 0 a18 18 0 0 1 36 0 a24 24 0 0 1 -48 0"/>');
    b += at(0.38, 0.24, 1, '<path d="M-28 10 a14 14 0 0 1 10 -22 a18 18 0 0 1 32 2 a12 12 0 0 1 6 22 Z"/>');
    return svg(W, H, b);
  }

  // ── 5. 반응하는 배경(지금 밤색 바탕 + 콤보 때 햇살·밝아짐, 오답 때 잠깐 흐려짐) ──
  function reactive(W, H, bandH, react) {
    let b = `<rect width="${W}" height="${H}" fill="#2b2540"/>`;
    b += `<defs><pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="1.6" fill="${PAPER}" opacity=".07"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#dots)"/>`;
    if (react === 'combo') {
      const cx = W / 2, cy = bandH + (H - bandH) * 0.55, R = Math.hypot(W, H);
      for (let i = 0; i < 16; i++) { const a0 = (i / 16) * 2 * Math.PI, a1 = a0 + Math.PI / 16; b += `<path d="M${r1(cx)} ${r1(cy)} L${r1(cx + R * Math.cos(a0))} ${r1(cy + R * Math.sin(a0))} L${r1(cx + R * Math.cos(a1))} ${r1(cy + R * Math.sin(a1))} Z" fill="${YELLOW}" opacity=".13"/>`; }
      b += `<rect width="${W}" height="${H}" fill="#3a3060" opacity=".35"/>`;
    }
    if (react === 'wrong') b += `<rect width="${W}" height="${H}" fill="#141414" opacity=".35"/>`;
    return svg(W, H, b);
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

  // 결과 화면용 축소판(추천 조합의 완성 그림) — 흐르는 층은 0 위치에 멈춘 모습
  function thumb(k, bandH, filled) {
    const W = innerWidth, H = innerHeight, L = landscapeLayers(W, H, bandH);
    const inner = [L.sky.replace('id="sk"', 'id="skT"').replace('url(#sk)', 'url(#skT)'), ...L.layers.map((x) => x[1]), stickerLayer(W, H, bandH, filled, false, 'scene')].map((h) => `<div style="position:absolute;inset:0">${h}</div>`).join('');
    return `<div style="position:relative;width:${r1(W * k)}px;height:${r1((H - bandH) * k)}px;overflow:hidden;border:3px solid ${INK};border-radius:10px;box-shadow:inset 0 0 0 2px #fff"><div style="position:absolute;left:0;top:${r1(-bandH * k)}px;width:${W}px;height:${H}px;transform:scale(${k});transform-origin:0 0">${inner}</div></div>`;
  }

  window.__bg = {
    GROUPS, STICKERS, thumb,
    groupOf(topic) { for (const [g, ts] of Object.entries(GROUPS)) if (ts.includes(topic)) return g; return 'sky'; },
    render(kind, o = {}) {
      const W = innerWidth, H = innerHeight, bandH = o.bandH || 0;
      const el = host();
      el.className = `bg-${kind}`;
      el.innerHTML = '';
      if (kind === 'none') { el.remove(); return; }
      const layer = (cls, html, anim) => `<div class="bg-layer ${cls}${anim ? ' bg-anim' : ''}">${html}${anim ? html : ''}</div>`;
      if (kind === 'landscape' || kind === 'combo') {
        const L = landscapeLayers(W, H, bandH);
        el.innerHTML = layer('bg-sky', L.sky) + L.layers.map(([c, h]) => layer(c, h, c === 'bg-clouds')).join('') + '<div class="bg-layer bg-dots"></div>';
        if (kind === 'combo') el.innerHTML += layer('bg-stickers', stickerLayer(W, H, bandH, o.filled || 0, o.popLast, 'scene'));
      } else if (kind === 'stickers') {
        el.innerHTML = layer('bg-sky', reactive(W, H, bandH, 'calm')) + layer('bg-stickers', stickerLayer(W, H, bandH, o.filled || 0, o.popLast, 'board'));
      } else if (kind === 'topic') {
        el.innerHTML = layer('bg-sky', topicScene(W, H, bandH, o.group || 'forest')) + '<div class="bg-layer bg-dots"></div>';
      } else if (kind === 'notebook') {
        el.innerHTML = layer('bg-sky', notebook(W, H, bandH));
      } else if (kind === 'reactive') {
        el.innerHTML = layer('bg-sky', reactive(W, H, bandH, o.react || 'calm'));
      }
    },
  };
})();
