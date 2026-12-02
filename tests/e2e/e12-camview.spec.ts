import { expect, test, type Page } from '@playwright/test';
import { miniRect } from '../../src/app/camView.ts';
import { CAMERA_TEST_TIMEOUT_MS, expectCameraVideoPlaying, expectDetectCountAbove, state, step } from './helpers.ts';

// E12(v11, spec 19.5): 카메라 화면 작게·크게·숨기기

type Box = { x: number; y: number; w: number; h: number };
const overlap = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

async function boxOf(page: Page, sel: string): Promise<Box> {
  return page.evaluate((s) => {
    const r = document.querySelector(s)!.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  }, sel);
}

/** 19.3-2 식(테스트 안에서 따로 계산): 높이 clamp(120, 0.19·H, 200)(손 확인 ×1.4), 너비 = 높이·W/H, 왼쪽 아래 16px */
function expectedMini(W: number, H: number, handcheck: boolean): Box {
  const h = Math.min(200, Math.max(120, 0.19 * H)) * (handcheck ? 1.4 : 1);
  return { x: 16, y: H - 16 - h, w: (h * W) / H, h };
}

test('E12 ① 시작 화면 기본 "작게", 고른 값 기억(catchword.cameraView), ?camview=가 저장값보다 우선', async ({ page }) => {
  await page.goto('./?test=1');
  await page.waitForSelector('.screen-start');
  await expect(page.locator('#camview-row')).toBeVisible();
  await expect(page.locator('#camview-row .opt-label')).toHaveText('카메라 화면');
  await expect(page.locator('button[data-camview="small"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('button[data-camview="large"]')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('button[data-camview="hidden"]')).toHaveAttribute('aria-pressed', 'false');
  expect(await page.locator('button[data-camview]').allTextContents()).toEqual(['작게', '크게', '숨기기']);
  await expect(page.locator('#app')).toHaveAttribute('data-camview', 'small');

  await page.click('button[data-camview="large"]');
  await expect(page.locator('button[data-camview="large"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('button[data-camview="small"]')).toHaveAttribute('aria-pressed', 'false');
  expect(await page.evaluate(() => localStorage.getItem('catchword.cameraView'))).toBe('large');
  await page.reload();
  await page.waitForSelector('.screen-start');
  await expect(page.locator('button[data-camview="large"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#app')).toHaveAttribute('data-camview', 'large');

  await page.goto('./?test=1&camview=hidden');
  await page.waitForSelector('.screen-start');
  await expect(page.locator('button[data-camview="hidden"]')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => localStorage.getItem('catchword.cameraView'))).toBe('hidden');
  // 이상한 값은 무시 — 기억한 값(hidden)
  await page.goto('./?test=1&camview=big');
  await page.waitForSelector('.screen-start');
  await expect(page.locator('button[data-camview="hidden"]')).toHaveAttribute('aria-pressed', 'true');
});

test.describe('E12 ② 가짜 카메라', () => {
  test.use({ permissions: ['camera'] });

  async function toHandcheck(page: Page, camview: string): Promise<void> {
    await page.goto(`./?test=1&camview=${camview}`);
    await page.click('#btn-camera');
    await expect.poll(async () => page.evaluate(() => window.__eg?.state().screen), { timeout: 30_000 }).toBe('handcheck');
    await expect(page.locator('#app')).toHaveAttribute('data-camview', camview);
  }

  test('작게: 손 확인 창 = 19.3-2 식 ×1.4(±2px), 왼쪽 아래, 설명 띠·카메라 켜짐 표시와 안 겹침 / 숨기기: 보이지 않아도 프레임·인식 계속 / 크게: 화면 전체', async ({ page }) => {
    test.setTimeout(CAMERA_TEST_TIMEOUT_MS * 2);
    // 작게
    await toHandcheck(page, 'small');
    await expectCameraVideoPlaying(page);
    const st = await state(page);
    const { W, H } = st.viewport;
    const v = await boxOf(page, '#camera-video');
    const e = expectedMini(W, H, true);
    for (const k of ['x', 'y', 'w', 'h'] as const) expect(Math.abs(v[k] - e[k]), `video ${k} ${v[k]} vs ${e[k]}`).toBeLessThanOrEqual(2);
    expect(v.x).toBeLessThan(W / 2);
    expect(v.y + v.h).toBeGreaterThan(H - 20);
    const frame = await boxOf(page, '#cam-mini-frame');
    for (const k of ['x', 'y', 'w', 'h'] as const) expect(Math.abs(frame[k] - v[k]), `frame ${k}`).toBeLessThanOrEqual(1);
    await expect(page.locator('#camera-badge')).toBeVisible();
    expect(overlap(v, await boxOf(page, '#camera-badge'))).toBe(false);
    expect(v.y).toBeGreaterThan(st.bandH);
    expect(await page.evaluate(() => getComputedStyle(document.getElementById('camera-video')!).opacity)).toBe('1');
    // 창이 게임 바탕(#camera-dim) 위·카드 캔버스(#stage) 아래 층(19.3-1)
    const z = await page.evaluate(() => ['camera-dim', 'camera-video', 'stage'].map((id) => Number(getComputedStyle(document.getElementById(id)!).zIndex)));
    expect(z[1]!, `z ${z}`).toBeGreaterThan(z[0]!);
    expect(z[1]!, `z ${z}`).toBeLessThan(z[2]!);

    // 숨기기: opacity 0, 영상 재생 시각이 늘고 검사 수 > 10(프레임이 멈추지 않음)
    await toHandcheck(page, 'hidden');
    const hv = await page.evaluate(() => {
      const el = document.getElementById('camera-video')!;
      const cs = getComputedStyle(el);
      return { opacity: cs.opacity, display: cs.display, visibility: cs.visibility };
    });
    expect(hv).toEqual({ opacity: '0', display: 'block', visibility: 'visible' });
    await expect(page.locator('#cam-mini-frame')).toBeHidden();
    await expect(page.locator('#camera-badge')).toBeVisible();
    await expectCameraVideoPlaying(page);
    await expectDetectCountAbove(page, 10);

    // 크게: 지금과 같이 화면 전체
    await toHandcheck(page, 'large');
    const lv = await boxOf(page, '#camera-video');
    expect(lv).toEqual({ x: 0, y: 0, w: W, h: H });
    await expect(page.locator('#cam-mini-frame')).toBeHidden();
  });
});

test('E12 ③ 화면 4종: 놀이 창 사각형이 설명 띠·일시정지 버튼·카메라 켜짐 표시·안내 스티커와 겹치지 않음', async ({ page }) => {
  await page.goto('./?input=replay&seed=7&test=1&clock=manual');
  await page.click('#btn-camera');
  await expect.poll(async () => (await state(page)).screen).toBe('handcheck');
  await page.click('#start-card');
  await step(page, 3100);
  expect((await state(page)).screen).toBe('playing');
  for (const size of [{ width: 1180, height: 820 }, { width: 820, height: 1180 }, { width: 1024, height: 768 }, { width: 768, height: 1024 }]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(50);
    const tag = `${size.width}×${size.height}`;
    const mini = miniRect({ W: size.width, H: size.height }, 'playing')!;
    const e = expectedMini(size.width, size.height, false);
    expect(Math.abs(mini.h - e.h), tag).toBeLessThan(0.01);
    // 재생 모드는 창을 그리지 않으므로 카메라 켜짐 표시·안내 스티커는 잠깐 보이게 해서 잰다
    const boxes = await page.evaluate(() => {
      const badge = document.getElementById('camera-badge')!;
      const hint = document.getElementById('hint')!;
      const wasHidden = badge.hidden;
      badge.hidden = false;
      hint.textContent = '조금 더 가까이 와 주세요';
      const r = (el: Element): { x: number; y: number; w: number; h: number } => {
        const b = el.getBoundingClientRect();
        return { x: b.left, y: b.top, w: b.width, h: b.height };
      };
      const out = { band: r(document.querySelector('.band')!), pause: r(document.getElementById('pause-btn')!), badge: r(badge), hint: r(hint) };
      badge.hidden = wasHidden;
      hint.textContent = '';
      return out;
    });
    for (const [name, b] of Object.entries(boxes)) {
      expect(b.w, `${tag} ${name}`).toBeGreaterThan(0);
      expect(overlap(mini, b), `${tag} 작은 창 vs ${name} ${JSON.stringify(b)}`).toBe(false);
    }
    // 창은 화면 안
    expect(mini.x + mini.w).toBeLessThanOrEqual(size.width);
    expect(mini.y).toBeGreaterThanOrEqual(0);
  }
});

test('E12 ④ 터치 모드: getUserMedia 0회, 시작 화면 줄은 보임', async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { __gum: number }).__gum = 0;
    const md = navigator.mediaDevices;
    if (md) {
      const orig = md.getUserMedia.bind(md);
      md.getUserMedia = (c) => {
        (window as unknown as { __gum: number }).__gum += 1;
        return orig(c);
      };
    }
  });
  await page.goto('./?test=1&clock=manual&camview=small');
  await expect(page.locator('#camview-row')).toBeVisible();
  await page.click('#btn-touch');
  expect((await state(page)).mode).toBe('pointer');
  await page.click('#start-card');
  await step(page, 3100);
  expect((await state(page)).screen).toBe('playing');
  await step(page, 2000);
  expect(await page.evaluate(() => (window as unknown as { __gum: number }).__gum)).toBe(0);
  await expect(page.locator('#camera-video')).toBeHidden();
  await expect(page.locator('#cam-mini-frame')).toBeHidden();
});
