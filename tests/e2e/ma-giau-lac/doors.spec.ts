import { expect, test, readEarnedSave, skipCutsceneIfShown } from './test-support';

test('opens and closes the village gate with E and teaches Q peek when the door is targeted', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Bắt đầu' }).click();
  await skipCutsceneIfShown(page);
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
  await expect(closePrompt).toBeVisible();
  expect((await readEarnedSave(page)).state.doors['village-gate'].open).toBe(true);
  await page.keyboard.up('q');

  await page.keyboard.press('e');
  await expect(openPrompt).toBeVisible();
  expect((await readEarnedSave(page)).state.doors['village-gate'].open).toBe(false);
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
