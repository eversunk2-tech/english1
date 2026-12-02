import { expect, test, type Page } from '@playwright/test';
import { clickAt, startTouchGame, step, stepUntil, watchPage } from './helpers.ts';

// E14(v13 움직임, spec 22.9): ?test=1&motion=1에서 첫 진입·움직이는 속성·끝 모습·0ms 입력·고른 칸·누름·움직임 창·다시 들어오기·겨냥 고리·움직임 줄이기·외부 요청 0

const MOTION = './?test=1&motion=1';

/** 지금 도는 v13 애니메이션(이름이 v13-로 시작) */
async function v13Anims(page: Page): Promise<{ name: string; state: string; props: string[] }[]> {
  return page.evaluate(() =>
    document
      .getAnimations()
      .filter((a) => a instanceof CSSAnimation && a.animationName.startsWith('v13-'))
      .map((a) => {
        const props = new Set<string>();
        for (const k of (a.effect as KeyframeEffect).getKeyframes()) for (const p of Object.keys(k)) props.add(p);
        return { name: (a as CSSAnimation).animationName, state: a.playState, props: [...props] };
      }),
  );
}

/** 시작 화면 자식·난이도 칸·#btn-camera 사각형 */
async function startRects(page: Page): Promise<Record<string, number[]>> {
  return page.evaluate(() => {
    const out: Record<string, number[]> = {};
    const r = (k: string, el: Element): void => {
      const b = el.getBoundingClientRect();
      out[k] = [b.x, b.y, b.width, b.height];
    };
    const sc = document.querySelector('.screen-start')!;
    [...sc.children].forEach((c, i) => r(`child${i}.${c.className}`, c));
    for (const d of document.querySelectorAll('[data-difficulty]')) r(`diff-${(d as HTMLElement).dataset.difficulty}`, d);
    r('btn-camera', document.getElementById('btn-camera')!);
    return out;
  });
}

/** 터치 모드 Easy 한 판을 정답만 눌러 결과 화면까지 */
async function playToResult(page: Page, touch: boolean): Promise<void> {
  for (let q = 1; q <= 10; q++) {
    const s = await stepUntil(page, (st) => st.question === q && st.phase === 'falling' && st.cards.some((c) => c.correct && c.grabbable && c.rect.y > st.bandH + 20));
    const c = s.cards.find((x) => x.correct)!;
    await clickAt(page, c.rect.x + c.rect.w / 2, c.rect.y + c.rect.h / 2, touch);
    await step(page, 1600);
  }
  await stepUntil(page, (st) => st.screen === 'result');
}

test('E14 ①②④⑪ 첫 진입: 제목 글자 나눔·장식 카드, 움직이는 속성은 transform·opacity뿐, 연출 중에도 바로 누를 수 있음, 외부 요청 0', async ({ page, baseURL }) => {
  const w = watchPage(page, new URL(baseURL!).origin);
  await page.goto(MOTION);
  await page.waitForSelector('.screen-start');
  // ④ 연출 중(페이지가 뜬 바로 뒤)에도 누를 수 있다
  const pressed = await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('[data-difficulty="hard"]')!;
    el.click();
    return el.getAttribute('aria-pressed');
  });
  expect(pressed).toBe('true');
  // ① 첫 진입 모양
  await expect(page.locator('.screen-start')).toHaveClass(/\bintro-full\b/);
  await expect(page.locator('h1')).toHaveAttribute('aria-label', 'Catch the Word!');
  await expect(page.locator('h1')).toHaveText('Catch the Word!');
  expect(await page.locator('.title .ch').count()).toBe(13);
  await expect(page.locator('.start-deco')).toHaveAttribute('aria-hidden', 'true');
  expect(await page.locator('.start-deco .dc').count()).toBe(4);
  expect(await page.evaluate(() => document.querySelector('.screen-start')!.firstElementChild!.classList.contains('start-deco'))).toBe(true);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.start-deco')!).pointerEvents)).toBe('none');
  // ② 움직이는 속성: 첫 진입 + 고른 칸 고리·별 + 설명 밀림
  const anims = await v13Anims(page);
  expect(anims.length).toBeGreaterThan(10);
  const names = new Set(anims.map((a) => a.name));
  for (const n of ['v13-letter-drop', 'v13-letter-slam', 'v13-rise', 'v13-card-in', 'v13-circle-in', 'v13-pick-ring', 'v13-star-spin']) expect([...names], n).toContain(n);
  const allowed = new Set(['transform', 'opacity', 'offset', 'computedOffset', 'easing', 'composite']);
  for (const a of anims) for (const p of a.props) expect(allowed.has(p), `${a.name}: ${p}`).toBe(true);
  // ⑪ 외부 요청 0, 오류 0
  await page.waitForTimeout(1200);
  expect(w.external).toEqual([]);
  expect(w.errors).toEqual([]);
});

