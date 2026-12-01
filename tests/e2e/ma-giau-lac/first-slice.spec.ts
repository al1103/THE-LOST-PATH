import { expect, test, readEarnedSave, skipCutsceneIfShown } from './test-support';

test('starts the Vietnamese MA GIẤU roadside scene from the menu without runtime errors', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'MA GIẤU — LẠC' })).toBeVisible();
  await expect(page.getByText('TRẢI NGHIỆM NGOẠI TUYẾN')).toBeVisible();
  if (process.env.MGL_SKIP_SCREENSHOTS !== '1') await page.screenshot({ path: 'docs/qa/ma-giau-lac/01-menu.png' });
  await page.getByRole('button', { name: 'Bắt đầu' }).click();
  await skipCutsceneIfShown(page);

  await expect(page.getByText('MỤC TIÊU HIỆN TẠI')).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe('CANVAS');
  if (process.env.MGL_SKIP_SCREENSHOTS !== '1') await page.screenshot({ path: 'docs/qa/ma-giau-lac/02-duong-vao-xom.png' });
  await page.mouse.move(430, 410);
  await page.mouse.move(760, 410, { steps: 15 });
  await page.waitForTimeout(300);
  if (process.env.MGL_SKIP_SCREENSHOTS !== '1') await page.screenshot({ path: 'docs/qa/ma-giau-lac/03-nha-va-den-pin.png' });
  await page.keyboard.press('w');
  await page.keyboard.press('e');
});

test('does not offer a foreign legacy save as Continue', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('legacy-foreign-save-v1', JSON.stringify({
      product: 'foreign-game', version: 1, checkpoint: { stage: 3 },
    }));
  });
  await page.goto('/');

  await expect(page.getByRole('button', { name: 'Tiếp tục' })).toBeDisabled();
});

for (const invalid of [
  { name: 'malformed JSON', value: '{broken-save' },
  { name: 'a foreign product under the current save key', value: JSON.stringify({ product: 'foreign-game', version: 1, state: {} }) },
]) {
  test(`rejects ${invalid.name} as Continue`, async ({ page }) => {
    await page.addInitScript(value => localStorage.setItem('ma-giau-lac-save-v1', value), invalid.value);
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Tiếp tục', exact: true })).toBeDisabled();
  });
}

test('continues a gate state earned through real gameplay after reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  await skipCutsceneIfShown(page);
  await page.keyboard.down('w');
  await page.waitForTimeout(2200);
  await page.keyboard.up('w');
  await expect(page.getByRole('button', { name: /Cổng phên tre đầu xóm: Mở cửa/ })).toBeVisible();
  await page.keyboard.press('e');
  await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(true);
  const earned = await readEarnedSave(page);
  expect(earned.product).toBe('ma-giau-lac');
  expect(earned.state.checkpoint).toBe('gate');

  await page.reload();
  const continueButton = page.getByRole('button', { name: 'Tiếp tục', exact: true });
  await expect(continueButton).toBeEnabled();
  await continueButton.click();
  await expect(page.getByText('MỤC TIÊU HIỆN TẠI')).toBeVisible();
  await expect(page.locator('canvas')).toBeFocused();
  expect((await readEarnedSave(page)).state.doors['village-gate'].open).toBe(true);
});
