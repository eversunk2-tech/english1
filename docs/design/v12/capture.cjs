/*
 * v12 시안 찍기(Plan, 2026-12-02) — 장갑 손 크기·층: 지금 vs A+B(작게 + 카드 뒤) vs A만 vs B만, 옛 커서와 비교.
 * 지금 빌드(HEAD 3fc4e22 — v11·v11c 들어 있음)를 열고, 카드·손은 시안 DOM(mock-v11.js 카드 + mock-v12.js 손)으로 그린다.
 * 쓰는 법(프로젝트 루트에서, 빌드를 따로 띄운 뒤):
 *   npx vite build --outDir <scratch>/plan-v12/dist && node scripts/serve-dist.mjs --dir <scratch>/plan-v12/dist --prefix /english1/ --port 4195
 *   V12_BASE=http://127.0.0.1:4195/english1/ node docs/design/v12/capture.cjs
 */
const path = require('node:path');
const fs = require('node:fs');
const ROOT = path.resolve(__dirname, '../../..');
const { chromium } = require(path.join(ROOT, 'node_modules/@playwright/test'));
const OUT = path.join(__dirname, 'shots');
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.V12_BASE || 'http://127.0.0.1:4195/english1/';
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const MOCK = read('docs/design/v11/mock-v11.js');
const V12 = read('docs/design/v12/mock-v12.js');
const CAM = read('docs/design/v11/mock-camera-mini.css') + read('docs/design/v6/mock-camera.css');
// 시안의 작은 창(.cam-mini)은 v11 시안 CSS 규칙만 가져온다(앱은 #camera-video 자체를 줄이지만, 시안은 그린 교실 장면을 씀)
const MINI_CSS = `
#app[data-camview='small'] .cam-mini{position:fixed;left:16px;bottom:16px;width:calc(clamp(120px,19vh,200px)*var(--vw-vh,1.44));height:clamp(120px,19vh,200px);z-index:1;border:3px solid #141414;border-radius:10px;box-shadow:inset 0 0 0 2px #fff;overflow:hidden;background:#2b2540}
#app[data-camview='small'][data-screen='handcheck'] .cam-mini{width:calc(clamp(120px,19vh,200px)*var(--vw-vh,1.44)*1.4);height:calc(clamp(120px,19vh,200px)*1.4)}
#app[data-camview='small']:not([data-screen='handcheck']):not([data-screen='countdown']):not([data-screen='playing']):not([data-screen='paused']) .cam-mini{display:none}
.cam-mini-tag{position:absolute;left:0;top:0;z-index:2;width:26px;height:22px;display:grid;place-items:center;border-radius:0 0 6px 0;background:#141414;color:#fffdf7}
#btn-camera::after,#btn-again::after{animation:none!important;left:-45%!important}`;
const ko = {};
for (const f of ['questions.json', 'veryhard.json']) for (const q of JSON.parse(read('src/data/' + f)).questions) ko[q.word] = q.ko;

