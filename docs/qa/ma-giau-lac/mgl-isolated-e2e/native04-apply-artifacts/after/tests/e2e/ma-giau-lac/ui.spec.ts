import type { Locator, Page } from '@playwright/test';
import { expect, test, readEarnedSave, settleRendering } from './test-support';
import { aimAtOpenGateLeaf, startWithNativeMouseOrigin } from './native-door-aim';

async function expectStableFocusThroughFrames(page: Page, button: Locator) {
  const original = await button.elementHandle();
  if (!original) throw new Error('Expected a real focused UI button');
  try {
    await settleRendering(page);
    const frames = await original.evaluate(async node => {
      const samples: { connected: boolean; focused: boolean }[] = [];
      for (let frame = 0; frame < 12; frame++) {
        await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
        samples.push({ connected: node.isConnected, focused: document.activeElement === node });
      }
      return samples;
    });
    expect(frames).toEqual(Array.from({ length: 12 }, () => ({ connected: true, focused: true })));
    await expect(button).toBeFocused();
  } finally {
    await original.dispose();
  }
}

test('keeps the real gate action button focused across frames and opens it with Enter', async ({ page }) => {
  await page.goto('/');
  const mouseOrigin = await startWithNativeMouseOrigin(page);
  await expect(page.locator('canvas')).toBeFocused();
  await page.keyboard.down('w');
  await page.waitForTimeout(2200);
  await page.keyboard.up('w');

  const openButton = page.getByRole('button', { name: /Cổng phên tre đầu xóm: Mở cửa/ });
  await expect(openButton).toBeVisible();
  await openButton.focus();
  await expectStableFocusThroughFrames(page, openButton);
  await page.keyboard.press('Enter');

  await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(true);
  await expect(page.locator('[data-value="prompt"]')).toBeHidden();
  expect(await page.evaluate(() => !document.activeElement?.closest('button,input,select,textarea'))).toBe(true);
  await page.keyboard.press('e');
  expect((await readEarnedSave(page)).state.doors['village-gate'].open).toBe(true);

  const restoreAim = await aimAtOpenGateLeaf(page, mouseOrigin);
  try {
    await expect(page.getByRole('button', { name: /Cổng phên tre đầu xóm: Đóng cửa/ })).toBeVisible();
  } finally {
    await restoreAim();
  }
  await expect(page.locator('[data-value="prompt"]')).toBeHidden();
  expect((await readEarnedSave(page)).state.doors['village-gate'].open).toBe(true);
});

test('activates paused Retry with Tab and Enter and restores the earned gate checkpoint', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  await expect(page.locator('canvas')).toBeFocused();
  await page.keyboard.down('w');
  await page.waitForTimeout(2200);
  await page.keyboard.up('w');
  await expect(page.getByRole('button', { name: /Cổng phên tre đầu xóm: Mở cửa/ })).toBeVisible();
  await page.keyboard.press('e');
  await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(true);
  const earned = await readEarnedSave(page);
  expect(earned.product).toBe('ma-giau-lac');
  expect(earned.state.checkpoint).toBe('gate');

  await page.keyboard.press('Escape');
  const paused = page.locator('[data-panel="paused"]');
  await expect(paused).toBeVisible();
  await expect(paused.getByRole('button', { name: 'Tiếp tục chơi', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  const retryButton = paused.getByRole('button', { name: 'Chơi lại từ điểm kiểm tra', exact: true });
  await expect(retryButton).toBeFocused();
  await expectStableFocusThroughFrames(page, retryButton);
  await page.keyboard.press('Enter');

  await expect(paused).toBeHidden();
  await expect(page.locator('[data-panel="playing"]')).toBeVisible();
  await expect(page.locator('canvas')).toBeFocused();
  await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(false);
  const retried = await readEarnedSave(page);
  expect(retried.state.phase).toBe('playing');
  expect(retried.state.checkpoint).toBe(earned.state.checkpoint);
  expect(retried.state.clues).toEqual(earned.state.clues);
  expect(retried.state.completedLandmarks).toEqual(earned.state.completedLandmarks);
});
