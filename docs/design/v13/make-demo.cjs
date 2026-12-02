/*
 * demo.html 만들기(Plan, 2026-12-02): 지금 빌드의 시작 화면 DOM(스크립트 없이) + 빌드 CSS + v13.css + mock-v13.js를
 * 한 파일에 담는다. file://로 열면 외부 요청 0으로 움직임이 재생된다(고르기 칸·버튼 눌러 보기 가능, 게임은 시작 안 함).
 * 사용: V13_BASE=http://127.0.0.1:4213/english1/ V13_DIST=<scratch>/dist node docs/design/v13/make-demo.cjs
 */
const path = require('node:path');
const fs = require('node:fs');
const ROOT = path.resolve(__dirname, '../../..');
const { chromium } = require(path.join(ROOT, 'node_modules/@playwright/test'));
const BASE = process.env.V13_BASE || 'http://127.0.0.1:4213/english1/';
const DIST = process.env.V13_DIST;

(async () => {
  const cssFile = fs.readdirSync(path.join(DIST, 'assets')).find((f) => f.endsWith('.css'));
  const appCss = fs.readFileSync(path.join(DIST, 'assets', cssFile), 'utf8');
  const v13Css = fs.readFileSync(path.join(__dirname, 'v13.css'), 'utf8');
  const mock = fs.readFileSync(path.join(__dirname, 'mock-v13.js'), 'utf8');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1180, height: 820 } });
  await page.goto(`${BASE}?test=1&input=pointer&difficulty=normal`);
  await page.waitForSelector('.screen-start');
  const screens = await page.evaluate(() => {
    const s = document.getElementById('screens');
    return { cls: s.className, html: s.innerHTML };
  });
  await browser.close();
  const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>v13 시작 화면 움직임 시안</title>
<style>${appCss}</style>
<style id="v13-css">${v13Css}</style>
<style>
  #demo-bar { position: fixed; right: 12px; bottom: 12px; z-index: 99; display: flex; flex-wrap: wrap; gap: 6px; max-width: 520px; justify-content: flex-end;
    padding: 8px; border: 2px solid #141414; border-radius: 10px; background: #fffdf7; font: 700 13px system-ui, sans-serif; }
  #demo-bar button { font: inherit; padding: 6px 10px; border: 2px solid #141414; border-radius: 8px; background: #fff; cursor: pointer; }
  #demo-bar button[aria-pressed='true'] { background: #141414; color: #fff; }
  #demo-bar span { align-self: center; color: #4a443c; }
</style>
</head>
<body>
<div id="app" data-mode="pointer" data-screen="start" data-camview="small">
  <div id="screens" class="${screens.cls}"></div>
</div>
<div id="demo-bar" aria-label="시안 조작">
  <span>시안 조작 —</span>
  <button type="button" id="d-full">첫 진입 다시 재생</button>
  <button type="button" id="d-short">두 번째부터(짧게)</button>
  <button type="button" id="d-off" aria-pressed="false">지금 모습(v13 끄기)</button>
  <span id="d-state"></span>
</div>
<script>${mock}</script>
<script>
(() => {
  // 시작 화면 DOM을 넣는다(넣는 순간 mock이 제목을 나누고 첫 진입 연출을 붙인다)
  const tpl = document.createElement('template');
  tpl.innerHTML = ${JSON.stringify(screens.html)};
  document.getElementById('screens').append(tpl.content);
  // 시안용: 고르기 칸 누르면 같은 줄에서 하나만 고른다(게임은 시작하지 않음)
  document.addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest('.seg') : null;
    if (!b) return;
    for (const x of b.parentElement.querySelectorAll('.seg')) x.setAttribute('aria-pressed', String(x === b));
    if (b.dataset.difficulty) {
      const desc = { easy: '천천히 떨어져요. 처음 하는 친구에게 좋아요.', normal: '조금 빨라요. 5~6학년 단어가 2개 섞여 나와요.', hard: '빠르고 헷갈려요. 5~6학년 단어가 4개 나와요!', veryhard: '중학·심화 단어가 아주 빠르게! 최고의 도전!' }[b.dataset.difficulty];
      const el = document.getElementById('difficulty-desc');
      el.replaceChildren(...desc.split(/(\\s+)/).filter(Boolean).map((w) => { if (/^\\s+$/.test(w)) return document.createTextNode(w); const s = document.createElement('span'); s.className = 'kw'; s.textContent = w; return s; }));
      document.getElementById('band-row').classList.toggle('dimmed', b.dataset.difficulty === 'veryhard');
      document.getElementById('band-note').hidden = b.dataset.difficulty !== 'veryhard';
    }
  });
  const css = document.getElementById('v13-css');
  const off = document.getElementById('d-off');
  document.getElementById('d-full').onclick = () => { css.disabled = false; off.setAttribute('aria-pressed', 'false'); window.__v13.replay('intro-full'); };
  document.getElementById('d-short').onclick = () => { css.disabled = false; off.setAttribute('aria-pressed', 'false'); window.__v13.replay('intro-short'); };
  off.onclick = () => { css.disabled = !css.disabled; off.setAttribute('aria-pressed', String(css.disabled)); };
  const st = document.getElementById('d-state');
  setInterval(() => {
    const sc = document.querySelector('.screen-start');
    st.textContent = matchMedia('(prefers-reduced-motion: reduce)').matches ? '움직임 줄이기 켜짐' : sc && sc.hasAttribute('data-rest') ? '쉬는 중(누르면 다시 5초)' : '움직임 창 5초';
  }, 250);
})();
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(__dirname, 'demo.html'), html);
  console.log('demo.html', html.length);
})();
