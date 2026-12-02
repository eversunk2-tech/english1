/*
 * v13 시안 찍기(Plan, 2026-12-02). 지금 빌드(HEAD 3fc4e22)를 scratchpad에 따로 빌드해 띄운 뒤:
 *   now : 지금 모습(시작 화면, 버튼 보통·올림·누름)
 *   new : v13.css + mock-v13.js를 addInitScript로 덧씌운 모습
 *         - 첫 진입 연출 프레임(0·150·300·450·600·800·1000·1400ms) — 애니메이션을 그 시각에 세워 찍음(Web Animations currentTime)
 *         - 다시 들어올 때(짧은 연출) 프레임, 버튼 보통·올림·누름·놓은 뒤 100ms·고른 칸 바뀜 100ms
 *         - 손 확인·결과·일시정지 들어오기 프레임
 *         - 시작 화면 4종 × 학년 3 × 난이도 4가 스크롤 없이 들어가는지(E6와 같은 재기) → new/start-fit.json
 *   video: 1180×820 실제 재생 녹화(webm) → ffmpeg로 gif·mp4
 * 쓰는 법(프로젝트 루트에서):
 *   npx vite build --outDir <scratch>/dist && node scripts/serve-dist.mjs --dir <scratch>/dist --prefix /english1/ --port 4213
 *   V13_BASE=http://127.0.0.1:4213/english1/ V13_TMP=<scratch> node docs/design/v13/capture.cjs now|new|video
 */
const path = require('node:path');
const fs = require('node:fs');
const ROOT = path.resolve(__dirname, '../../..');
const { chromium } = require(path.join(ROOT, 'node_modules/@playwright/test'));
const mode = process.argv[2] || 'new';
const BASE = process.env.V13_BASE || 'http://127.0.0.1:4213/english1/';
const CSS = fs.readFileSync(path.join(__dirname, 'v13.css'), 'utf8');
const MOCK = fs.readFileSync(path.join(__dirname, 'mock-v13.js'), 'utf8');
const SHOTS = path.join(__dirname, 'shots');
fs.mkdirSync(SHOTS, { recursive: true });
const STILL = '#btn-camera::after,#btn-again::after{animation:none!important;left:-45%!important}';

async function dressNew(ctx) {
  await ctx.addInitScript(MOCK);
  await ctx.addInitScript((css) => {
    const add = () => {
      const s = document.createElement('style');
      s.id = 'v13-css';
      s.textContent = css;
      document.head.append(s);
    };
    if (document.head) add();
    else document.addEventListener('DOMContentLoaded', add);
  }, CSS);
}

const SIZES = [
  { name: 'land', width: 1180, height: 820 },
  { name: 'port', width: 820, height: 1180 },
];

