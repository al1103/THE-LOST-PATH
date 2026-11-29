import { expect, test } from '@playwright/test';

test('starts the Vietnamese MA GIẤU roadside scene from the menu without runtime errors', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'MA GIẤU — LẠC' })).toBeVisible();
  await expect(page.getByText('TRẢI NGHIỆM NGOẠI TUYẾN')).toBeVisible();
  await page.screenshot({ path: 'docs/qa/ma-giau-lac/01-menu.png' });
  await page.getByRole('button', { name: 'Bắt đầu' }).click();

  await expect(page.getByText('MỤC TIÊU HIỆN TẠI')).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe('CANVAS');
  await page.screenshot({ path: 'docs/qa/ma-giau-lac/02-duong-vao-xom.png' });
  await page.mouse.move(430, 410);
  await page.mouse.move(760, 410, { steps: 15 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'docs/qa/ma-giau-lac/03-nha-va-den-pin.png' });
  await page.keyboard.press('w');
  await page.keyboard.press('e');
  await expect.poll(() => pageErrors).toEqual([]);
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
