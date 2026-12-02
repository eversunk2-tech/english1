/*
 * v11c 시안 찍기(Plan, 2026-12-02) — 배경 10장면 + 완성 방식 ①②③④ 진행(1번/5번/10번/결과).
 * HEAD 4112b38 빌드 위에 v11 시안(새 버튼·작은 창·장갑 손) + v11b bg.css(층 규칙) + mock-v11c.js(장면·스팟·인형)를 덧씌운다.
 *   ① 스티커는 v11b mock-bg.js 그대로(비교용).
 * 쓰는 법(프로젝트 루트에서, 빌드를 따로 띄운 뒤):
 *   node scripts/serve-dist.mjs --dir <scratch>/plan-v11c/dist --prefix /english1/ --port 4191
 *   V11C_BASE=http://127.0.0.1:4191/english1/ V11C_METRIC=<scratch>/plan-v11c/metric node docs/design/v11c/capture.cjs
 */
const path = require('node:path');
const fs = require('node:fs');
const ROOT = path.resolve(__dirname, '../../..');
const { chromium } = require(path.join(ROOT, 'node_modules/@playwright/test'));
const OUT = path.join(__dirname, 'shots');
const MET = process.env.V11C_METRIC || path.join(__dirname, '.metric');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(MET, { recursive: true });
const BASE = process.env.V11C_BASE || 'http://127.0.0.1:4191/english1/';
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const CSS = read('docs/design/v11/v11.css') + read('docs/design/v11b/bg.css');
const CAM = read('docs/design/v6/mock-camera.css') + read('docs/design/v11/mock-camera-mini.css');
const MOCK = read('docs/design/v11/mock-v11.js');
const BG11B = read('docs/design/v11b/mock-bg.js');
const BG = read('docs/design/v11c/mock-v11c.js');
const ko = {};
for (const f of ['questions.json', 'veryhard.json']) for (const q of JSON.parse(read('src/data/' + f)).questions) ko[q.word] = q.ko;

