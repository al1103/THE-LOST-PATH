import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

test('the actual new entry renders a Vietnamese Uncle Bay menu and local 3D canvas', async ({ page, baseURL }) => {
  // Never launch the archived product just to produce a new-product failure.
  expect(readFileSync('index.html', 'utf8'), 'Entry is not switched yet; do not load legacy V2').toMatch(/src\/uncle-bay\/main\.ts/);
  const origin = new URL(baseURL ?? 'http://127.0.0.1:5174').origin;
  const errors: string[] = [], remote: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => {
    const url = request.url();
    if (/^https?:/i.test(url) && new URL(url).origin !== origin) remote.push(url);
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await expect(page).toHaveTitle(/Chú Bảy/i);
  await expect(page.getByRole('heading', { name: /Chú Bảy/i })).toBeVisible();
  const canvas = page.locator('canvas').first();
  await expect(canvas).toBeVisible();
  const size = await canvas.boundingBox();
  expect(size?.width).toBeGreaterThan(600); expect(size?.height).toBeGreaterThan(300);
  await page.screenshot({ path: 'docs/qa/uncle-bay/actual-menu.png' });
  expect(errors).toEqual([]); expect(remote).toEqual([]);
});
