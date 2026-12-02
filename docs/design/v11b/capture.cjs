/*
 * v11b 시안 찍기(Plan, 2026-12-02) — 놀이 화면 배경 후보 1~5와 추천 조합(1+3).
 * 지금 빌드(HEAD 4112b38)를 열고 v11 시안(docs/design/v11: 새 버튼·작은 창·장갑 손)을 덧씌운 뒤, 배경을 mock-bg.js로 그린다.
 * 쓰는 법(프로젝트 루트에서, 빌드를 따로 띄운 뒤):
 *   npx vite build --outDir <scratch>/plan-v11b/dist && node scripts/serve-dist.mjs --dir <scratch>/plan-v11b/dist --prefix /english1/ --port 4190
 *   V11B_BASE=http://127.0.0.1:4190/english1/ V11B_METRIC=<scratch>/plan-v11b/metric node docs/design/v11b/capture.cjs
 */
const path = require('node:path');
const fs = require('node:fs');
const ROOT = path.resolve(__dirname, '../../..');
const { chromium } = require(path.join(ROOT, 'node_modules/@playwright/test'));
const OUT = path.join(__dirname, 'shots');
const MET = process.env.V11B_METRIC || path.join(__dirname, '.metric');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(MET, { recursive: true });
const BASE = process.env.V11B_BASE || 'http://127.0.0.1:4190/english1/';
const V11 = path.join(ROOT, 'docs/design/v11');
const read = (p) => fs.readFileSync(p, 'utf8');
const CSS = read(path.join(V11, 'v11.css')) + read(path.join(__dirname, 'bg.css'));
const CAM = read(path.join(ROOT, 'docs/design/v6/mock-camera.css')) + read(path.join(V11, 'mock-camera-mini.css'));
const MOCK = read(path.join(V11, 'mock-v11.js'));
const BG = read(path.join(__dirname, 'mock-bg.js'));
const ko = {}, topic = {};
for (const f of ['questions.json', 'veryhard.json']) {
  for (const q of JSON.parse(read(path.join(ROOT, 'src/data', f))).questions) { ko[q.word] = q.ko; topic[q.word] = q.topic; }
}

