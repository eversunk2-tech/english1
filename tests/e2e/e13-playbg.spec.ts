import { expect, test, type Page } from '@playwright/test';
import { CAMERA_TEST_TIMEOUT_MS, clickAt, state, step, stepUntil, watchPage } from './helpers.ts';

// E13(v11c, spec 20.9): 놀이 배경 10장면 + 장면이 살아나기

const spotCount = (page: Page): Promise<number> => page.locator('#play-bg [data-spot]').count();
const onCount = (page: Page): Promise<number> => page.locator('#play-bg [data-spot][data-on]').count();

async function toHandcheck(page: Page): Promise<void> {
  await page.click('#btn-touch');
  await expect.poll(async () => (await state(page)).screen).toBe('handcheck');
}

async function startFromHandcheck(page: Page): Promise<void> {
  await page.click('#start-card');
  await step(page, 3100);
  expect((await state(page)).screen).toBe('playing');
}

/** 결과 화면이 스크롤 없이 한 화면에 들어오는가 */
async function expectNoScroll(page: Page, tag: string): Promise<void> {
  const fit = await page.evaluate(() => {
    const scr = document.querySelector('.screen-result') as HTMLElement;
    return { doc: document.documentElement.scrollHeight, win: innerHeight, sh: scr.scrollHeight, ch: scr.clientHeight, sw: document.documentElement.scrollWidth, ww: innerWidth };
  });
  expect(fit.doc, `${tag} ${JSON.stringify(fit)}`).toBeLessThanOrEqual(fit.win);
  expect(fit.sh, `${tag} ${JSON.stringify(fit)}`).toBeLessThanOrEqual(fit.ch);
  expect(fit.sw, `${tag} ${JSON.stringify(fit)}`).toBeLessThanOrEqual(fit.ww);
}

/** 터치 모드 한 판: miss에 든 문제는 놓치고, 나머지는 정답. 정답마다 켜짐(250ms 뒤)·자리 수(H2)를 확인 */
async function playGame(page: Page, touch: boolean, miss: number[], wrongAt: number | null): Promise<void> {
  for (let q = 1; q <= 10; q++) {
    if (miss.includes(q)) {
      const before = await onCount(page);
      await stepUntil(page, (s) => s.question === q && s.phase === 'falling');
      await stepUntil(page, (s) => s.question > q || s.screen === 'result', { chunk: 200 });
      await step(page, 400);
      expect(await onCount(page), `q${q} 놓침 → 그대로`).toBe(before);
      continue;
    }
    const s = await stepUntil(page, (st) => st.question === q && st.phase === 'falling' && st.cards.some((c) => c.correct && c.grabbable && c.rect.y > st.bandH + 20));
    if (q === wrongAt) {
      const s2 = await stepUntil(page, (st) => st.cards.some((c) => !c.correct && c.grabbable && c.rect.y > st.bandH + 10));
      const w = s2.cards.find((c) => !c.correct && c.grabbable && c.rect.y > s.bandH + 10)!;
      const before = await onCount(page);
      await clickAt(page, w.rect.x + w.rect.w / 2, w.rect.y + w.rect.h / 2, touch);
      await step(page, 400);
      expect(await onCount(page), `q${q} 오답 → 그대로`).toBe(before);
    }
    const st = await state(page);
    const c = st.cards.find((x) => x.correct)!;
    const before = await onCount(page);
    await clickAt(page, c.rect.x + c.rect.w / 2, c.rect.y + c.rect.h / 2, touch);
    expect((await state(page)).phase).toBe('correct');
    // 정답 순간에는 아직(250ms 뒤 시작), 새 그림 0개(자리 수 그대로 10)
    expect(await onCount(page)).toBe(before);
    await step(page, 300);
    expect(await onCount(page), `q${q} 정답 300ms 뒤`).toBe(before + 1);
    expect(await spotCount(page)).toBe(10);
    expect((await state(page)).bg.lit).toBe(before + 1);
    await step(page, 1300);
  }
}

