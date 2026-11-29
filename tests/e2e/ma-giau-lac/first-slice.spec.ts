import { expect, test } from '@playwright/test';

test('starts the Vietnamese MA GIẤU roadside scene from the menu without runtime errors', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'MA GIẤU — LẠC' })).toBeVisible();
  await expect(page.getByText('TRẢI NGHIỆM NGOẠI TUYẾN')).toBeVisible();
  await page.getByRole('button', { name: 'Bắt đầu' }).click();

  await expect(page.getByText('MỤC TIÊU HIỆN TẠI')).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe('CANVAS');
  await page.screenshot({ path: 'docs/qa/ma-giau-lac/first-slice.png' });
  await page.keyboard.press('w');
  await page.keyboard.press('e');
  await expect.poll(() => pageErrors).toEqual([]);
});

test('does not offer an old Uncle Bay save as Continue', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('chu-bay-save-v1', JSON.stringify({
      product: 'uncle-bay', version: 1, checkpoint: { night: 4, stage: 3 },
    }));
  });
  await page.goto('/');

  await expect(page.getByRole('button', { name: 'Tiếp tục' })).toBeDisabled();
});
