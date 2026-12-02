# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: doors.spec.ts >> opens and closes the village gate with E and teaches Q peek when the door is targeted
- Location: tests/e2e/ma-giau-lac/doors.spec.ts:3:1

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
  1  | import { expect, test, readEarnedSave } from './test-support';
  2  | 
  3  | test('opens and closes the village gate with E and teaches Q peek when the door is targeted', async ({ page }) => {
  4  |   await page.goto('/');
  5  |   await page.getByRole('button', { name: 'Bắt đầu' }).click();
  6  |   const canvas = page.locator('canvas');
  7  |   await expect(canvas).toBeFocused();
  8  |   await page.keyboard.down('w');
  9  |   await page.waitForTimeout(2200);
  10 |   await page.keyboard.up('w');
  11 |   if (process.env.MGL_SKIP_SCREENSHOTS !== '1') await page.screenshot({ path: 'docs/qa/ma-giau-lac/04-door-approach.png' });
  12 | 
  13 |   const openPrompt = page.getByRole('button', { name: /Cổng phên tre đầu xóm: Mở cửa/ });
  14 |   await expect(openPrompt).toBeVisible({ timeout: 5000 });
  15 |   await expect(page.getByText('Giữ Q để hé cửa, nhấn E để mở.')).toBeVisible();
  16 | 
  17 |   await page.keyboard.down('q');
  18 |   await page.waitForTimeout(220);
  19 |   await page.keyboard.press('e');
  20 |   const closePrompt = page.getByRole('button', { name: /Cổng phên tre đầu xóm: Đóng cửa/ });
> 21 |   await expect(closePrompt).toBeVisible();
     |                             ^ Error: expect(locator).toBeVisible() failed
  22 |   expect((await readEarnedSave(page)).state.doors['village-gate'].open).toBe(true);
  23 |   await page.keyboard.up('q');
  24 | 
  25 |   await page.keyboard.press('e');
  26 |   await expect(openPrompt).toBeVisible();
  27 |   expect((await readEarnedSave(page)).state.doors['village-gate'].open).toBe(false);
  28 |   await page.keyboard.press('e');
  29 |   await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(true);
  30 |   await page.waitForTimeout(400);
  31 |   await page.keyboard.down('q');
  32 |   await page.keyboard.down('w');
  33 |   await page.waitForTimeout(1700);
  34 |   await page.keyboard.up('w');
  35 |   await page.keyboard.up('q');
  36 |   await expect(page.locator('[data-value="prompt"]')).toBeHidden();
  37 |   expect((await readEarnedSave(page)).state.doors['village-gate'].open).toBe(true);
  38 | });
  39 | 
```