test('E13 ① 터치 한 판: 손 확인부터 장면·자리 10개(꺼짐), 정답마다 하나씩 켜짐(H2·H6), 오답·놓침은 그대로 ⑥ 같은 출처만', async ({ page, baseURL }, info) => {
  const touch = info.project.use.hasTouch === true;
  const w = watchPage(page, new URL(baseURL!).origin);
  await page.goto('./?input=pointer&seed=7&test=1&clock=manual');
  await toHandcheck(page);
  await expect(page.locator('#play-bg')).toBeVisible();
  expect(await spotCount(page)).toBe(10);
  expect(await onCount(page)).toBe(0);
  const s0 = await state(page);
  expect(s0.bg.lit).toBe(0);
  expect(s0.bg.scene).not.toBe(null);
  // 그림 속 글자 없음, 배경은 화면 읽기에서 숨김
  expect(await page.locator('#play-bg text').count()).toBe(0);
  await expect(page.locator('#play-bg')).toHaveAttribute('aria-hidden', 'true');
  await startFromHandcheck(page);
  // 놀이 중에도 같은 장면, 움직이는 것 하나
  expect((await state(page)).bg.scene).toBe(s0.bg.scene);
  await expect(page.locator('#play-bg .pb-mover')).toHaveCount(1);
  await playGame(page, touch, [], 2);
  const s = await stepUntil(page, (st) => st.screen === 'result');
  expect(s.bg.lit).toBe(10);
  expect(await onCount(page)).toBe(10);
  await expect(page.locator('#bg-done-count')).toHaveText('10 / 10');
  // 결과 화면에서는 놀이 배경을 그리지 않음(축소판만)
  await expect(page.locator('#play-bg')).toBeHidden();
  expect(w.external).toEqual([]);
  expect(w.errors).toEqual([]);
});

test('E13 ② 결과 축소판 글자 n / 10 = 맞힌 문제 수, 화면 4종 스크롤 없음', async ({ page }, info) => {
  const touch = info.project.use.hasTouch === true;
  const sizes: (null | { width: number; height: number })[] = [null];
  // 화면 4종: 세 프로젝트 + 768×1024(작은 가로 프로젝트에서 함께)
  if (info.project.name === 'small-landscape') sizes.push({ width: 768, height: 1024 });
  for (const sz of sizes) {
    if (sz) await page.setViewportSize(sz);
    await page.goto('./?input=pointer&seed=11&test=1&clock=manual');
    await toHandcheck(page);
    await startFromHandcheck(page);
    await playGame(page, touch, [3, 7], null);
    const s = await stepUntil(page, (st) => st.screen === 'result');
    const correct = s.results.filter((r) => r.mark !== 'miss').length;
    expect(correct).toBe(8);
    expect(s.bg.lit).toBe(correct);
    await expect(page.locator('#bg-done')).toBeVisible();
    await expect(page.locator('#bg-done')).toContainText('오늘 완성한 그림');
    await expect(page.locator('#bg-done-count')).toHaveText(`${correct} / 10`);
    await expect(page.locator('#result-correct')).toContainText(`${correct} / 10`);
    // 축소판 = 놀이 영역만 k배(가로 0.15, 세로 0.17)
    const vp = s.viewport;
    const k = vp.H > vp.W ? 0.17 : 0.15;
    const box = await page.locator('#bg-done .bg-thumb svg').boundingBox();
    expect(Math.abs(box!.width - vp.W * k)).toBeLessThanOrEqual(1);
    expect(Math.abs(box!.height - (vp.H - s.bandH) * k)).toBeLessThanOrEqual(1);
    await expectNoScroll(page, `${vp.W}x${vp.H}`);
  }
});

