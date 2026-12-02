/*
 * v12 덧붙임 시안(Plan, 2026-12-02) — 카드 너머 비침(spec 21.3-1). 가로 1180×820.
 * 쓰는 법: capture.cjs와 같은 빌드·서버를 띄운 뒤 V12_BASE=http://127.0.0.1:4196/english1/ node docs/design/v12/capture-ghost.cjs
 */
const path = require('node:path');
const fs = require('node:fs');
const ROOT = path.resolve(__dirname, '../../..');
const { chromium } = require(path.join(ROOT, 'node_modules/@playwright/test'));
const OUT = path.join(__dirname, 'shots');
const BASE = process.env.V12_BASE || 'http://127.0.0.1:4196/english1/';
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const MOCK = read('docs/design/v11/mock-v11.js');
const V12 = read('docs/design/v12/mock-v12.js');
const CAM = read('docs/design/v11/mock-camera-mini.css') + read('docs/design/v6/mock-camera.css');
const MINI_CSS = `#app[data-camview='small'] .cam-mini{position:fixed;left:16px;bottom:16px;width:calc(clamp(120px,19vh,200px)*var(--vw-vh,1.44));height:clamp(120px,19vh,200px);z-index:1;border:3px solid #141414;border-radius:10px;box-shadow:inset 0 0 0 2px #fff;overflow:hidden;background:#2b2540}
#app[data-camview='small'][data-screen='handcheck'] .cam-mini{width:calc(clamp(120px,19vh,200px)*var(--vw-vh,1.44)*1.4);height:calc(clamp(120px,19vh,200px)*1.4)}
.cam-mini-tag{position:absolute;left:0;top:0;z-index:2;width:26px;height:22px;display:grid;place-items:center;border-radius:0 0 6px 0;background:#141414;color:#fffdf7}`;
const ko = {};
for (const f of ['questions.json', 'veryhard.json']) for (const q of JSON.parse(read('src/data/' + f)).questions) ko[q.word] = q.ko;

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1, bypassCSP: true });
  const page = await ctx.newPage();
  const ext = [];
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith('http://127.0.0.1:') && !u.startsWith('data:')) ext.push(u); });
  const st = () => page.evaluate(() => window.__eg.state());
  const step = (ms) => page.evaluate((m) => window.__eg.clock.step(m), ms);
  const shot = async (n) => { await page.waitForTimeout(80); await page.screenshot({ path: `${OUT}/${n}-land.png` }); };
  const U = 0.06 * 820;
  const Y = '#ffd400', B = '#7fd4ff';
  const scene = async (aimedId, list) => {
    const s = await st();
    await page.evaluate((cs) => window.__mock.renderCards(cs), s.cards.map((c) => ({ word: c.word, ko: ko[c.word], rect: c.rect, status: c.status || 'falling', aimed: c.id === aimedId })));
    await page.evaluate((l) => { window.__v12.hands(l, { layer: 'under', ringR: 14 }); window.__v12.ghost(l, 0.3); }, list);
  };
  await page.goto(BASE + '?input=pointer&seed=7&test=1&clock=manual&scene=space');
  await page.waitForSelector('.screen-start');
  await page.evaluate(MOCK);
  await page.evaluate(V12);
  await page.addStyleTag({ content: CAM + MINI_CSS + '#btn-camera::after{animation:none!important}' });
  await page.click('[data-band="5-6"]');
  await page.click('[data-difficulty="hard"]');
  await page.click('#btn-touch');
  await page.waitForSelector('#start-card');
  await page.evaluate(() => { window.__mock.hideCanvas(); window.__mock.camera('small'); document.getElementById('app').dataset.screen = 'handcheck'; document.getElementById('start-card').classList.add('aimed'); window.__mock.renderCards([]); });
  const sr = await page.evaluate(() => { const r = document.getElementById('start-card').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  const onStart = [{ x: sr.x + sr.w * 0.62, y: sr.y + sr.h * 0.7, unit: U, C: 0.4, rot: 10, color: Y }];
  await page.evaluate((l) => { window.__v12.hands(l, { layer: 'under', ringR: 14 }); window.__v12.ghostDom('#start-card', l, 0.3); }, onStart);
  await shot('ghost-handcheck');
  await page.evaluate(() => { window.__v12.clear(); document.getElementById('start-card').classList.remove('aimed'); });
  await page.click('#start-card');
  await step(3200);
  let s;
  for (let i = 0; i < 300; i++) { s = await st(); if (s.question === 1 && s.phase === 'falling' && s.cards.every((c) => c.rect.y > s.bandH + 60)) break; await step(50); }
  await step(700);
  await page.evaluate(() => { window.__mock.camera('small'); document.getElementById('app').dataset.screen = 'playing'; document.querySelectorAll('.score-pop').forEach((e) => e.remove()); });
  s = await st();
  const byX = [...s.cards].sort((a, b) => a.rect.x - b.rect.x);
  const corr = s.cards.find((c) => c.correct);
  const other = byX.find((c) => !c.correct);
  const r = corr.rect, o = other.rect;
  // ① 편 손이 카드 반쯤 걸침(손바닥 중심은 카드 아래 판정 여유 안 → 겨냥)
  await scene(corr.id, [{ x: r.x + r.w * 0.22, y: r.y + r.h + U * 0.25, unit: U, C: 0.3, rot: -6, color: Y }]);
  await shot('ghost-half');
  // ② 쥔 손이 카드 위
  await scene(corr.id, [{ x: r.x + r.w * 0.5, y: r.y + r.h * 0.55, unit: U, closed: true, C: 1, rot: 4, color: Y }]);
  await shot('ghost-fist');
  // ③ 글자 위를 지날 때(다른 카드 낱말 한가운데)
  await scene(other.id, [{ x: o.x + o.w * 0.5, y: o.y + o.h * 0.8, unit: U, C: 0.1, rot: 14, color: B }]);
  await shot('ghost-text');
  // ④ 두 손이 한 카드에(겹친 비침이 가장 진함)
  await scene(corr.id, [{ x: r.x + r.w * 0.38, y: r.y + r.h * 0.7, unit: U, C: 0.5, rot: -10, color: Y }, { x: r.x + r.w * 0.62, y: r.y + r.h * 0.75, unit: U, C: 0.2, rot: 12, color: B }]);
  await shot('ghost-two');
  fs.writeFileSync(path.join(__dirname, 'capture-ghost-meta.json'), JSON.stringify({ U, corr: r, other: o, external: ext }, null, 1));
  console.log('external', ext.length);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
