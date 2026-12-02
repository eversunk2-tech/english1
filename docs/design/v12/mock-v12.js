/*
 * v12 시안 전용(Plan 2026-12-02) — 장갑 손 크기·층 비교. spec 21절이 기준. 앱에 넣지 않는다.
 * window.__v12.hands(list, { layer: 'top'|'under', ringR, ringOnTop })
 *   list 항목: { x, y, unit, closed, C, rot, color, offscreen, outline: 'v11'|'scaled' }
 *   layer 'under' = 카드 아래(카드 DOM 층 z 2보다 먼저, 작은 창 z 1보다 위), 고리는 맨 위(z 5)
 */
(() => {
  const INK = '#141414', PAPER2 = '#fffdf7';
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
  const FW = [0.36, 0.34, 0.35, 0.33, 0.28];
  const PALM = [0, 1, 2, 5, 9, 13, 17];

  /** 장갑(고리 없이). outline 'v11' = 지금(편 14·쥔 18px 고정), 'scaled' = 새(편 0.16u·쥔 0.22u, 최소 4px) */
  function glove({ x, y, unit, closed, rot = 0, color = '#ffd400', offscreen = false, outline = 'scaled' }) {
    const L = closed ? FIST : OPEN;
    const pc = [0, 5, 9, 13, 17].reduce((a, i) => [a[0] + L[i][0] / 5, a[1] + L[i][1] / 5], [0, 0]);
    const P = (i) => [(L[i][0] - pc[0]) * unit, (L[i][1] - pc[1]) * unit];
    const pts = (arr) => arr.map((i) => P(i).map((v) => v.toFixed(1)).join(',')).join(' ');
    const out = outline === 'v11' ? (closed ? 18 : 14) : Math.max(4, (closed ? 0.22 : 0.16) * unit);
    let ink = `<polygon points="${pts(PALM)}" fill="${INK}" stroke="${INK}" stroke-width="${out.toFixed(1)}" stroke-linejoin="round"/>`;
    let col = `<polygon points="${pts(PALM)}" fill="${color}" stroke="${color}" stroke-width="1.5" stroke-linejoin="round"/>`;
    FINGERS.forEach((f, k) => {
      const w = FW[k] * unit;
      const line = (c, sw) => `<polyline points="${pts(f)}" fill="none" stroke="${c}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`;
      ink += line(INK, w + out);
      col += line(color, w);
    });
    let knuck = '';
    const kw = outline === 'v11' ? 3 : Math.max(1.5, 0.05 * unit);
    if (closed) for (const i of [6, 10, 14, 18]) { const p = P(i); knuck += `<path d="M${(p[0] - 0.1 * unit).toFixed(1)} ${(p[1] + 0.02 * unit).toFixed(1)}h${(0.2 * unit).toFixed(1)}" stroke="${INK}" stroke-width="${kw.toFixed(1)}" stroke-linecap="round"/>`; }
    const w0 = P(0);
    const cw = outline === 'v11' ? 4 : Math.max(2, 0.07 * unit);
    const cuff = `<rect x="${(w0[0] - 0.5 * unit).toFixed(1)}" y="${(w0[1] - 0.06 * unit).toFixed(1)}" width="${unit.toFixed(1)}" height="${(0.34 * unit).toFixed(1)}" rx="${(0.12 * unit).toFixed(1)}" fill="${PAPER2}" stroke="${INK}" stroke-width="${cw.toFixed(1)}"/>`;
    const S = unit * 5;
    return `<svg style="position:absolute;left:${x - S / 2}px;top:${y - S / 2}px;opacity:${offscreen ? 0.35 : 1};overflow:visible" width="${S}" height="${S}" viewBox="${-S / 2} ${-S / 2} ${S} ${S}"><g transform="rotate(${rot})">${ink}${col}${knuck}${cuff}</g></svg>`;
  }
  /** 판정 점 고리: R, 두께는 R에 비례(지금 R 22 = 검정 11·종이 5·호 6) */
  function ring({ x, y, R = 22, C = 0, closed = false, color = '#ffd400', offscreen = false }) {
    const k = R / 22, c = closed ? 1 : C, a = Math.PI * 2 * Math.min(1, c);
    const ex = R * Math.sin(a), ey = -R * Math.cos(a);
    const arc = c > 0.01 ? (c >= 0.999 ? `<circle r="${R}" fill="none" stroke="${color}" stroke-width="${(6 * k).toFixed(1)}"/>` : `<path d="M0 ${-R} A${R} ${R} 0 ${a > Math.PI ? 1 : 0} 1 ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${color}" stroke-width="${(6 * k).toFixed(1)}" stroke-linecap="round"/>`) : '';
    const S = R * 3;
    return `<svg style="position:absolute;left:${x - S / 2}px;top:${y - S / 2}px;opacity:${offscreen ? 0.35 : 1};overflow:visible" width="${S}" height="${S}" viewBox="${-S / 2} ${-S / 2} ${S} ${S}"><circle r="${R}" fill="none" stroke="${INK}" stroke-width="${(11 * k).toFixed(1)}"/><circle r="${R}" fill="none" stroke="${PAPER2}" stroke-width="${(5 * k).toFixed(1)}"/>${arc}</svg>`;
  }
  function layers() {
    let under = document.getElementById('v12-under');
    if (!under) {
      under = document.createElement('div');
      under.id = 'v12-under';
      under.style.cssText = 'position:fixed;inset:0;z-index:2;pointer-events:none';
      const ml = document.getElementById('mock-layer'); // 카드(DOM, z 2) — 같은 z에서 DOM 순서가 앞이면 아래
      ml.before(under);
    }
    let top = document.getElementById('v12-top');
    if (!top) {
      top = document.createElement('div');
      top.id = 'v12-top';
      top.style.cssText = 'position:fixed;inset:0;z-index:6;pointer-events:none';
      document.body.append(top);
    }
    return { under, top };
  }
  window.__v12 = {
    glove, ring,
    hands(list, o = {}) {
      const { under, top } = layers();
      under.innerHTML = '';
      top.innerHTML = '';
      const gl = list.map((h) => glove(h)).join('');
      const rg = list.map((h) => ring({ ...h, R: o.ringR || 22 })).join('');
      if (o.layer === 'under') { under.innerHTML = gl; top.innerHTML = rg; } else { top.innerHTML = gl + rg; }
      // 작은 창 속 점(지금과 같음)
      const mini = document.querySelector('.cam-mini');
      if (mini) {
        mini.querySelectorAll('.mini-dot').forEach((d) => d.remove());
        const k = mini.clientWidth / innerWidth;
        for (const h of list) mini.insertAdjacentHTML('beforeend', `<div class="mini-dot" style="position:absolute;z-index:3;left:${h.x * k - 7}px;top:${h.y * k - 7}px;width:14px;height:14px;border-radius:50%;background:${h.color || '#ffd400'};border:3px solid ${INK};box-sizing:border-box"></div>`);
      }
    },
    clear() { for (const id of ['v12-under', 'v12-top']) { const e = document.getElementById(id); if (e) e.innerHTML = ''; } document.querySelectorAll('.v12-ghost').forEach((e) => e.remove()); },
    /**
     * 카드 너머 비침(spec 21.3-1): 떨어지는 카드(시안 DOM 카드) 안쪽에만, 몸통 위·글자 아래에 장갑을 불투명도 a로 한 번 더.
     * 정답(초록)·오답(빨강)·흐려지는 카드에는 그리지 않는다. 카드 = #mock-layer의 자식(글자는 position:relative 자식이라 위에 옴).
     */
    ghost(list, a = 0.3) {
      document.querySelectorAll('.v12-ghost').forEach((e) => e.remove());
      const cards = [...document.querySelectorAll('#mock-layer > div')];
      for (const el of cards) {
        const bg = getComputedStyle(el).backgroundColor;
        if (bg !== 'rgb(255, 253, 247)' || Number(el.style.opacity || 1) < 1) continue; // 떨어지는 카드만
        const r = el.getBoundingClientRect();
        const bw = 4; // 카드 테두리
        const hits = list.filter((h) => { const e = 1.6 * h.unit; return h.x + e > r.left && h.x - e < r.right && h.y + 1.4 * h.unit > r.top && h.y - 1.9 * h.unit < r.bottom; });
        if (!hits.length) continue;
        const g = document.createElement('div');
        g.className = 'v12-ghost';
        g.style.cssText = `position:absolute;inset:0;overflow:hidden;border-radius:6px;opacity:${a};pointer-events:none`;
        g.innerHTML = `<div style="position:absolute;left:${-(r.left + bw)}px;top:${-(r.top + bw)}px;width:${innerWidth}px;height:${innerHeight}px">${hits.map((h) => glove(h)).join('')}</div>`;
        el.prepend(g); // 몸통(배경) 위, 글자(뒤 자식) 아래
      }
    },
    /** DOM 큰 카드(START·AGAIN)는 캔버스가 아래에 있어 글자 밑에 넣을 수 없다 → 맨 위 층에 카드 사각형으로 잘라 불투명도 a(21.3-1) */
    ghostDom(sel, list, a = 0.3) {
      const el = document.querySelector(sel);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const { top } = layers();
      top.insertAdjacentHTML('afterbegin', `<div class="v12-ghost" style="position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;overflow:hidden;border-radius:14px;opacity:${a}"><div style="position:absolute;left:${-r.left}px;top:${-r.top}px;width:${innerWidth}px;height:${innerHeight}px">${list.map((h) => glove(h)).join('')}</div></div>`);
    },
  };
})();