test('E13 ②-2 정답 직후 일시정지 → 일시정지 중엔 안 켜지고, 놀이로 돌아오면 켜짐(맞힌 수 = 켜진 수)', async ({ page }, info) => {
  const touch = info.project.use.hasTouch === true;
  await page.goto('./?input=pointer&seed=5&test=1&clock=manual');
  await toHandcheck(page);
  await startFromHandcheck(page);
  const s = await stepUntil(page, (st) => st.question === 1 && st.phase === 'falling' && st.cards.some((c) => c.correct && c.grabbable && c.rect.y > st.bandH + 20));
  const c = s.cards.find((x) => x.correct)!;
  await clickAt(page, c.rect.x + c.rect.w / 2, c.rect.y + c.rect.h / 2, touch);
  expect((await state(page)).phase).toBe('correct');
  await page.click('#pause-btn');
  await expect.poll(async () => (await state(page)).screen).toBe('paused');
  await step(page, 600);
  expect(await onCount(page), '일시정지 중 안 켜짐').toBe(0);
  await page.click('#btn-resume');
  await step(page, 3100);
  expect((await state(page)).screen).toBe('playing');
  expect(await onCount(page), '놀이로 돌아오면 켜짐').toBe(1);
  expect((await state(page)).bg.lit).toBe(1);
});

test('E13 ③ 장면 더미: seed 없이 3판 → 3장면 모두 다름·catchword.sceneBag i = 3, ?seed=면 저장 안 함, ?scene=garden 고정', async ({ page }) => {
  await page.goto('./?input=pointer&test=1&clock=manual');
  const scenes: string[] = [];
  for (let g = 0; g < 3; g++) {
    await toHandcheck(page);
    scenes.push((await state(page)).bg.scene!);
    await startFromHandcheck(page);
    expect((await state(page)).bg.scene).toBe(scenes[g]);
    // 일시정지: 움직이는 것 멈춤, 장면 그대로
    await page.click('#pause-btn');
    expect((await state(page)).screen).toBe('paused');
    expect(await page.locator('#play-bg .pb-mover').evaluate((el) => getComputedStyle(el).animationPlayState)).toBe('paused');
    expect((await state(page)).bg.scene).toBe(scenes[g]);
    await page.click('#btn-home');
    await expect.poll(async () => (await state(page)).screen).toBe('start');
  }
  expect(new Set(scenes).size).toBe(3);
  const bag = JSON.parse((await page.evaluate(() => localStorage.getItem('catchword.sceneBag')))!);
  expect(bag.v).toBe(1);
  expect(bag.i).toBe(3);
  expect(bag.order.slice(0, 3)).toEqual(scenes);
  expect(new Set(bag.order).size).toBe(10);

  // ?seed=: 저장하지 않는다(있던 값도 그대로)
  await page.evaluate(() => localStorage.removeItem('catchword.sceneBag'));
  await page.goto('./?input=pointer&seed=7&test=1&clock=manual');
  await toHandcheck(page);
  expect((await state(page)).bg.scene).not.toBe(null);
  expect(await page.evaluate(() => localStorage.getItem('catchword.sceneBag'))).toBe(null);

  // ?test=1&scene=garden → garden(저장 안 함)
  await page.goto('./?input=pointer&test=1&clock=manual&scene=garden');
  await toHandcheck(page);
  expect((await state(page)).bg.scene).toBe('garden');
  expect(await page.evaluate(() => localStorage.getItem('catchword.sceneBag'))).toBe(null);
});

test.describe('E13 ④ 움직임 줄이기', () => {
  test.use({ reducedMotion: 'reduce' });
  test('움직이는 것 animation-name none, 켜짐 transition 없음', async ({ page }) => {
    await page.goto('./?input=pointer&seed=7&test=1&clock=manual');
    await toHandcheck(page);
    const cs = await page.evaluate(() => {
      const m = getComputedStyle(document.querySelector('#play-bg .pb-mover')!);
      const on = getComputedStyle(document.querySelector('#play-bg .pb-on')!);
      return { anim: m.animationName, dur: on.transitionDuration };
    });
    expect(cs.anim).toBe('none');
    expect(cs.dur.split(',').every((d) => parseFloat(d) === 0)).toBe(true);
  });
});