test('E14 ③ 끝 모습 = 움직임 끔 모습(1180×820·820×1180, 0.5px 안)', async ({ page }) => {
  for (const size of [{ width: 1180, height: 820 }, { width: 820, height: 1180 }]) {
    await page.setViewportSize(size);
    await page.goto('./?test=1');
    await page.waitForSelector('.screen-start');
    expect(await page.evaluate(() => document.getElementById('app')!.dataset.motion)).toBe('off');
    expect(await v13Anims(page)).toEqual([]);
    const off = await startRects(page);
    await page.goto(MOTION);
    await page.waitForSelector('.screen-start.intro-full');
    expect(await page.evaluate(() => document.getElementById('app')!.dataset.motion)).toBe('on');
    await page.evaluate(() => {
      for (const a of document.getAnimations()) {
        if (a.effect?.getTiming().iterations === Infinity) a.cancel();
        else a.finish();
      }
    });
    const on = await startRects(page);
    expect(Object.keys(on)).toEqual(Object.keys(off));
    for (const k of Object.keys(off)) {
      off[k]!.forEach((v, i) => expect(Math.abs(on[k]![i]! - v), `${size.width}×${size.height} ${k}[${i}] ${on[k]} vs ${off[k]}`).toBeLessThanOrEqual(0.5));
    }
  }
});