async function buttonStates(page, prefix) {
  // 보통 · 올림 · 누름 · (new만) 놓은 뒤 100ms · 고른 칸 바뀜 100ms
  const area = async () => {
    const a = await page.locator('.start-actions').boundingBox();
    const d = await page.locator('#difficulty-row').boundingBox();
    const x = Math.min(a.x, d.x) - 16;
    const y = d.y - 16;
    return { x, y, width: Math.max(a.x + a.width, d.x + d.width) - x + 16, height: a.y + a.height - y + 16 };
  };
  await page.mouse.move(5, 5);
  await page.waitForTimeout(400);
  const clip = await area();
  await page.screenshot({ path: `${SHOTS}/${prefix}-btn-0-normal.png`, clip });
  const cam = await page.locator('#btn-camera').boundingBox();
  await page.mouse.move(cam.x + cam.width / 2, cam.y + cam.height / 2);
  await page.waitForTimeout(160);
  await page.screenshot({ path: `${SHOTS}/${prefix}-btn-1-hover.png`, clip });
  await page.mouse.down();
  await page.waitForTimeout(90);
  await page.screenshot({ path: `${SHOTS}/${prefix}-btn-2-press.png`, clip });
  // 놓기: 실제 click은 다음 화면으로 넘어가므로, 놓는 순간은 pointerup만 흉내(버튼 밖에서 놓음)
  await page.mouse.move(5, 5);
  await page.mouse.up();
  await page.evaluate(() => window.dispatchEvent(new PointerEvent('pointerup')));
  await page.waitForTimeout(100);
  await page.screenshot({ path: `${SHOTS}/${prefix}-btn-3-release100.png`, clip });
  await page.waitForTimeout(400);
  // 고르기 칸 올림(Hard)
  const hard = await page.locator('[data-difficulty="hard"]').boundingBox();
  await page.mouse.move(hard.x + hard.width / 2, hard.y + hard.height / 2);
  await page.waitForTimeout(260);
  await page.screenshot({ path: `${SHOTS}/${prefix}-btn-4-seg-hover.png`, clip });
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForTimeout(110);
  await page.screenshot({ path: `${SHOTS}/${prefix}-btn-5-seg-pick110.png`, clip });
  await page.mouse.move(5, 5);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${SHOTS}/${prefix}-btn-6-seg-picked.png`, clip });
}

async function fitCheck(page) {
  const out = [];
  for (const size of [{ width: 1024, height: 768 }, { width: 1180, height: 820 }, { width: 768, height: 1024 }, { width: 820, height: 1180 }]) {
    await page.setViewportSize(size);
    for (const band of ['3-4', '5-6', 'all']) {
      for (const d of ['easy', 'normal', 'hard', 'veryhard']) {
        await page.click(`[data-band="${band}"]`);
        await page.click(`[data-difficulty="${d}"]`);
        await page.evaluate(() => window.__v13.freeze(100000));
        const m = await page.evaluate(() => {
          const sc = document.querySelector('.screen-start');
          const kids = [...sc.children].map((c) => c.getBoundingClientRect());
          const tops = [...document.querySelectorAll('[data-difficulty]')].map((e) => Math.round(e.getBoundingClientRect().top));
          const h = Math.min(...[...document.querySelectorAll('[data-difficulty]')].map((e) => e.getBoundingClientRect().height));
          // 제목 글자: 낱말 안에서 줄이 바뀌지 않았는지(같은 낱말의 글자 top이 같음)
          const wordsOk = [...document.querySelectorAll('.title .tw')].every((tw) => { const rs = [...tw.children].map((c) => c.getBoundingClientRect()); const t = rs.map((r) => r.top); return Math.max(...t) - Math.min(...t) < 0.3 * rs[0].height; });
          return {
            ok: sc.scrollHeight <= sc.clientHeight && document.documentElement.scrollHeight <= innerHeight && Math.min(...kids.map((r) => r.top)) >= 0 && Math.max(...kids.map((r) => r.bottom)) <= innerHeight && new Set(tops).size === 1 && h >= 56 && wordsOk,
            oneRow: new Set(tops).size === 1,
            diffH: Math.round(h),
            wordsOk,
            title: document.querySelector('h1.title').textContent,
          };
        });
        out.push({ size: `${size.width}x${size.height}`, band, d, ...m });
      }
    }
  }
  return out;
}

(async () => {
  const browser = await chromium.launch();
  if (mode === 'now') {
    for (const sz of SIZES) {
      const ctx = await browser.newContext({ viewport: { width: sz.width, height: sz.height }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      await page.goto(`${BASE}?test=1&input=pointer`);
      await page.waitForSelector('.screen-start');
      await page.addStyleTag({ content: STILL });
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${SHOTS}/now-start-${sz.name}.png` });
      if (sz.name === 'land') await buttonStates(page, 'now');
      await ctx.close();
    }
  }
  if (mode === 'new') {
    const meta = {};
    for (const sz of SIZES) {
      const ctx = await browser.newContext({ viewport: { width: sz.width, height: sz.height }, deviceScaleFactor: 1 });
      await dressNew(ctx);
      const page = await ctx.newPage();
      await page.goto(`${BASE}?test=1&input=pointer&seed=7&clock=manual&difficulty=normal`);
      await page.waitForSelector('.screen-start.intro-full');
      await page.addStyleTag({ content: STILL });
      for (const t of [0, 150, 300, 450, 600, 800, 1000, 1400]) {
        await page.evaluate(() => window.__v13.replay('intro-full'));
        await page.evaluate((x) => window.__v13.freeze(x), t);
        await page.screenshot({ path: `${SHOTS}/new-intro-${sz.name}-${String(t).padStart(4, '0')}.png` });
      }
      for (const t of [0, 80, 160, 300]) {
        await page.evaluate(() => window.__v13.replay('intro-short'));
        await page.evaluate((x) => window.__v13.freeze(x), t);
        await page.screenshot({ path: `${SHOTS}/new-short-${sz.name}-${String(t).padStart(4, '0')}.png` });
      }
      // 살아 있는 화면(3초 시점)과 쉬는 화면
      await page.evaluate(() => window.__v13.replay('intro-full'));
      await page.evaluate(() => window.__v13.freeze(3000));
      await page.screenshot({ path: `${SHOTS}/new-start-${sz.name}.png` });
      await page.evaluate(() => { for (const a of document.getAnimations()) a.play(); window.__v13.replay('intro-full'); });
      if (sz.name === 'land') {
        await page.waitForTimeout(1500);
        await buttonStates(page, 'new');
      }
      // 손 확인(터치 모드: START 카드) — 들어오기 100ms, 끝, 겨냥(고리 착 조여짐 60ms·끝)
      await page.evaluate(() => window.__v13.freeze(100000));
      await page.click('#btn-camera');
      await page.waitForSelector('.screen-handcheck');
      await page.evaluate(() => window.__v13.freeze(100));
      await page.screenshot({ path: `${SHOTS}/new-handcheck-${sz.name}-0100.png` });
      await page.evaluate(() => window.__v13.freeze(100000));
      await page.evaluate(() => document.querySelector('.grab-card').classList.add('aimed'));
      // 겨냥 고리(::after의 CSS transition)만 60ms에 세운다 — 들어오기 애니메이션은 이미 끝난 상태
      await page.evaluate(() => { for (const a of document.getAnimations()) if (a instanceof CSSTransition) { a.pause(); a.currentTime = 60; } });
      await page.screenshot({ path: `${SHOTS}/new-handcheck-${sz.name}-aim060.png` });
      await page.evaluate(() => window.__v13.freeze(100000));
      await page.screenshot({ path: `${SHOTS}/new-handcheck-${sz.name}-aimed.png` });
      // 놀이 → 일시정지 → 결과(정답만 눌러 끝까지)
      await page.click('#start-card');
      const stepUntil = async (pred, max = 60000) => {
        for (let t = 0; t < max; t += 100) {
          const s = await page.evaluate(() => window.__eg.state());
          if (pred(s)) return s;
          await page.evaluate(() => window.__eg.clock.step(100));
        }
        throw new Error('stepUntil 시간 초과');
      };
      await page.evaluate(() => window.__eg.clock.step(3100));
      await page.click('#pause-btn');
      await page.waitForSelector('.screen-paused');
      await page.evaluate(() => window.__v13.freeze(70));
      await page.screenshot({ path: `${SHOTS}/new-paused-${sz.name}-0070.png` });
      await page.evaluate(() => window.__v13.freeze(100000));
      await page.click('#btn-resume');
      await page.evaluate(() => window.__eg.clock.step(3100));
      for (let q = 1; q <= 10; q++) {
        const s = await stepUntil((st) => st.question === q && st.phase === 'falling' && st.cards.some((c) => c.correct && c.grabbable && c.rect.y > st.bandH + 20));
        const c = s.cards.find((x) => x.correct);
        await page.mouse.click(c.rect.x + c.rect.w / 2, c.rect.y + c.rect.h / 2);
        await page.evaluate(() => window.__eg.clock.step(1600));
      }
      await stepUntil((st) => st.screen === 'result');
      await page.waitForSelector('.screen-result');
      for (const t of [0, 120, 240, 600]) {
        await page.evaluate((x) => window.__v13.freeze(x), t);
        await page.screenshot({ path: `${SHOTS}/new-result-${sz.name}-${String(t).padStart(4, '0')}.png` });
      }
      await ctx.close();
    }
    // 화면 4종 맞춤 재기
    const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 } });
    await dressNew(ctx);
    const page = await ctx.newPage();
    await page.goto(`${BASE}?test=1`);
    await page.waitForSelector('.screen-start.intro-full');
    const fit = await fitCheck(page);
    meta.fit = { pass: fit.filter((f) => f.ok).length, total: fit.length, fail: fit.filter((f) => !f.ok) };
    // 화면 4종 정지 그림
    for (const size of [{ width: 1024, height: 768 }, { width: 768, height: 1024 }]) {
      await page.setViewportSize(size);
      await page.click('[data-band="3-4"]');
      await page.click('[data-difficulty="normal"]');
      await page.evaluate(() => window.__v13.freeze(100000));
      await page.screenshot({ path: `${SHOTS}/new-start-${size.width}x${size.height}.png` });
    }
    // 움직임 줄이기: v13 애니메이션 0개
    const rctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, reducedMotion: 'reduce' });
    await dressNew(rctx);
    const rp = await rctx.newPage();
    await rp.goto(`${BASE}?test=1`);
    await rp.waitForSelector('.screen-start');
    await rp.waitForTimeout(300);
    meta.reduced = await rp.evaluate(() => ({
      classes: document.querySelector('.screen-start').className,
      running: document.getAnimations().map((a) => a.animationName || a.constructor.name),
    }));
    await rp.screenshot({ path: `${SHOTS}/new-start-reduced-land.png` });
    fs.writeFileSync(path.join(__dirname, 'capture-meta.json'), JSON.stringify(meta, null, 2));
    console.log(JSON.stringify({ fit: `${meta.fit.pass}/${meta.fit.total}`, reduced: meta.reduced }, null, 1));
  }
  if (mode === 'video') {
    const tmp = process.env.V13_TMP;
    for (const v of ['now', 'new']) {
      const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, recordVideo: { dir: path.join(tmp, `video-${v}`), size: { width: 1180, height: 820 } } });
      if (v === 'new') await dressNew(ctx);
      const page = await ctx.newPage();
      await page.goto(`${BASE}?test=1&input=pointer&difficulty=normal`);
      await page.waitForSelector('.screen-start');
      await page.waitForTimeout(1800);
      const cam = await page.locator('#btn-camera').boundingBox();
      const touch = await page.locator('#btn-touch').boundingBox();
      const hard = await page.locator('[data-difficulty="hard"]').boundingBox();
      const vh = await page.locator('[data-difficulty="veryhard"]').boundingBox();
      await page.mouse.move(hard.x + hard.width / 2, hard.y + hard.height / 2, { steps: 12 });
      await page.waitForTimeout(400);
      await page.mouse.down(); await page.waitForTimeout(90); await page.mouse.up();
      await page.waitForTimeout(600);
      await page.mouse.move(vh.x + vh.width / 2, vh.y + vh.height / 2, { steps: 8 });
      await page.mouse.down(); await page.waitForTimeout(90); await page.mouse.up();
      await page.waitForTimeout(700);
      await page.mouse.move(touch.x + touch.width / 2, touch.y + touch.height / 2, { steps: 10 });
      await page.waitForTimeout(600);
      await page.mouse.move(cam.x + cam.width / 2, cam.y + cam.height / 2, { steps: 10 });
      await page.waitForTimeout(700);
      await page.mouse.down(); await page.waitForTimeout(160);
      await page.mouse.move(5, 5, { steps: 4 }); await page.mouse.up();
      await page.evaluate(() => window.dispatchEvent(new PointerEvent('pointerup')));
      await page.waitForTimeout(1200);
      await ctx.close();
    }
  }
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