test('E13 ④-2 보통 움직임: 움직이는 것 애니메이션, 켜짐 300ms 투명도', async ({ page }) => {
  await page.goto('./?input=pointer&seed=7&test=1&clock=manual&scene=fairground');
  await toHandcheck(page);
  const cs = await page.evaluate(() => {
    const m = getComputedStyle(document.querySelector('#play-bg .pb-mover')!);
    const on = getComputedStyle(document.querySelector('#play-bg .pb-on')!);
    return { anim: m.animationName, dur: m.animationDuration, tp: on.transitionProperty, td: on.transitionDuration };
  });
  expect(cs.anim).toBe('pb-spin');
  expect(cs.dur).toBe('180s');
  expect(cs.tp).toBe('opacity');
  expect(cs.td).toBe('0.3s');
});

test.describe('E13 ⑤ 가짜 카메라', () => {
  test.use({ permissions: ['camera'] });

  async function camHandcheck(page: Page, camview: string): Promise<void> {
    await page.goto(`./?test=1&camview=${camview}`);
    await page.click('#btn-camera');
    await expect.poll(async () => page.evaluate(() => window.__eg?.state().screen), { timeout: 30_000 }).toBe('handcheck');
  }

  test('크게 → #play-bg 안 보임, 숨기기·작게 → 보임', async ({ page }) => {
    test.setTimeout(CAMERA_TEST_TIMEOUT_MS * 2);
    await camHandcheck(page, 'large');
    await expect(page.locator('#play-bg')).toBeHidden();
    await camHandcheck(page, 'hidden');
    await expect(page.locator('#play-bg')).toBeVisible();
    expect(await spotCount(page)).toBe(10);
    await camHandcheck(page, 'small');
    await expect(page.locator('#play-bg')).toBeVisible();
    // 층: 바탕(#camera-dim) ≤ #play-bg < 작은 창 < 카드
    const z = await page.evaluate(() => ['camera-dim', 'play-bg', 'camera-video', 'stage'].map((id) => Number(getComputedStyle(document.getElementById(id)!).zIndex)));
    expect(z[1]!).toBeGreaterThanOrEqual(z[0]!);
    expect(z[2]!).toBeGreaterThan(z[1]!);
    expect(z[3]!).toBeGreaterThan(z[2]!);
  });
  test('크게 한 판 → 결과에 축소판·문구 없음, 작게·숨기기 → 있음', async ({ page }) => {
    test.setTimeout(CAMERA_TEST_TIMEOUT_MS * 3);
    for (const [cv, shown] of [['large', false], ['small', true], ['hidden', true]] as const) {
      await page.goto(`./?test=1&clock=manual&seed=3&camview=${cv}`);
      await page.click('#btn-camera');
      await expect.poll(async () => page.evaluate(() => window.__eg?.state().screen), { timeout: 30_000 }).toBe('handcheck');
      await page.click('#start-card');
      await step(page, 3100);
      // 가짜 카메라엔 손이 없다 — 문제를 모두 놓치며(맞힌 0개) 끝까지 간다. 3초마다 자동 멈춤이 걸리면 [계속하기]로 이어 간다.
      await stepUntil(page, (st) => st.screen === 'result', {
        chunk: 200,
        maxMs: 120_000,
        between: async () => {
          if ((await state(page)).screen !== 'paused') return;
          await page.click('#btn-resume');
          await step(page, 3100);
        },
      });
      await expect(page.locator('#result-correct')).toBeVisible();
      if (shown) {
        await expect(page.locator('#bg-done')).toBeVisible();
        await expect(page.locator('#bg-done')).toContainText('오늘 완성한 그림');
        await expect(page.locator('#bg-done-count')).toHaveText('0 / 10');
      } else {
        await expect(page.locator('#bg-done')).toHaveCount(0);
        await expect(page.locator('#bg-done-count')).toHaveCount(0);
        await expect(page.locator('.screen-result')).not.toContainText('오늘 완성한 그림');
        await expectNoScroll(page, 'large');
      }
    }
  });
});