test('E14 ⑤ 고른 칸: .just-picked, 칸 사각형 그대로, 420ms 뒤 없음 ⑥ 누름: 닿는 순간 .is-pressed·0.96배, 밖에서 놓으면 튕김 뒤 제자리', async ({ page }) => {
  await page.goto(MOTION);
  await page.waitForSelector('.screen-start');
  await page.evaluate(() => document.querySelector<HTMLElement>('[data-difficulty="normal"]')!.click());
  // 첫 진입 연출(약 1.06초)이 끝난 뒤 — 부모 덩어리가 들어오는 움직임이 재기에 섞이지 않게
  await page.waitForTimeout(1300);
  const hard = page.locator('[data-difficulty="hard"]');
  const before = await hard.evaluate((e) => e.getBoundingClientRect().toJSON());
  const after = await hard.evaluate((e) => {
    (e as HTMLElement).click();
    return { cls: e.classList.contains('just-picked'), r: e.getBoundingClientRect().toJSON() };
  });
  expect(after.cls).toBe(true);
  expect(after.r).toEqual(before);
  await page.waitForTimeout(80);
  expect(await hard.evaluate((e) => e.getBoundingClientRect().toJSON())).toEqual(before);
  await page.waitForTimeout(450);
  expect(await hard.evaluate((e) => e.classList.contains('just-picked'))).toBe(false);

  // ⑥ 누름
  const btn = page.locator('#btn-touch');
  const b = (await btn.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  expect(await btn.evaluate((e) => e.classList.contains('is-pressed'))).toBe(true);
  await page.waitForTimeout(120);
  expect(await btn.evaluate((e) => getComputedStyle(e).transform)).toBe('matrix(0.96, 0, 0, 0.96, 0, 0)');
  await page.mouse.move(5, 5);
  await page.mouse.up();
  expect(await btn.evaluate((e) => ({ p: e.classList.contains('is-pressed'), r: e.classList.contains('is-released') }))).toEqual({ p: false, r: true });
  await page.waitForTimeout(300);
  expect(await btn.evaluate((e) => getComputedStyle(e).transform)).toBe('none');
  // 밖에서 놓았으니 화면은 그대로(클릭 아님)
  await expect(page.locator('.screen-start')).toBeVisible();
});

test('E14 ⑦ 움직임 창: 5초 뒤 쉼(반복 움직임 멈춤), 누르면 다시 살아남', async ({ page }) => {
  await page.clock.install();
  await page.goto(MOTION);
  await page.waitForSelector('.screen-start[data-live]');
  expect(await page.locator('.screen-start').getAttribute('data-rest')).toBeNull();
  await page.clock.runFor(5100);
  await expect(page.locator('.screen-start')).toHaveAttribute('data-rest', '');
  const rest = (await v13Anims(page)).filter((a) => a.name === 'v13-spin' || a.name === 'v13-bob');
  expect(rest.length).toBe(5);
  for (const a of rest) expect(a.state, a.name).toBe('paused');
  await page.locator('.subtitle').click();
  expect(await page.locator('.screen-start').getAttribute('data-rest')).toBeNull();
  expect(await page.locator('.screen-start').getAttribute('data-live')).toBe('');
  const live = (await v13Anims(page)).filter((a) => a.name === 'v13-spin' || a.name === 'v13-bob');
  for (const a of live) expect(a.state, a.name).toBe('running');
});

test('E14 ⑧ 다시 들어오기: 결과 → 처음으로는 짧은 연출(intro-short)', async ({ page }, info) => {
  test.setTimeout(120_000);
  const touch = info.project.use.hasTouch === true;
  await page.goto('./?input=pointer&seed=7&test=1&clock=manual&difficulty=easy&motion=1');
  await page.waitForSelector('.screen-start.intro-full');
  await startTouchGame(page);
  await playToResult(page, touch);
  await page.click('#btn-home');
  await page.waitForSelector('.screen-start');
  await expect(page.locator('.screen-start')).toHaveClass(/\bintro-short\b/);
  await expect(page.locator('.screen-start')).not.toHaveClass(/\bintro-full\b/);
});

/** #btn-again::after에 도는 sheen 애니메이션 수 */
const sheenCount = (page: Page): Promise<number> =>
  page.evaluate(() => document.getAnimations().filter((a) => a instanceof CSSAnimation && a.animationName === 'sheen' && (a.effect as KeyframeEffect).target?.id === 'btn-again').length);

test('E14 ⑧b 결과 화면 흐르는 빛: 5초 뒤 멈춤, 누르면 다시 움직임', async ({ page }, info) => {
  test.setTimeout(120_000);
  const touch = info.project.use.hasTouch === true;
  await page.goto('./?input=pointer&seed=7&test=1&clock=manual&difficulty=easy&motion=1');
  await page.waitForSelector('.screen-start');
  await startTouchGame(page);
  await playToResult(page, touch);
  await expect(page.locator('.screen-result')).toHaveAttribute('data-live', '');
  expect(await sheenCount(page)).toBe(1);
  await page.waitForTimeout(5300);
  await expect(page.locator('.screen-result')).toHaveAttribute('data-rest', '');
  expect(await sheenCount(page)).toBe(0);
  await page.locator('.result-table-wrap').click();
  expect(await page.locator('.screen-result').getAttribute('data-rest')).toBeNull();
  expect(await sheenCount(page)).toBe(1);
});

test('E14 ⑧c 움직임 줄이기: 결과 화면 흐르는 빛 0, 움직임 창 없음', async ({ page }, info) => {
  test.setTimeout(120_000);
  const touch = info.project.use.hasTouch === true;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./?input=pointer&seed=7&test=1&clock=manual&difficulty=easy&motion=1');
  await page.waitForSelector('.screen-start');
  await startTouchGame(page);
  await playToResult(page, touch);
  expect(await page.locator('.screen-result').getAttribute('data-live')).toBeNull();
  expect(await sheenCount(page)).toBe(0);
});

test('E14 ⑨ 겨냥 고리: 카드 사각형은 그대로, ::after가 보임', async ({ page }) => {
  await page.goto('./?input=pointer&test=1&motion=1');
  await page.click('#btn-touch');
  const card = page.locator('.grab-card');
  await expect(card).toBeVisible();
  await page.waitForTimeout(300);
  const r0 = await card.evaluate((e) => e.getBoundingClientRect().toJSON());
  expect(await card.evaluate((e) => getComputedStyle(e, '::after').opacity)).toBe('0');
  await card.evaluate((e) => e.classList.add('aimed'));
  await page.waitForTimeout(300);
  expect(await card.evaluate((e) => e.getBoundingClientRect().toJSON())).toEqual(r0);
  expect(await card.evaluate((e) => getComputedStyle(e, '::after').opacity)).toBe('1');
});

test('E14 ⑩ 움직임 줄이기: 연출·움직임 창 없음, v13 애니메이션 0, 눌러도 transform 없음(상태는 보임)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(MOTION);
  await page.waitForSelector('.screen-start');
  const sc = page.locator('.screen-start');
  await expect(sc).not.toHaveClass(/intro-/);
  expect(await sc.getAttribute('data-live')).toBeNull();
  await page.click('[data-difficulty="hard"]');
  await expect(page.locator('[data-difficulty="hard"]')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.locator('[data-difficulty="hard"]').evaluate((e) => e.classList.contains('just-picked'))).toBe(false);
  expect(await v13Anims(page)).toEqual([]);
  const btn = page.locator('#btn-touch');
  const b = (await btn.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  expect(await btn.evaluate((e) => e.classList.contains('is-pressed'))).toBe(true);
  expect(await btn.evaluate((e) => getComputedStyle(e).transform)).toBe('none');
  // 눌린 그늘(상태)은 보인다
  expect(await btn.evaluate((e) => getComputedStyle(e).boxShadow)).toContain('inset');
  await page.mouse.move(5, 5);
  await page.mouse.up();
  expect(await btn.evaluate((e) => e.classList.contains('is-released'))).toBe(false);
  expect(await v13Anims(page)).toEqual([]);
});