const SCENES = ['village', 'undersea', 'space', 'forest', 'snowpeak', 'desert', 'fairground', 'skyisland', 'garden', 'citynight'];
// 완성 방식 진행 시안: [이름, 방식, 장면, 캐릭터]
const VARIANTS = [
  ['m1-stickers-village', 'stickers', 'village', null],
  ['m2-color-village', 'color', 'village', 'bear'],
  ['m2-color-undersea', 'color', 'undersea', 'penguin'],
  ['m2-color-space', 'color', 'space', 'robot'],
  ['m3-mix-village', 'mix', 'village', 'bear'],
  ['m4-light-village', 'light', 'village', null],
  ['m4-light-undersea', 'light', 'undersea', null],
  ['m4-light-space', 'light', 'space', null],
  ['m4-light-garden', 'light', 'garden', null],
];
const RESULT_TEXT = { stickers: '오늘 붙인 스티커', color: '오늘 완성한 그림', mix: '오늘 완성한 그림', light: '오늘 완성한 그림' };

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
    const shot = async (n, dir = OUT) => { await page.waitForTimeout(80); await page.screenshot({ path: `${dir}/${n}-${sz.name}.png` }); };
    const unit = Math.max(50, 0.075 * Math.min(sz.width, sz.height));
    let aimedId = null;
    const draw = async (hands = [], burst = null) => {
      const s = await st();
      const cards = s.cards.map((c) => ({ word: c.word, ko: ko[c.word], rect: c.rect, status: c.status || (c.alive === false ? 'gone' : 'falling'), aimed: c.id === aimedId }));
      await page.evaluate(([cs, hs, b]) => { window.__mock.renderCards(cs); window.__mock.renderHands(hs); if (b) window.__mock.renderBurst(b.x, b.y); }, [cards, hands, burst]);
    };
    const playing = () => page.evaluate(() => { document.getElementById('app').dataset.screen = 'playing'; });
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
    const glove = (c, extra = {}) => ({ x: c.rect.x + c.rect.w * 0.86, y: c.rect.y + c.rect.h + 14, unit, closed: false, C: 0.55, rot: 14, ...extra });
    let bandH = 0;
    const bgVariant = (kind, scene, character, n) => page.evaluate(([k, sc, ch, nn, bh]) => {
      if (k === 'stickers') { window.__bg.render('combo', { bandH: bh, filled: nn }); return; }
      const o = { scene: sc, bandH: bh };
      if (k === 'color') Object.assign(o, { lit: 10, character: ch, colored: nn });
      if (k === 'mix') Object.assign(o, { lit: nn, character: ch, colored: nn });
      if (k === 'light') Object.assign(o, { lit: nn });
      window.__v11c.render(o);
    }, [kind, scene, character, n, bandH]);

    await page.goto(BASE + '?input=pointer&seed=7&test=1&clock=manual');
    await page.waitForSelector('.screen-start');
    await page.evaluate(MOCK);
    await page.evaluate(BG11B);
    await page.evaluate(BG);
    await page.addStyleTag({ content: CAM + CSS + '#btn-camera::after,#btn-again::after{animation:none!important;left:-45%!important}' });
    await page.evaluate(() => { document.documentElement.classList.add('v11b-still'); window.__mock.hideCanvas(); });
    await page.click('[data-band="5-6"]');
    await page.click('[data-difficulty="hard"]');
    await page.click('#btn-touch');
    await page.waitForSelector('#start-card');
    await page.click('#start-card');
    await step(3200);

    let s = await waitQ(1);
    bandH = s.bandH;
    await page.evaluate(() => window.__mock.camera('small'));
    await playing();
    await cleanFx();
    let corr = s.cards.find((c) => c.correct);
    aimedId = corr.id;
    meta[sz.name] = { W: sz.width, H: sz.height, bandH };
    for (const [name, kind, scene, ch] of VARIANTS) { await bgVariant(kind, scene, ch, 0); await draw([glove(corr)]); await shot(`${name}-q1`); }

    // 배경만(카드·손 없이) — 재기용: 장면마다 스팟 0개·10개, ② 인형 다 칠함
    await page.evaluate(() => window.__mock.clear());
    for (const sc of SCENES) {
      for (const n of [0, 10]) { await page.evaluate(([a, b, c]) => window.__v11c.render({ scene: a, bandH: b, lit: c }), [sc, bandH, n]); await shot(`bgonly-${sc}-lit${n}`, MET); }
    }
    for (const [sc, ch] of [['village', 'bear'], ['undersea', 'penguin'], ['space', 'robot'], ['garden', 'panda'], ['fairground', 'rabbit']]) {
      await page.evaluate(([a, b, c]) => window.__v11c.render({ scene: a, bandH: b, lit: 10, character: c, colored: 10 }), [sc, bandH, ch]);
      await shot(`bgonly-${sc}-char10`, MET);
    }
    await page.evaluate(() => window.__bg.render('combo', { bandH: document.getElementById('hud').getBoundingClientRect().height, filled: 10 }));
    await shot('bgonly-stickers10', MET);
    meta[sz.name].mini = await page.evaluate(() => { const r = document.querySelector('.cam-mini').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });

    // 1~4번 정답 → 5번
    await catchCorrect(); await step(1700);
    for (let q = 2; q <= 4; q++) { await waitQ(q); await catchCorrect(); await step(1700); }
    s = await waitQ(5);
    corr = s.cards.find((c) => c.correct); aimedId = corr.id;
    await playing(); await cleanFx();
    for (const [name, kind, scene, ch] of VARIANTS) { await bgVariant(kind, scene, ch, 4); await draw([glove(corr)]); await shot(`${name}-q5`); }
    // 5번 정답 → 6번: 10장면 모습(④ 켜짐 5개)
    await catchCorrect(); await step(1700);
    s = await waitQ(6);
    corr = s.cards.find((c) => c.correct); aimedId = corr.id;
    await playing(); await cleanFx();
    for (const sc of SCENES) { await page.evaluate(([a, b]) => window.__v11c.render({ scene: a, bandH: b, lit: 5 }), [sc, bandH]); await draw([glove(corr)]); await shot(`scene-${sc}`); }
    // 숨기기에서도 같은 배경(작은 창 없음)
    await page.evaluate(() => window.__mock.camera('hidden')); await playing();
    await page.evaluate(([b]) => window.__v11c.render({ scene: 'village', bandH: b, lit: 5 }), [bandH]); await draw([glove(corr)]); await shot('scene-village-hidden');
    await page.evaluate(() => window.__mock.camera('small')); await playing();
    // 6~9번 → 10번 잡는 순간
    await catchCorrect(); await step(1700);
    for (let q = 7; q <= 9; q++) { await waitQ(q); await catchCorrect(); await step(1700); }
    s = await waitQ(10);
    const c10 = await catchCorrect();
    await step(150);
    aimedId = null;
    s = await st();
    const k10 = s.cards.find((c) => c.id === c10.id) || c10;
    await playing(); await cleanFx(true);
    for (const [name, kind, scene, ch] of VARIANTS) { await bgVariant(kind, scene, ch, 10); await draw([glove(k10, { closed: true, C: 1 })], { x: k10.rect.x + k10.rect.w / 2, y: k10.rect.y + k10.rect.h / 2 }); await shot(`${name}-q10`); }

    // 결과 화면 축소판
    for (let i = 0; i < 300; i++) { s = await st(); if (s.screen === 'result') break; await step(100); }
    await step(100);
    await page.evaluate(() => { window.__mock.clear(); window.__v11c.clear(); document.getElementById('app').dataset.screen = 'result'; });
    const k = sz.name === 'land' ? 0.15 : 0.17;
    meta[sz.name].resultFit = {};
    for (const [name, kind, scene, ch] of VARIANTS) {
      const fit = await page.evaluate(([kd, sc, chh, bh, kk, txt]) => {
        document.querySelector('.v11c-thumb')?.remove();
        const o = { scene: sc, bandH: bh };
        if (kd === 'color') Object.assign(o, { lit: 10, character: chh, colored: 10 });
        if (kd === 'mix') Object.assign(o, { lit: 10, character: chh, colored: 10 });
        if (kd === 'light') Object.assign(o, { lit: 10 });
        const div = document.createElement('div');
        div.className = 'v11c-thumb';
        div.style.cssText = 'display:flex;align-items:center;gap:10px;margin:6px 0';
        div.innerHTML = (kd === 'stickers' ? window.__bg.thumb(kk, bh, 10) : window.__v11c.thumb(o, kk)) + `<b style="font:900 18px system-ui;color:#141414">${txt}<br><span style="font-size:26px">10 / 10</span></b>`;
        document.getElementById('result-best').after(div);
        return { docH: document.documentElement.scrollHeight, winH: innerHeight };
      }, [kind, scene, ch, bandH, k, RESULT_TEXT[kind]]);
      meta[sz.name].resultFit[name] = fit;
      await shot(`${name}-result`);
    }
    meta[sz.name].external = ext;
    await ctx.close();
  }
  fs.writeFileSync(path.join(MET, 'meta.json'), JSON.stringify(meta, null, 1));
  console.log(JSON.stringify(meta));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
