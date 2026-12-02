/*
 * v11 시안 찍기(Plan, 2026-12-02). 지금 빌드(HEAD 4112b38, v6 디자인)를 열어
 *   now: 지금 모습 그대로(놀이·손 확인은 v6 시안용 가짜 카메라 장면을 전체 배경으로)
 *   new: v11.css를 덧씌우고, 캔버스 카드·큰 만화 손·작은 카메라 창을 mock-v11.js로 그린 모습
 * 을 1180×820(가로)·820×1180(세로)에서 찍고, new는 시작 화면(새 줄 "카메라 화면" 포함)이 화면 4종에서 스크롤 없이 들어가는지 잰다.
 * 쓰는 법(프로젝트 루트에서, 빌드를 따로 띄운 뒤):
 *   npx vite build --outDir <scratch>/dist && node scripts/serve-dist.mjs --dir <scratch>/dist --prefix /english1/ --port 4186
 *   V11_BASE=http://127.0.0.1:4186/english1/ node docs/design/v11/capture.cjs now|new
 */
const path = require('node:path');
const fs = require('node:fs');
const ROOT = path.resolve(__dirname, '../../..');
const { chromium } = require(path.join(ROOT, 'node_modules/@playwright/test'));
const variant = process.argv[2] === 'now' ? 'now' : 'new';
const OUT = path.join(__dirname, variant);
fs.mkdirSync(OUT, { recursive: true });
const BASE = process.env.V11_BASE || 'http://127.0.0.1:4186/english1/';
const CSS = fs.readFileSync(path.join(__dirname, 'v11.css'), 'utf8');
const CAM = fs.readFileSync(path.join(ROOT, 'docs/design/v6/mock-camera.css'), 'utf8');
const CAM_MINI = fs.readFileSync(path.join(__dirname, 'mock-camera-mini.css'), 'utf8');
const MOCK = fs.readFileSync(path.join(__dirname, 'mock-v11.js'), 'utf8');
const ko = {};
for (const f of ['questions.json', 'veryhard.json']) {
  for (const q of JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data', f), 'utf8')).questions) ko[q.word] = q.ko;
}
const DIM = 'rgba(20, 20, 20, 0.45)';

async function dress(page) {
  await page.evaluate(MOCK);
  await page.addStyleTag({ content: CAM + CAM_MINI });
  // 스틸 사진에서는 흐르는 빛(7초 주기)을 멈춰 둔다
  await page.addStyleTag({ content: '#btn-camera::after,#btn-again::after{animation:none!important;left:-45%!important}' });
  if (variant === 'new') {
    await page.addStyleTag({ content: CSS });
    await page.evaluate(() => window.__mock.hideCanvas());
  }
}

(async () => {
  const browser = await chromium.launch();
  const fit = [];
  for (const sz of [{ name: 'land', width: 1180, height: 820 }, { name: 'port', width: 820, height: 1180 }]) {
    const ctx = await browser.newContext({ viewport: { width: sz.width, height: sz.height }, deviceScaleFactor: 1, bypassCSP: true });
    const page = await ctx.newPage();
    const st = () => page.evaluate(() => window.__eg.state());
    const step = (ms) => page.evaluate((m) => window.__eg.clock.step(m), ms);
    const shot = async (n) => {
      await page.waitForTimeout(200);
      await page.screenshot({ path: `${OUT}/${variant}-${n}-${sz.name}.png` });
    };
    const cam = (view) => page.evaluate(([v, d]) => window.__mock.camera(v, d), [view, DIM]);
    const unit = Math.max(50, 0.075 * Math.min(sz.width, sz.height));
    let aimedId = null;
    let caughtExtra = false;
    const draw = async (hands = [], extra = {}) => {
      if (variant !== 'new') return;
      const s = await st();
      const cards = s.cards.map((c) => ({ word: c.word, ko: ko[c.word], rect: c.rect, status: c.status || (c.alive === false ? 'gone' : 'falling'), aimed: c.id === aimedId }));
      await page.evaluate(([cs, hs, b]) => {
        window.__mock.renderCards(cs);
        window.__mock.renderHands(hs);
        if (b) window.__mock.renderBurst(b.x, b.y);
      }, [cards, hands, extra.burst || null]);
    };

    await page.goto(BASE + '?input=pointer&seed=7&test=1&clock=manual');
    await page.waitForSelector('.screen-start');
    await dress(page);
    await page.click('[data-band="5-6"]');
    await page.click('[data-difficulty="hard"]');
    if (variant === 'new') await page.evaluate(() => { window.__mock.accentTitle(); window.__mock.addCamviewRow('small'); });
    await shot('start');

    await page.click('#btn-touch');
    await page.waitForSelector('#start-card');
    const startRect = await page.evaluate(() => { const r = document.getElementById('start-card').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    if (variant === 'now') {
      await cam('now');
      await shot('handcheck');
    } else {
      await cam('small');
      await page.evaluate(() => { document.getElementById('app').dataset.screen = 'handcheck'; document.getElementById('start-card').classList.add('aimed'); });
      await page.evaluate(() => { document.getElementById('hc-text').textContent = '이제 START 위에서 주먹을 꽉 쥐어 보세요'; });
      await draw([{ x: startRect.x + startRect.w * 0.78, y: startRect.y + startRect.h * 0.78, unit, closed: false, C: 0.35, rot: 12 }]);
      await shot('handcheck-small');
      await page.evaluate(() => document.getElementById('start-card').classList.remove('aimed'));
    }
    await page.click('#start-card');
    await step(3200);
    let s;
    for (let i = 0; i < 200; i++) {
      s = await st();
      if (s.phase === 'falling' && s.cards.length && s.cards.every((c) => c.rect.y > s.bandH + 60)) break;
      await step(50);
    }
    await step(600);
    s = await st();
    const corr = s.cards.find((c) => c.correct);
    aimedId = corr.id;
    // 손바닥 중심(판정 점)을 카드 오른쪽 아래 판정 여유 안에 — 손가락이 카드 글자를 덜 가리게
    const gx = corr.rect.x + corr.rect.w * 0.86, gy = corr.rect.y + corr.rect.h + 14;
    const glove = { x: gx, y: gy, unit, closed: false, C: 0.55, rot: 14 };
    if (variant === 'now') {
      await cam('now');
      await page.mouse.move(corr.rect.x + corr.rect.w * 0.8, corr.rect.y + corr.rect.h * 0.7);
      await step(16);
      await shot('play');
    } else {
      for (const view of ['small', 'large', 'hidden']) {
        await cam(view);
        await page.evaluate(() => { document.getElementById('app').dataset.screen = 'playing'; });
        if (view === 'large') await draw([{ kind: 'cursor', x: corr.rect.x + corr.rect.w * 0.8, y: corr.rect.y + corr.rect.h * 0.7, C: 0.55 }]);
        else await draw([glove]);
        await shot(`play-${view}`);
      }
      await cam('small');
    }
    // 정답 잡기(쥔 손)
    await page.mouse.click(corr.rect.x + corr.rect.w / 2, corr.rect.y + corr.rect.h / 2);
    await step(150);
    if (variant === 'new') {
      aimedId = null;
      s = await st();
      const c2 = s.cards.find((c) => c.id === corr.id);
      await page.evaluate(() => { document.getElementById('app').dataset.screen = 'playing'; });
      await draw([{ ...glove, x: c2.rect.x + c2.rect.w * 0.86, y: c2.rect.y + c2.rect.h + 14, closed: true, C: 1 }], { burst: { x: c2.rect.x + c2.rect.w / 2, y: c2.rect.y + c2.rect.h / 2 } });
      await shot('play-fist-small');
    }
    await step(1600);
    await page.click('#pause-btn');
    await step(50);
    if (variant === 'new') { await page.evaluate(() => { document.getElementById('app').dataset.screen = 'paused'; }); await draw([]); }
    await shot(variant === 'new' ? 'paused-small' : 'paused');
    await page.click('#btn-resume');
    await step(3200);
    for (let q = 2; q <= 10; q++) {
      for (let i = 0; i < 400; i++) {
        s = await st();
        if (s.screen === 'result') break;
        if (s.question === q && s.phase === 'falling' && s.cards.some((c) => c.correct && c.grabbable && c.rect.y > s.bandH + 20)) break;
        await step(100);
      }
      s = await st();
      const c = s.cards.find((x) => x.correct && x.grabbable);
      if (!c) continue;
      await page.mouse.click(c.rect.x + c.rect.w / 2, c.rect.y + c.rect.h / 2);
      await step(1700);
    }
    for (let i = 0; i < 300; i++) { s = await st(); if (s.screen === 'result') break; await step(100); }
    await step(100);
    await page.evaluate(() => { document.getElementById('app').dataset.mode = 'camera'; window.__mock.addAgainCard(); });
    if (variant === 'new') {
      await page.evaluate(() => { window.__mock.clear(); document.getElementById('app').dataset.screen = 'result'; document.getElementById('again-card').classList.add('aimed'); });
      const ar = await page.evaluate(() => { const r = document.getElementById('again-card').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
      await page.evaluate((h) => window.__mock.renderHands(h), [{ x: ar.x + ar.w + 8, y: ar.y + ar.h * 0.7, unit, closed: false, C: 0.3, rot: 28 }]);
    }
    await shot('result');
    await ctx.close();
  }

  // new: 시작 화면(새 줄 포함) 스크롤 없음·난이도 4칸 한 줄·높이 ≥ 56·한국어 어절 끊김 없음(E6과 같은 재기) — 화면 4종 × 학년 3 × 난이도 4
  if (variant === 'new') {
    const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, bypassCSP: true });
    const page = await ctx.newPage();
    await page.goto(BASE + '?test=1');
    await page.waitForSelector('.screen-start');
    await dress(page);
    await page.evaluate(() => { window.__mock.accentTitle(); window.__mock.addCamviewRow('small'); });
    for (const size of [{ width: 1024, height: 768 }, { width: 1180, height: 820 }, { width: 768, height: 1024 }, { width: 820, height: 1180 }]) {
      await page.setViewportSize(size);
      for (const band of ['3-4', '5-6', 'all']) for (const d of ['easy', 'normal', 'hard', 'veryhard']) {
        await page.click(`[data-band="${band}"]`);
        await page.click(`[data-difficulty="${d}"]`);
        await page.waitForTimeout(30);
        const m = await page.evaluate(() => {
          const sc = document.querySelector('.screen-start');
          const kids = [...sc.children].map((c) => c.getBoundingClientRect());
          const tops = [...document.querySelectorAll('[data-difficulty]')].map((e) => Math.round(e.getBoundingClientRect().top));
          const hs = [...document.querySelectorAll('[data-difficulty]')].map((e) => e.getBoundingClientRect().height);
          const rights = [...document.querySelectorAll('.screen-start button')].map((e) => e.getBoundingClientRect().right);
          const camH = Math.min(...[...document.querySelectorAll('[data-camview]')].map((e) => e.getBoundingClientRect().height));
          const camTops = new Set([...document.querySelectorAll('[data-camview]')].map((e) => Math.round(e.getBoundingClientRect().top))).size;
          const bad = [];
          for (const sel of ['.subtitle', '#difficulty-desc', '.stand-hint', '#privacy', '#privacy-voice', '#band-note', '.camview-row']) {
            const el = document.querySelector(sel);
            if (!el || el.closest('[hidden]')) continue;
            const chars = [];
            const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
            for (let n = w.nextNode(); n; n = w.nextNode()) {
              const t = n.textContent;
              for (let i = 0; i < t.length; i++) {
                const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1);
                const rc = r.getClientRects()[0];
                chars.push({ ch: t[i], top: rc ? rc.top : NaN, el: n.parentElement });
              }
            }
            let last = NaN, prev = '', prevEl = null;
            for (const c of chars) {
              if (/\s/.test(c.ch) || Number.isNaN(c.top)) { prev = c.ch; prevEl = c.el; continue; }
              if (!Number.isNaN(last) && c.top > last + 2 && !/\s/.test(prev) && c.el === prevEl) bad.push(`${sel}:${prev}|${c.ch}`);
              last = c.top; prev = c.ch; prevEl = c.el;
            }
          }
          return {
            scrollH: sc.scrollHeight, clientH: sc.clientHeight, docH: document.documentElement.scrollHeight, winH: innerHeight,
            top: Math.min(...kids.map((r) => r.top)), bottom: Math.max(...kids.map((r) => r.bottom)),
            oneLine: new Set(tops).size === 1, minH: Math.min(...hs), maxRight: Math.max(...rights), winW: innerWidth, bad, camH, camOneLine: camTops === 1,
          };
        });
        const ok = m.scrollH <= m.clientH && m.docH <= m.winH && m.top >= 0 && m.bottom <= m.winH && m.oneLine && m.minH >= 56 && m.maxRight <= m.winW && m.bad.length === 0 && m.camH >= 52 && m.camOneLine;
        fit.push({ size: `${size.width}x${size.height}`, band, d, ok, bottom: Math.round(m.bottom), winH: m.winH, oneLine: m.oneLine, minH: Math.round(m.minH), camH: Math.round(m.camH), camOneLine: m.camOneLine, bad: m.bad });
      }
      await page.click('[data-band="5-6"]');
      await page.click('[data-difficulty="hard"]');
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${OUT}/new-start-${size.width}x${size.height}.png` });
    }
    await ctx.close();
    fs.writeFileSync(path.join(OUT, 'start-fit.json'), JSON.stringify(fit, null, 1));
    const fails = fit.filter((f) => !f.ok);
    console.log(`start-fit: ${fit.length - fails.length}/${fit.length} ok`);
    for (const f of fails) console.log('FAIL', JSON.stringify(f));
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
