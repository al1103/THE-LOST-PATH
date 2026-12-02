# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ui.spec.ts >> keeps the real gate action button focused across frames and opens it with Enter
- Location: tests/e2e/ma-giau-lac/ui.spec.ts:24:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('button', { name: /Cổng phên tre đầu xóm: Đóng cửa/ })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('button', { name: /Cổng phên tre đầu xóm: Đóng cửa/ }) with timeout 10000ms
  - waiting for getByRole('button', { name: /Cổng phên tre đầu xóm: Đóng cửa/ })

```

```yaml
- main "MA GIẤU — LẠC":
  - region "Thông tin trong trò chơi":
    - paragraph: MỤC TIÊU HIỆN TẠI
    - paragraph: Xem tờ họa đồ giấy dó trên chiếc xe kéo gỗ gãy bên cổng tre rồi lần theo đèn dầu vào xóm.
    - complementary "Phím điều khiển": W A S D Di chuyển Chuột nhìn quanh Shift Chạy E Tương tác Q Hé cửa khi đang nhìn cửa F Đèn pin Esc Tạm dừng
    - button "Tạm dừng trò chơi": Tạm dừng
```

# Test source

```ts
  1  | import type { Locator, Page } from '@playwright/test';
  2  | import { expect, test, readEarnedSave, settleRendering } from './test-support';
  3  | 
  4  | async function expectStableFocusThroughFrames(page: Page, button: Locator) {
  5  |   const original = await button.elementHandle();
  6  |   if (!original) throw new Error('Expected a real focused UI button');
  7  |   try {
  8  |     await settleRendering(page);
  9  |     const frames = await original.evaluate(async node => {
  10 |       const samples: { connected: boolean; focused: boolean }[] = [];
  11 |       for (let frame = 0; frame < 12; frame++) {
  12 |         await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
  13 |         samples.push({ connected: node.isConnected, focused: document.activeElement === node });
  14 |       }
  15 |       return samples;
  16 |     });
  17 |     expect(frames).toEqual(Array.from({ length: 12 }, () => ({ connected: true, focused: true })));
  18 |     await expect(button).toBeFocused();
  19 |   } finally {
  20 |     await original.dispose();
  21 |   }
  22 | }
  23 | 
  24 | test('keeps the real gate action button focused across frames and opens it with Enter', async ({ page }) => {
  25 |   await page.goto('/');
  26 |   await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  27 |   await expect(page.locator('canvas')).toBeFocused();
  28 |   await page.keyboard.down('w');
  29 |   await page.waitForTimeout(2200);
  30 |   await page.keyboard.up('w');
  31 | 
  32 |   const openButton = page.getByRole('button', { name: /Cổng phên tre đầu xóm: Mở cửa/ });
  33 |   await expect(openButton).toBeVisible();
  34 |   await openButton.focus();
  35 |   await expectStableFocusThroughFrames(page, openButton);
  36 |   await page.keyboard.press('Enter');
  37 | 
> 38 |   await expect(page.getByRole('button', { name: /Cổng phên tre đầu xóm: Đóng cửa/ })).toBeVisible();
     |                                                                                       ^ Error: expect(locator).toBeVisible() failed
  39 |   await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(true);
  40 | });
  41 | 
  42 | test('activates paused Retry with Tab and Enter and restores the earned gate checkpoint', async ({ page }) => {
  43 |   await page.goto('/');
  44 |   await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  45 |   await expect(page.locator('canvas')).toBeFocused();
  46 |   await page.keyboard.down('w');
  47 |   await page.waitForTimeout(2200);
  48 |   await page.keyboard.up('w');
  49 |   await expect(page.getByRole('button', { name: /Cổng phên tre đầu xóm: Mở cửa/ })).toBeVisible();
  50 |   await page.keyboard.press('e');
  51 |   await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(true);
  52 |   const earned = await readEarnedSave(page);
  53 |   expect(earned.product).toBe('ma-giau-lac');
  54 |   expect(earned.state.checkpoint).toBe('gate');
  55 | 
  56 |   await page.keyboard.press('Escape');
  57 |   const paused = page.locator('[data-panel="paused"]');
  58 |   await expect(paused).toBeVisible();
  59 |   await expect(paused.getByRole('button', { name: 'Tiếp tục chơi', exact: true })).toBeFocused();
  60 |   await page.keyboard.press('Tab');
  61 |   const retryButton = paused.getByRole('button', { name: 'Chơi lại từ điểm kiểm tra', exact: true });
  62 |   await expect(retryButton).toBeFocused();
  63 |   await expectStableFocusThroughFrames(page, retryButton);
  64 |   await page.keyboard.press('Enter');
  65 | 
  66 |   await expect(paused).toBeHidden();
  67 |   await expect(page.locator('[data-panel="playing"]')).toBeVisible();
  68 |   await expect(page.locator('canvas')).toBeFocused();
  69 |   await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(false);
  70 |   const retried = await readEarnedSave(page);
  71 |   expect(retried.state.phase).toBe('playing');
  72 |   expect(retried.state.checkpoint).toBe(earned.state.checkpoint);
  73 |   expect(retried.state.clues).toEqual(earned.state.clues);
  74 |   expect(retried.state.completedLandmarks).toEqual(earned.state.completedLandmarks);
  75 | });
  76 | 
```