(async () => {
  const browser = await chromium.launch();
  const meta = {};
  for (const sz of [{ name: 'land', width: 1180, height: 820 }, { name: 'port', width: 820, height: 1180 }]) {
    const ctx = await browser.newContext({ viewport: { width: sz.width, height: sz.height }, deviceScaleFactor: 1, bypassCSP: true });
    const page = await ctx.newPage();
    const ext = [];
    page.on('request', (r) => { if (!r.url().startsWith(BASE.replace(/english1\/$/, '')) && !r.url().startsWith('data:')) ext.push(r.url()); });
    const st = () => page.evaluate(() => window.__eg.state());
    const step = (ms) => page.evaluate((m) => window.__eg.clock.step(m), ms);
    const shot = async (n, dir = OUT) => { await page.waitForTimeout(120); await page.screenshot({ path: `${dir}/${n}-${sz.name}.png` }); };
    const unit = Math.max(50, 0.075 * Math.min(sz.width, sz.height));
    const bg = (kind, o) => page.evaluate(([k, oo]) => window.__bg.render(k, oo), [kind, o]);
    let aimedId = null;
    const draw = async (hands = [], burst = null) => {
      const s = await st();
      const cards = s.cards.map((c) => ({ word: c.word, ko: ko[c.word], rect: c.rect, status: c.status || (c.alive === false ? 'gone' : 'falling'), aimed: c.id === aimedId }));
      await page.evaluate(([cs, hs, b]) => { window.__mock.renderCards(cs); window.__mock.renderHands(hs); if (b) window.__mock.renderBurst(b.x, b.y); }, [cards, hands, burst]);
    };
    const playing = () => page.evaluate(() => { document.getElementById('app').dataset.screen = 'playing'; });
    // 수동 시계라 앞 문제의 반응 글자·떠오르는 점수가 남아 있다 — 장면마다 지운다(keep = 10번 잡는 순간의 Great!·콤보만 남김)
    const cleanFx = (keep = false) => page.evaluate((k) => {
      document.querySelectorAll('.score-pop').forEach((e, i, a) => { if (!k || i < a.length - 1) e.remove(); });
      if (!k) for (const id of ['feedback', 'combo']) document.getElementById(id).className = id;
    }, keep);
    const waitQ = async (q) => {
      let s;
      for (let i = 0; i < 400; i++) {
        s = await st();
        if (s.question === q && s.phase === 'falling' && s.cards.length && s.cards.every((c) => c.rect.y > s.bandH + 40)) break;
        await step(50);
      }
      await step(500);
      return st();
    };
    const catchCorrect = async () => {
      const s = await st();
      const c = s.cards.find((x) => x.correct && x.grabbable);
      if (c) await page.mouse.click(c.rect.x + c.rect.w / 2, c.rect.y + c.rect.h / 2);
      return c;
    };

    await page.goto(BASE + '?input=pointer&seed=7&test=1&clock=manual');
    await page.waitForSelector('.screen-start');
    await page.evaluate(MOCK);
    await page.evaluate(BG);
    await page.addStyleTag({ content: CAM + CSS + '#btn-camera::after,#btn-again::after{animation:none!important;left:-45%!important}' });
    await page.evaluate(() => { document.documentElement.classList.add('v11b-still'); window.__mock.hideCanvas(); });
    await page.click('[data-band="5-6"]');
    await page.click('[data-difficulty="hard"]');
    await page.click('#btn-touch');
    await page.waitForSelector('#start-card');
    await page.click('#start-card');
    await step(3200);

    // ── 1번 문제 ──
    let s = await waitQ(1);
    const bandH = s.bandH;
    let corr = s.cards.find((c) => c.correct);
    aimedId = corr.id;
    const glove = (c, extra = {}) => ({ x: c.rect.x + c.rect.w * 0.86, y: c.rect.y + c.rect.h + 14, unit, closed: false, C: 0.55, rot: 14, ...extra });
    await page.evaluate(() => window.__mock.camera('small'));
    await playing();
    await cleanFx();
    const group = await page.evaluate((t) => window.__bg.groupOf(t), topic[corr.word]);
    const mini = await page.evaluate(() => { const r = document.querySelector('.cam-mini').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    meta[sz.name] = { W: sz.width, H: sz.height, bandH, mini, q1: { word: corr.word, topic: topic[corr.word], group } };

    const cands = [
      ['cand1-landscape', 'landscape', {}],
      ['cand2-topic', 'topic', { group }],
      ['cand4-notebook', 'notebook', {}],
      ['cand5-reactive', 'reactive', { react: 'combo' }],
      ['cand5-reactive-wrong', 'reactive', { react: 'wrong' }],
      ['combo-q1', 'combo', { filled: 0 }],
      ['now-night', 'reactive', { react: 'calm' }],
    ];
    for (const [name, kind, o] of cands) {
      await bg(kind, { bandH, ...o });
      await draw([glove(corr)]);
      await shot(name);
      await page.evaluate(() => window.__mock.clear());
      await shot(`bgonly-${name}`, MET);
    }
    // 움직임 확인: 구름만 흐르고(언덕·마을 정지), 움직임 줄이기에서는 멈춤
    await bg('combo', { bandH, filled: 0 });
    const anim = async () => page.evaluate(() => {
      document.documentElement.classList.remove('v11b-still');
      const g = (sel) => { const e = document.querySelector(sel); return e ? getComputedStyle(e).animationName : 'none'; };
      const r = { clouds: g('#play-bg .bg-clouds'), far: g('#play-bg .bg-far'), near: g('#play-bg .bg-near') };
      document.documentElement.classList.add('v11b-still');
      return r;
    });
    meta[sz.name].motion = await anim();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    meta[sz.name].motionReduced = await anim();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    // 2번 주제 장면 5개(카드 포함 — 같은 1번 문제 카드 위에)
    for (const g of ['forest', 'kitchen', 'town', 'stage', 'sky']) {
      await bg('topic', { bandH, group: g });
      await draw([glove(corr)]);
      await shot(`scene-${g}`);
    }
    // 숨기기에서도 같은 배경(작은 창 없음)
    await page.evaluate(() => window.__mock.camera('hidden'));
    await playing();
    await bg('combo', { bandH, filled: 0 });
    await draw([glove(corr)]);
    await shot('combo-hidden-q1');
    await page.evaluate(() => window.__mock.camera('small'));
    await playing();

    // ── 1~5번 정답 → 6번 문제 ──
    await catchCorrect();
    await step(1700);
    for (let q = 2; q <= 5; q++) { await waitQ(q); await catchCorrect(); await step(1700); }
    s = await waitQ(6);
    corr = s.cards.find((c) => c.correct);
    aimedId = corr.id;
    await playing();
    await cleanFx();
    await bg('combo', { bandH, filled: 5 });
    await draw([glove(corr)]);
    await shot('combo-q6');
    await bg('stickers', { bandH, filled: 5 });
    await draw([glove(corr)]);
    await shot('cand3-stickers');
    await page.evaluate(() => window.__mock.clear());
    await shot('bgonly-cand3-stickers', MET);
    await bg('combo', { bandH, filled: 5 });
    await shot('bgonly-combo-q6', MET);

    // ── 6~9번 → 10번 잡는 순간 ──
    await catchCorrect();
    await step(1700);
    for (let q = 7; q <= 9; q++) { await waitQ(q); await catchCorrect(); await step(1700); }
    s = await waitQ(10);
    const c10 = await catchCorrect();
    await step(150);
    aimedId = null;
    s = await st();
    const k10 = s.cards.find((c) => c.id === c10.id) || c10;
    await playing();
    await cleanFx(true);
    await bg('combo', { bandH, filled: 10, popLast: true });
    await draw([glove(k10, { closed: true, C: 1 })], { x: k10.rect.x + k10.rect.w / 2, y: k10.rect.y + k10.rect.h / 2 });
    await shot('combo-q10');
    await page.evaluate(() => window.__mock.clear());
    await cleanFx();
    await shot('bgonly-combo-q10', MET);

    // ── 결과: 완성 그림 축소판(14.9 갈림길 J4 ①) ──
    for (let i = 0; i < 300; i++) { s = await st(); if (s.screen === 'result') break; await step(100); }
    await step(100);
    await page.evaluate(() => { window.__mock.clear(); document.getElementById('app').dataset.screen = 'result'; });
    const fit = await page.evaluate(([bh, k]) => {
      const best = document.getElementById('result-best');
      const div = document.createElement('div');
      div.className = 'v11b-thumb';
      div.style.cssText = 'display:flex;align-items:center;gap:10px;margin:6px 0';
      div.innerHTML = window.__bg.thumb(k, bh, 10) + '<b style="font:900 18px system-ui;color:#141414">오늘 붙인 스티커<br><span style="font-size:26px">10 / 10</span></b>';
      best.after(div);
      const sc = document.querySelector('.screen.has-result') || document.querySelector('.has-result') || document.body;
      return { docH: document.documentElement.scrollHeight, winH: innerHeight, scH: sc.scrollHeight, scClient: sc.clientHeight };
    }, [bandH, sz.name === 'land' ? 0.15 : 0.17]);
    meta[sz.name].resultFit = fit;
    await shot('combo-result');
    meta[sz.name].external = ext;
    await ctx.close();
  }
  fs.writeFileSync(path.join(MET, 'meta.json'), JSON.stringify(meta, null, 1));
  console.log(JSON.stringify(meta, null, 1));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
