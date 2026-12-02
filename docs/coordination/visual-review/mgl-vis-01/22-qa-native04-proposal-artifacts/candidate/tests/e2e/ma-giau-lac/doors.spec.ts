import { expect, test, readEarnedSave } from './test-support';
import { aimAtOpenGateLeaf, startWithNativeMouseOrigin } from './native-door-aim';

test('opens and closes the village gate with E and teaches Q peek when the door is targeted', async ({ page }) => {
  await page.goto('/');
  const mouseOrigin = await startWithNativeMouseOrigin(page);
  const canvas = page.locator('canvas');
  await expect(canvas).toBeFocused();
  await page.keyboard.down('w');
  await page.waitForTimeout(2200);
  await page.keyboard.up('w');
  if (process.env.MGL_SKIP_SCREENSHOTS !== '1') await page.screenshot({ path: 'docs/qa/ma-giau-lac/04-door-approach.png' });

  const openPrompt = page.getByRole('button', { name: /Cổng phên tre đầu xóm: Mở cửa/ });
  await expect(openPrompt).toBeVisible({ timeout: 5000 });
  await expect(page.getByText('Giữ Q để hé cửa, nhấn E để mở.')).toBeVisible();

  await page.keyboard.down('q');
  await page.waitForTimeout(220);
  await page.keyboard.press('e');
  const closePrompt = page.getByRole('button', { name: /Cổng phên tre đầu xóm: Đóng cửa/ });
  await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(true);
  expect((await readEarnedSave(page)).state.doors['village-gate'].open).toBe(true);
  await page.keyboard.up('q');
  await expect(page.locator('[data-value="prompt"]')).toBeHidden();
  expect(await page.evaluate(() => !document.activeElement?.closest('button,input,select,textarea'))).toBe(true);
  await page.keyboard.press('e');
  expect((await readEarnedSave(page)).state.doors['village-gate'].open).toBe(true);

  const restoreAim = await aimAtOpenGateLeaf(page, mouseOrigin);
  try {
    await expect(closePrompt).toBeVisible();
    await page.keyboard.press('e');
    await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(false);
    expect((await readEarnedSave(page)).state.doors['village-gate'].open).toBe(false);
  } finally {
    await restoreAim();
  }
  await expect(openPrompt).toBeVisible();
  await page.keyboard.press('e');
  await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(true);
  await page.waitForTimeout(400);
  await page.keyboard.down('q');
  await page.keyboard.down('w');
  await page.waitForTimeout(1700);
  await page.keyboard.up('w');
  await page.keyboard.up('q');
  await expect(page.locator('[data-value="prompt"]')).toBeHidden();
  expect((await readEarnedSave(page)).state.doors['village-gate'].open).toBe(true);
});
