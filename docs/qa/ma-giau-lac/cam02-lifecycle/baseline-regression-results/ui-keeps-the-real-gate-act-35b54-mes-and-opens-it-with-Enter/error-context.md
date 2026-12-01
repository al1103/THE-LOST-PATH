# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ui.spec.ts >> keeps the real gate action button focused across frames and opens it with Enter
- Location: tests\e2e\ma-giau-lac\ui.spec.ts:24:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('button', { name: /Cổng phên tre đầu xóm: Đóng cửa/ })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('button', { name: /Cổng phên tre đầu xóm: Đóng cửa/ }) with timeout 5000ms
  - waiting for getByRole('button', { name: /Cổng phên tre đầu xóm: Đóng cửa/ })

```

```yaml
- main "MA GIẤU — LẠC":
  - region "Thông tin trong trò chơi":
    - paragraph: MỤC TIÊU HIỆN TẠI
    - paragraph: Xem tờ họa đồ trên chiếc xe kéo cạnh cổng.
    - complementary "Phím điều khiển": W A S D Di chuyển Chuột nhìn quanh Shift Chạy E Tương tác Q Hé cửa khi đang nhìn cửa F Đèn pin Esc Tạm dừng
    - button "Tạm dừng trò chơi": Tạm dừng
```

# Test source

```ts
  1  | import type { Locator, Page } from '@playwright/test';
  2  | import { expect, test, readEarnedSave, settleRendering, skipCutsceneIfShown } from './test-support';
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
  27 |   await skipCutsceneIfShown(page);
  28 |   await expect(page.locator('canvas')).toBeFocused();
  29 |   await page.keyboard.down('w');
  30 |   await page.waitForTimeout(2200);
  31 |   await page.keyboard.up('w');
  32 | 
  33 |   const openButton = page.getByRole('button', { name: /Cổng phên tre đầu xóm: Mở cửa/ });
  34 |   await expect(openButton).toBeVisible();
  35 |   await openButton.focus();
  36 |   await expectStableFocusThroughFrames(page, openButton);
  37 |   await page.keyboard.press('Enter');
  38 | 
> 39 |   await expect(page.getByRole('button', { name: /Cổng phên tre đầu xóm: Đóng cửa/ })).toBeVisible();
     |                                                                                       ^ Error: expect(locator).toBeVisible() failed
  40 |   await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(true);
  41 | });
  42 | 
  43 | test('activates paused Retry with Tab and Enter and restores the earned gate checkpoint', async ({ page }) => {
  44 |   await page.goto('/');
  45 |   await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  46 |   await skipCutsceneIfShown(page);
  47 |   await expect(page.locator('canvas')).toBeFocused();
  48 |   await page.keyboard.down('w');
  49 |   await page.waitForTimeout(2200);
  50 |   await page.keyboard.up('w');
  51 |   await expect(page.getByRole('button', { name: /Cổng phên tre đầu xóm: Mở cửa/ })).toBeVisible();
  52 |   await page.keyboard.press('e');
  53 |   await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(true);
  54 |   const earned = await readEarnedSave(page);
  55 |   expect(earned.product).toBe('ma-giau-lac');
  56 |   expect(earned.state.checkpoint).toBe('gate');
  57 | 
  58 |   await page.keyboard.press('Escape');
  59 |   const paused = page.locator('[data-panel="paused"]');
  60 |   await expect(paused).toBeVisible();
  61 |   await expect(paused.getByRole('button', { name: 'Tiếp tục chơi', exact: true })).toBeFocused();
  62 |   await page.keyboard.press('Tab');
  63 |   const retryButton = paused.getByRole('button', { name: 'Chơi lại từ điểm kiểm tra', exact: true });
  64 |   await expect(retryButton).toBeFocused();
  65 |   await expectStableFocusThroughFrames(page, retryButton);
  66 |   await page.keyboard.press('Enter');
  67 | 
  68 |   await expect(paused).toBeHidden();
  69 |   await expect(page.locator('[data-panel="playing"]')).toBeVisible();
  70 |   await expect(page.locator('canvas')).toBeFocused();
  71 |   await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(false);
  72 |   const retried = await readEarnedSave(page);
  73 |   expect(retried.state.phase).toBe('playing');
  74 |   expect(retried.state.checkpoint).toBe(earned.state.checkpoint);
  75 |   expect(retried.state.clues).toEqual(earned.state.clues);
  76 |   expect(retried.state.completedLandmarks).toEqual(earned.state.completedLandmarks);
  77 | });
  78 | 
```