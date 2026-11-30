# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: first-slice.spec.ts >> continues a gate state earned through real gameplay after reload
- Location: tests/e2e/ma-giau-lac/first-slice.spec.ts:44:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('button', { name: /Cổng phên tre đầu xóm: Mở cửa/ })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('button', { name: /Cổng phên tre đầu xóm: Mở cửa/ }) with timeout 10000ms
  - waiting for getByRole('button', { name: /Cổng phên tre đầu xóm: Mở cửa/ })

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
  3  | test('starts the Vietnamese MA GIẤU roadside scene from the menu without runtime errors', async ({ page }) => {
  4  |   await page.goto('/');
  5  |   await expect(page.getByRole('heading', { name: 'MA GIẤU — LẠC' })).toBeVisible();
  6  |   await expect(page.getByText('TRẢI NGHIỆM NGOẠI TUYẾN')).toBeVisible();
  7  |   if (process.env.MGL_SKIP_SCREENSHOTS !== '1') await page.screenshot({ path: 'docs/qa/ma-giau-lac/01-menu.png' });
  8  |   await page.getByRole('button', { name: 'Bắt đầu' }).click();
  9  | 
  10 |   await expect(page.getByText('MỤC TIÊU HIỆN TẠI')).toBeVisible();
  11 |   await expect(page.locator('canvas')).toBeVisible();
  12 |   await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe('CANVAS');
  13 |   if (process.env.MGL_SKIP_SCREENSHOTS !== '1') await page.screenshot({ path: 'docs/qa/ma-giau-lac/02-duong-vao-xom.png' });
  14 |   await page.mouse.move(430, 410);
  15 |   await page.mouse.move(760, 410, { steps: 15 });
  16 |   await page.waitForTimeout(300);
  17 |   if (process.env.MGL_SKIP_SCREENSHOTS !== '1') await page.screenshot({ path: 'docs/qa/ma-giau-lac/03-nha-va-den-pin.png' });
  18 |   await page.keyboard.press('w');
  19 |   await page.keyboard.press('e');
  20 | });
  21 | 
  22 | test('does not offer a foreign legacy save as Continue', async ({ page }) => {
  23 |   await page.addInitScript(() => {
  24 |     localStorage.setItem('legacy-foreign-save-v1', JSON.stringify({
  25 |       product: 'foreign-game', version: 1, checkpoint: { stage: 3 },
  26 |     }));
  27 |   });
  28 |   await page.goto('/');
  29 | 
  30 |   await expect(page.getByRole('button', { name: 'Tiếp tục' })).toBeDisabled();
  31 | });
  32 | 
  33 | for (const invalid of [
  34 |   { name: 'malformed JSON', value: '{broken-save' },
  35 |   { name: 'a foreign product under the current save key', value: JSON.stringify({ product: 'foreign-game', version: 1, state: {} }) },
  36 | ]) {
  37 |   test(`rejects ${invalid.name} as Continue`, async ({ page }) => {
  38 |     await page.addInitScript(value => localStorage.setItem('ma-giau-lac-save-v1', value), invalid.value);
  39 |     await page.goto('/');
  40 |     await expect(page.getByRole('button', { name: 'Tiếp tục', exact: true })).toBeDisabled();
  41 |   });
  42 | }
  43 | 
  44 | test('continues a gate state earned through real gameplay after reload', async ({ page }) => {
  45 |   await page.goto('/');
  46 |   await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  47 |   await page.keyboard.down('w');
  48 |   await page.waitForTimeout(2200);
  49 |   await page.keyboard.up('w');
> 50 |   await expect(page.getByRole('button', { name: /Cổng phên tre đầu xóm: Mở cửa/ })).toBeVisible();
     |                                                                                     ^ Error: expect(locator).toBeVisible() failed
  51 |   await page.keyboard.press('e');
  52 |   await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(true);
  53 |   const earned = await readEarnedSave(page);
  54 |   expect(earned.product).toBe('ma-giau-lac');
  55 |   expect(earned.state.checkpoint).toBe('gate');
  56 | 
  57 |   await page.reload();
  58 |   const continueButton = page.getByRole('button', { name: 'Tiếp tục', exact: true });
  59 |   await expect(continueButton).toBeEnabled();
  60 |   await continueButton.click();
  61 |   await expect(page.getByText('MỤC TIÊU HIỆN TẠI')).toBeVisible();
  62 |   await expect(page.locator('canvas')).toBeFocused();
  63 |   expect((await readEarnedSave(page)).state.doors['village-gate'].open).toBe(true);
  64 | });
  65 | 
```