(async () => {
  const browser = await chromium.launch();
  const meta = {};
  for (const sz of [{ name: 'land', width: 1180, height: 820 }, { name: 'port', width: 820, height: 1180 }]) {
    const ctx = await browser.newContext({ viewport: { width: sz.width, height: sz.height }, deviceScaleFactor: 1, bypassCSP: true });
    const page = await ctx.newPage();
    const ext = [];
    page.on('request', (r) => { const u = r.url(); if (!u.startsWith('http://127.0.0.1:') && !u.startsWith('data:')) ext.push(u); });
    const st = () => page.evaluate(() => window.__eg.state());
    const step = (ms) => page.evaluate((m) => window.__eg.clock.step(m), ms);
    const shot = async (n) => { await page.waitForTimeout(80); await page.screenshot({ path: `${OUT}/${n}-${sz.name}.png` }); };
    const minWH = Math.min(sz.width, sz.height);
    const U = 0.06 * minWH; // 새 고정 크기(21.2)
    const NOW = 165; // 지금 — 책상 앞(손이 카메라에서 40~50cm)일 때 손 크기(21.1 추정)
    const RING_NEW = 14, RING_NOW = 22;
    const Y = '#ffd400', B = '#7fd4ff';
    const cleanFx = () => page.evaluate(() => { document.querySelectorAll('.score-pop').forEach((e) => e.remove()); for (const id of ['feedback', 'combo']) document.getElementById(id).className = id; });
    const cards = async (aimedId) => {
      const s = await st();
      await page.evaluate((cs) => window.__mock.renderCards(cs), s.cards.map((c) => ({ word: c.word, ko: ko[c.word], rect: c.rect, status: c.status || 'falling', aimed: c.id === aimedId })));
      return s;
    };
    const hands = (list, o) => page.evaluate(([l, oo]) => window.__v12.hands(l, oo), [list, o]);

    await page.goto(BASE + '?input=pointer&seed=7&test=1&clock=manual&scene=space');
    await page.waitForSelector('.screen-start');
    await page.evaluate(MOCK);
    await page.evaluate(V12);
    await page.addStyleTag({ content: CAM + MINI_CSS });
    await page.click('[data-band="5-6"]');
    await page.click('[data-difficulty="hard"]');
    await page.click('#btn-touch');
    await page.waitForSelector('#start-card');
    await page.evaluate(() => { window.__mock.hideCanvas(); window.__mock.camera('small'); document.getElementById('app').dataset.screen = 'handcheck'; document.getElementById('start-card').classList.add('aimed'); });
    await page.evaluate(() => window.__mock.renderCards([]));
    const sr = await page.evaluate(() => { const r = document.getElementById('start-card').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    const onStart = { x: sr.x + sr.w * 0.72, y: sr.y + sr.h * 0.62, C: 0.4, rot: 10, color: Y };
    await hands([{ ...onStart, unit: NOW, outline: 'v11' }], { layer: 'top', ringR: RING_NOW }); await shot('now-handcheck');
    await hands([{ ...onStart, unit: U }], { layer: 'under', ringR: RING_NEW }); await shot('ab-handcheck');
    await page.evaluate(() => { window.__v12.clear(); document.getElementById('start-card').classList.remove('aimed'); });
    await page.click('#start-card');
    await step(3200);
    let s;
    for (let i = 0; i < 300; i++) { s = await st(); if (s.question === 1 && s.phase === 'falling' && s.cards.every((c) => c.rect.y > s.bandH + 60)) break; await step(50); }
    await step(700);
    await page.evaluate(() => { window.__mock.camera('small'); document.getElementById('app').dataset.screen = 'playing'; });
    await cleanFx();
    s = await st();
    const corr = s.cards.find((c) => c.correct);
    const other = s.cards.filter((c) => !c.correct).sort((a, b) => a.rect.x - b.rect.x)[0];
    const r = corr.rect;
    const aim = { x: r.x + r.w * 0.7, y: r.y + r.h * 0.62, C: 0.55, rot: 12, color: Y };
    const free = { x: 0.2 * sz.width, y: s.bandH + 0.55 * (sz.height - s.bandH), C: 0.1, rot: -8, color: B };
    meta[sz.name] = { U, NOW, bandH: s.bandH, card: r, other: other && other.rect };
    await cards(corr.id);
    // 지금: 손이 카메라 가까이(사용자 스크린샷과 같은 상황) — 두 손, 맨 위 층
    await hands([{ ...aim, unit: NOW, outline: 'v11' }, { ...free, unit: NOW, outline: 'v11' }], { layer: 'top', ringR: RING_NOW }); await shot('now-play');
    // A+B(추천): 작게(고정) + 카드 아래, 고리만 맨 위
    await hands([{ ...aim, unit: U }, { ...free, unit: U }], { layer: 'under', ringR: RING_NEW }); await shot('ab-play');
    await hands([{ ...aim, unit: U, closed: true, C: 1 }, { ...free, unit: U }], { layer: 'under', ringR: RING_NEW }); await shot('ab-fist');
    // 겨냥 전(카드 밖, 카드로 다가가는 중)
    await cards(null);
    await hands([{ ...aim, x: r.x + r.w + U * 0.9, y: r.y + r.h + U * 0.6, C: 0.2 }, { ...free, unit: U, offscreen: true, x: 18 }].map((h) => ({ unit: U, ...h })), { layer: 'under', ringR: RING_NEW }); await shot('ab-approach');
    await cards(corr.id);
    // A만: 작게, 맨 위 층
    await hands([{ ...aim, unit: U }, { ...free, unit: U }], { layer: 'top', ringR: RING_NEW }); await shot('a-play');
    // B만: 크기 그대로(가까운 손), 카드 아래
    await hands([{ ...aim, unit: NOW, outline: 'v11' }, { ...free, unit: NOW, outline: 'v11' }], { layer: 'under', ringR: RING_NOW }); await shot('b-play');
    // 옛 커서(카메라 "크게"·터치 — 지금도 그대로)
    await page.evaluate(() => window.__v12.clear());
    await page.evaluate(() => { window.__mock.camera('large'); document.getElementById('app').dataset.screen = 'playing'; });
    await page.evaluate(([a, b]) => window.__mock.renderHands([{ kind: 'cursor', x: a.x, y: a.y, C: 0.55 }, { kind: 'cursor', x: b.x, y: b.y, C: 0.1, color: '#7fd4ff' }]), [aim, free]);
    await shot('old-cursor-large');
    await page.evaluate(() => { window.__mock.clear(); window.__mock.camera('small'); document.getElementById('app').dataset.screen = 'playing'; });
    // 결과(AGAIN 카드): 불투명 종이 화면이라 손은 맨 위 층(작게)
    await page.mouse.click(r.x + r.w / 2, r.y + r.h / 2); await step(1700);
    for (let q = 2; q <= 10; q++) {
      for (let i = 0; i < 400; i++) { s = await st(); if (s.screen === 'result') break; if (s.question === q && s.phase === 'falling' && s.cards.some((c) => c.correct && c.grabbable && c.rect.y > s.bandH + 20)) break; await step(100); }
      s = await st();
      const c = s.cards.find((x) => x.correct && x.grabbable);
      if (c) { await page.mouse.click(c.rect.x + c.rect.w / 2, c.rect.y + c.rect.h / 2); await step(1700); }
    }
    for (let i = 0; i < 300; i++) { s = await st(); if (s.screen === 'result') break; await step(100); }
    await step(100);
    await page.evaluate(() => { window.__mock.renderCards([]); document.getElementById('app').dataset.mode = 'camera'; document.getElementById('app').dataset.screen = 'result'; window.__mock.addAgainCard(); document.getElementById('again-card').classList.add('aimed'); });
    const ar = await page.evaluate(() => { const e = document.getElementById('again-card'); const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
    await hands([{ x: ar.x + ar.w * 0.75, y: ar.y + ar.h * 0.6, unit: U, C: 0.4, rot: 10, color: Y }], { layer: 'top', ringR: RING_NEW }); await shot('ab-result');
    await hands([{ x: ar.x + ar.w * 0.75, y: ar.y + ar.h * 0.6, unit: NOW, outline: 'v11', C: 0.4, rot: 10, color: Y }], { layer: 'top', ringR: RING_NOW }); await shot('now-result');
    meta[sz.name].external = ext;
    await ctx.close();
  }

  // 크기 비교 한 장(실제 px, 가로 1180×820 기준): 옛 커서 / 새 장갑(화면 4종) / 지금 장갑(최소·책상 앞)
  {
    const page = await browser.newPage({ viewport: { width: 1180, height: 560 }, deviceScaleFactor: 1 });
    await page.setContent('<!doctype html><meta charset="utf-8"><body style="margin:0;background:#2b2540;font:700 16px system-ui,-apple-system,\'Apple SD Gothic Neo\',sans-serif;color:#fffdf7"></body>');
    await page.evaluate(MOCK.replace("document.getElementById('stage').after(el);", 'document.body.append(el);'));
    await page.evaluate(V12);
    const items = [
      { label: '옛 커서(크게·터치)\n지름 72px', kind: 'cursor', x: 90 },
      { label: '새 장갑 0.06·min\n768/1024 → u 46', unit: 46.1, x: 250 },
      { label: '새 장갑 0.06·min\n820/1180 → u 49', unit: 49.2, x: 400 },
      { label: '지금 최소\n0.075·min → u 62', unit: 61.5, v11: true, x: 570 },
      { label: '지금 책상 앞(추정)\nu ≈ 165', unit: 165, v11: true, x: 900 },
    ];
    const html = await page.evaluate((its) => {
      let h = '';
      for (const it of its) {
        const y = it.unit ? 360 : 300;
        h += it.kind === 'cursor'
          ? `<div style="position:absolute;left:0;top:0">${''}</div>`
          : window.__v12.glove({ x: it.x, y, unit: it.unit, closed: false, rot: 0, color: '#ffd400', outline: it.v11 ? 'v11' : 'scaled' }) + window.__v12.ring({ x: it.x, y, R: it.v11 ? 22 : 14, C: 0.5 });
        h += `<div style="position:absolute;left:${it.x - 90}px;top:470px;width:180px;text-align:center;white-space:pre-line">${it.label}</div>`;
      }
      return h;
    }, items);
    await page.evaluate((h) => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0'; d.innerHTML = h; document.body.append(d); }, html);
    await page.evaluate(() => { window.__mock.renderHands([{ kind: 'cursor', x: 90, y: 300, C: 0.5 }]); });
    await page.screenshot({ path: path.join(__dirname, 'compare', 'size-compare.png') });
    await page.close();
  }
  fs.writeFileSync(path.join(__dirname, 'capture-meta.json'), JSON.stringify(meta, null, 1));
  console.log(JSON.stringify(meta));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
