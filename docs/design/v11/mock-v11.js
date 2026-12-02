/*
 * 시안 전용(Plan 2026-12-02) — v11 캔버스 그림(카드·큰 만화 손·작은 카메라 창·고르기 줄)을 DOM/SVG로 흉내 낸다.
 * 위치·크기는 지금 게임의 window.__eg.state() 카드 사각형을 그대로 쓴다. 그리는 규칙은 spec 19절과 같다.
 * Build는 이 규칙을 src/render/canvasRenderer.ts(Canvas 2D)와 src/ui/*로 옮긴다 — 이 파일은 앱에 넣지 않는다.
 */
(() => {
  const INK = '#141414', PAPER2 = '#fffdf7', YELLOW = '#ffd400', RED = '#ff4a1c', GREEN = '#2fd27a', COBALT = '#2b4bff';
  const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif";
  const cv = document.createElement('canvas').getContext('2d');
  function fontPx(word, w, h) {
    let px = Math.floor(0.48 * h);
    for (; px > 18; px--) { cv.font = `900 ${px}px ${FONT}`; if (cv.measureText(word).width <= w - 24) break; }
    return px;
  }
  function layer() {
    let el = document.getElementById('mock-layer');
    if (!el) {
      el = document.createElement('div');
      el.id = 'mock-layer';
      el.style.cssText = 'position:fixed;inset:0;z-index:2;pointer-events:none';
      document.getElementById('stage').after(el);
      const cur = document.createElement('div');
      cur.id = 'mock-cursor-layer';
      cur.style.cssText = 'position:fixed;inset:0;z-index:5;pointer-events:none';
      document.body.append(cur);
    }
    return el;
  }
  const badge = (sym, bg) =>
    `<div style="position:absolute;right:-14px;top:-16px;width:34px;height:34px;border-radius:50%;background:${bg};border:3px solid ${INK};display:grid;place-items:center;font:900 20px ${FONT};color:${INK}">${sym}</div>`;

  // 떨어지는 카드(v6 + 사용자 결정 "그림자 없이"): 종이 + 4px 검은 테두리, 겨냥 = 노란 7px 고리 + 검은 3px 선
  function renderCards(cards) {
    const el = layer();
    el.innerHTML = '';
    for (const c of cards) {
      if (c.status === 'gone') continue;
      const r = c.rect;
      let bg = PAPER2, extra = '', alpha = 1, inner = '', tilt = 0;
      const px = fontPx(c.word, r.w, r.h);
      if (c.status === 'fading') alpha = 0.35;
      if (c.aimed && c.status === 'falling') extra = `box-shadow:0 0 0 7px ${YELLOW},0 0 0 10px ${INK};`;
      if (c.status === 'wrong') { bg = RED; inner = badge('✕', PAPER2); tilt = -3; }
      if (c.status === 'caught') { bg = GREEN; inner = badge('✓', YELLOW); }
      const text = c.status === 'caught'
        ? `<div style="font:900 ${Math.round(px * 0.85)}px ${FONT};line-height:1">${c.word}</div><div style="font:800 ${Math.max(16, Math.round(px * 0.6))}px ${FONT};line-height:1.1;margin-top:4px">${c.ko || ''}</div>`
        : `<div style="font:900 ${px}px ${FONT};line-height:1;letter-spacing:-0.01em">${c.word}</div>`;
      const gloss = c.status === 'caught' ? `<div style="position:absolute;left:8px;right:8px;top:5px;height:22%;border-radius:6px;background:rgba(255,255,255,.45)"></div>` : '';
      el.insertAdjacentHTML('beforeend',
        `<div style="position:absolute;left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;opacity:${alpha};transform:rotate(${tilt}deg);
          box-sizing:border-box;border:4px solid ${INK};border-radius:10px;background:${bg};color:${INK};${extra}
          display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">${gloss}<div style="position:relative">${text}</div>${inner}</div>`);
    }
  }

  // ── 손 21점(정규화 손 좌표: 손목 = 원점, 단위 = |0−9|, y는 위가 −) — 오른손을 거울로 본 모습 ──
  const OPEN = [
    [0, 0], [-0.36, -0.14], [-0.62, -0.36], [-0.8, -0.6], [-0.95, -0.82],
    [-0.33, -0.86], [-0.39, -1.26], [-0.42, -1.52], [-0.44, -1.74],
    [0, -1], [0, -1.43], [0, -1.71], [0, -1.96],
    [0.28, -0.93], [0.33, -1.31], [0.36, -1.56], [0.38, -1.78],
    [0.52, -0.8], [0.62, -1.08], [0.68, -1.27], [0.73, -1.45],
  ];
  const FIST = [
    [0, 0], [-0.36, -0.14], [-0.56, -0.4], [-0.5, -0.64], [-0.28, -0.76],
    [-0.33, -0.86], [-0.37, -1.12], [-0.31, -0.93], [-0.27, -0.76],
    [0, -1], [0, -1.24], [0.02, -1.02], [0.03, -0.82],
    [0.28, -0.93], [0.31, -1.14], [0.31, -0.94], [0.29, -0.77],
    [0.52, -0.8], [0.58, -0.99], [0.56, -0.84], [0.52, -0.71],
  ];
  const FINGERS = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
  const FINGER_W = [0.36, 0.34, 0.35, 0.33, 0.28];
  const PALM = [0, 1, 2, 5, 9, 13, 17];

  /**
   * 큰 만화 손(장갑) — spec 19.3: 21점을 이어 굵은 둥근 선(손가락) + 손바닥 면, 검은 외곽선(두 번 그리기), 손목 소매.
   * pos = 손바닥 중심(판정 점), unit = |0−9| 화면 px(최소 0.075·min(W,H)), rot = 손 기울기(도).
   */
  function gloveSvg({ x, y, unit, closed, C = 0, color = YELLOW, rot = 0, offscreen = false }) {
    const L = closed ? FIST : OPEN;
    const pc = [0, 5, 9, 13, 17].reduce((a, i) => [a[0] + L[i][0] / 5, a[1] + L[i][1] / 5], [0, 0]);
    const P = (i) => [(L[i][0] - pc[0]) * unit, (L[i][1] - pc[1]) * unit];
    const pts = (arr) => arr.map((i) => P(i).map((v) => v.toFixed(1)).join(',')).join(' ');
    const out = closed ? 9 : 7; // 쥔 손 = 외곽선 더 굵게(판정 결과 CLOSED를 그대로 보여 줌)
    let ink = `<polygon points="${pts(PALM)}" fill="${INK}" stroke="${INK}" stroke-width="${out * 2}" stroke-linejoin="round"/>`;
    let col = `<polygon points="${pts(PALM)}" fill="${color}" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`;
    FINGERS.forEach((f, k) => {
      const w = FINGER_W[k] * unit;
      const line = (c, sw) => `<polyline points="${pts(f)}" fill="none" stroke="${c}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`;
      ink += line(INK, w + out * 2);
      col += line(color, w);
    });
    // 마디 선(쥔 손만): 검지~새끼 첫 마디에 짧은 선
    let knuck = '';
    if (closed) for (const i of [6, 10, 14, 18]) { const p = P(i); knuck += `<path d="M${(p[0] - 0.1 * unit).toFixed(1)} ${(p[1] + 0.02 * unit).toFixed(1)}h${(0.2 * unit).toFixed(1)}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`; }
    // 손목 소매(종이)
    const w0 = P(0);
    const cuff = `<rect x="${(w0[0] - 0.5 * unit).toFixed(1)}" y="${(w0[1] - 0.06 * unit).toFixed(1)}" width="${unit.toFixed(1)}" height="${(0.34 * unit).toFixed(1)}" rx="${(0.12 * unit).toFixed(1)}" fill="${PAPER2}" stroke="${INK}" stroke-width="4"/>`;
    // 판정 점(손바닥 중심) 고리: 검은 + 종이 두 겹, 쥠 정도 C만큼 손 색 호 — 반지름 22
    const R = 22, a = Math.PI * 2 * Math.min(1, C);
    const ex = R * Math.sin(a), ey = -R * Math.cos(a);
    const arc = C > 0.01 ? (C >= 0.999 ? `<circle r="${R}" fill="none" stroke="${color}" stroke-width="6"/>` : `<path d="M0 ${-R} A${R} ${R} 0 ${a > Math.PI ? 1 : 0} 1 ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round"/>`) : '';
    const ring = `<circle r="${R}" fill="none" stroke="${INK}" stroke-width="11"/><circle r="${R}" fill="none" stroke="${PAPER2}" stroke-width="5"/>${arc}`;
    const S = unit * 5;
    return `<svg style="position:absolute;left:${x - S / 2}px;top:${y - S / 2}px;opacity:${offscreen ? 0.35 : 1};overflow:visible" width="${S}" height="${S}" viewBox="${-S / 2} ${-S / 2} ${S} ${S}">
      <g transform="rotate(${rot})">${ink}${col}${knuck}${cuff}</g>${ring}</svg>`;
  }

  // v6 커서(크게 모드 = 지금 그대로): 고리 + 작은 손 아이콘
  function cursorSvg(cur) {
    const R = 32, C = cur.C || 0, fill = cur.color || YELLOW;
    const a = Math.PI * 2 * Math.min(1, C);
    const ex = R * Math.sin(a), ey = -R * Math.cos(a);
    const arc = C > 0.01 ? `<path d="M0 ${-R} A${R} ${R} 0 ${a > Math.PI ? 1 : 0} 1 ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${fill}" stroke-width="7" stroke-linecap="round"/>` : '';
    const hand = cur.closed
      ? `<rect x="-13" y="-11" width="26" height="22" rx="7" fill="${fill}" stroke="${INK}" stroke-width="2.5"/><path d="M-5 -11v8M1 -11v8M7 -11v8" stroke="${INK}" stroke-width="2"/>`
      : `<path d="M-11 4 v-12 a3 3 0 0 1 6 0 v6 v-11 a3 3 0 0 1 6 0 v11 v-9 a3 3 0 0 1 6 0 v10 v-6 a3 3 0 0 1 6 0 v10 a12 12 0 0 1 -12 12 h-2 a10 10 0 0 1 -9 -6 l-5 -8 a3 3 0 0 1 5 -3 z" fill="${fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" transform="translate(-1 -2)"/>`;
    return `<svg style="position:absolute;left:${cur.x - 50}px;top:${cur.y - 50}px" width="100" height="100" viewBox="-50 -50 100 100">
      <circle r="${R}" fill="none" stroke="${INK}" stroke-width="13"/><circle r="${R}" fill="none" stroke="${PAPER2}" stroke-width="7"/>
      ${arc}<g transform="scale(1.25)">${hand}</g></svg>`;
  }

  function renderHands(list) {
    layer();
    const el = document.getElementById('mock-cursor-layer');
    el.innerHTML = list.map((h) => (h.kind === 'cursor' ? cursorSvg(h) : gloveSvg(h))).join('');
    // 작은 창 속 "인식된 손" 점(손 색 + 검은 테두리) — 작은 창 = 화면 전체의 축소판이라 비례로 옮김
    const mini = document.querySelector('.cam-mini');
    if (mini) {
      mini.querySelectorAll('.mini-dot').forEach((d) => d.remove());
      const k = mini.clientWidth / innerWidth;
      for (const h of list) {
        if (h.kind === 'cursor') continue;
        mini.insertAdjacentHTML('beforeend', `<div class="mini-dot" style="position:absolute;z-index:3;left:${h.x * k - 7}px;top:${h.y * k - 7}px;width:14px;height:14px;border-radius:50%;background:${h.color || YELLOW};border:3px solid ${INK};box-sizing:border-box"></div>`);
      }
    }
  }

  function renderBurst(x, y, n = 26, seed = 3) {
    const el = layer();
    const cols = [YELLOW, RED, COBALT, GREEN, PAPER2];
    let s = seed;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) {
      const ang = rnd() * Math.PI * 2, d = 40 + rnd() * 110, sz = 7 + rnd() * 8;
      el.insertAdjacentHTML('beforeend', `<div style="position:absolute;left:${x + Math.cos(ang) * d}px;top:${y + Math.sin(ang) * d - 20}px;width:${sz}px;height:${sz}px;background:${cols[i % cols.length]};border:2px solid ${INK};transform:rotate(${rnd() * 90}deg)"></div>`);
    }
  }

  const CAM_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/></svg>';

  window.__mock = {
    hideCanvas() {
      document.getElementById('stage').style.opacity = '0';
      document.getElementById('cursor-layer').style.opacity = '0';
    },
    renderCards, renderHands, renderBurst,
    clear() { const a = document.getElementById('mock-layer'); if (a) a.innerHTML = ''; const b = document.getElementById('mock-cursor-layer'); if (b) b.innerHTML = ''; },
    /** 카메라 화면: 'now'(지금 덮개), 'large'(크게 = 지금 방식), 'small'(작은 창), 'hidden'(숨기기) */
    camera(view, dimCss) {
      const app = document.getElementById('app');
      app.dataset.mode = 'camera';
      document.getElementById('camera-video').style.display = 'none'; // 시안: 진짜 영상 대신 그린 장면
      document.getElementById('mock-cam')?.remove();
      document.querySelector('.cam-mini')?.remove();
      document.getElementById('camera-dim').style.background = '';
      document.documentElement.style.setProperty('--vw-vh', String(innerWidth / innerHeight));
      if (view === 'now' || view === 'large') {
        app.dataset.camview = 'large';
        const d = document.createElement('div');
        d.id = 'mock-cam';
        app.prepend(d);
        document.getElementById('camera-dim').style.background = dimCss;
      } else {
        app.dataset.camview = view;
        if (view === 'small') {
          const m = document.createElement('div');
          m.className = 'cam-mini';
          m.setAttribute('aria-hidden', 'true');
          m.innerHTML = `<div class="mini-scene"></div><span class="cam-mini-tag">${CAM_SVG}</span>`;
          app.prepend(m);
        }
      }
    },
    /** 시작 화면에 새 줄 "카메라 화면 [작게] [크게] [숨기기]"(spec 19.3-5) — 소리 줄 다음 */
    addCamviewRow(sel = 'small') {
      const opts = document.querySelector('.screen-start .options');
      if (!opts || opts.querySelector('.camview-row')) return;
      const row = document.createElement('div');
      row.className = 'opt-row camview-row';
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', '카메라 화면');
      row.innerHTML = `<span class="opt-label"><span class="icon">${CAM_SVG}</span>카메라 화면</span>` +
        [['small', '작게'], ['large', '크게'], ['hidden', '숨기기']].map(([v, t]) =>
          `<button type="button" class="seg" data-camview="${v}" aria-pressed="${v === sel}">${t}</button>`).join('');
      opts.append(row);
      row.addEventListener('click', (e) => {
        const b = e.target.closest('[data-camview]');
        if (!b) return;
        for (const x of row.querySelectorAll('[data-camview]')) x.setAttribute('aria-pressed', String(x === b));
      });
    },
    addAgainCard() {
      const row = document.querySelector('.result-summary .row');
      if (row && !document.getElementById('again-card')) row.insertAdjacentHTML('beforebegin', '<button type="button" class="grab-card small" id="again-card" lang="en">AGAIN</button>');
    },
    accentTitle() {
      const t = document.querySelector('.screen-start .title');
      if (t && t.textContent === 'Catch the Word!' && !t.querySelector('.accent')) t.innerHTML = 'Catch the <span class="accent">Word!</span>';
    },
  };
})();
