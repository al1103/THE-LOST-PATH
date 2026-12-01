# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: doors.spec.ts >> opens and closes the village gate with E and teaches Q peek when the door is targeted
- Location: tests\e2e\ma-giau-lac\doors.spec.ts:3:1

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
  1  | import { expect, test, readEarnedSave, skipCutsceneIfShown } from './test-support';
  2  | 
  3  | test('opens and closes the village gate with E and teaches Q peek when the door is targeted', async ({ page }) => {
  4  |   await page.goto('/');
  5  |   await page.getByRole('button', { name: 'Bắt đầu' }).click();
  6  |   await skipCutsceneIfShown(page);
  7  |   const canvas = page.locator('canvas');
  8  |   await expect(canvas).toBeFocused();
  9  |   await page.keyboard.down('w');
  10 |   await page.waitForTimeout(2200);
  11 |   await page.keyboard.up('w');
  12 |   if (process.env.MGL_SKIP_SCREENSHOTS !== '1') await page.screenshot({ path: 'docs/qa/ma-giau-lac/04-door-approach.png' });
  13 | 
  14 |   const openPrompt = page.getByRole('button', { name: /Cổng phên tre đầu xóm: Mở cửa/ });
  15 |   await expect(openPrompt).toBeVisible({ timeout: 5000 });
  16 |   await expect(page.getByText('Giữ Q để hé cửa, nhấn E để mở.')).toBeVisible();
  17 | 
  18 |   await page.keyboard.down('q');
  19 |   await page.waitForTimeout(220);
  20 |   await page.keyboard.press('e');
  21 |   const closePrompt = page.getByRole('button', { name: /Cổng phên tre đầu xóm: Đóng cửa/ });
> 22 |   await expect(closePrompt).toBeVisible();
     |                             ^ Error: expect(locator).toBeVisible() failed
  23 |   expect((await readEarnedSave(page)).state.doors['village-gate'].open).toBe(true);
  24 |   await page.keyboard.up('q');
  25 | 
  26 |   await page.keyboard.press('e');
  27 |   await expect(openPrompt).toBeVisible();
  28 |   expect((await readEarnedSave(page)).state.doors['village-gate'].open).toBe(false);
  29 |   await page.keyboard.press('e');
  30 |   await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(true);
  31 |   await page.waitForTimeout(400);
  32 |   await page.keyboard.down('q');
  33 |   await page.keyboard.down('w');
  34 |   await page.waitForTimeout(1700);
  35 |   await page.keyboard.up('w');
  36 |   await page.keyboard.up('q');
  37 |   await expect(page.locator('[data-value="prompt"]')).toBeHidden();
  38 |   expect((await readEarnedSave(page)).state.doors['village-gate'].open).toBe(true);
  39 | });
  40 | 
```