# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: v2\controls.spec.ts >> city waits for deliberate wake input and keeps HUD/tutorial hidden initially
- Location: tests\e2e\v2\controls.spec.ts:6:1

# Error details

```
Error: expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
```

# Page snapshot

```yaml
- main "The Twelve Final Doors" [ref=e2]:
  - generic "3D game scene — click or drag to look" [ref=e3]
  - generic "Game interface"
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test';
  2  | import { begin, inputSeconds, observation, observe, phase, skipCinematic } from './observe';
  3  | 
  4  | test.beforeEach(async ({ page }) => { await observe(page); });
  5  | 
  6  | test('city waits for deliberate wake input and keeps HUD/tutorial hidden initially', async ({ page }) => {
  7  |   const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  8  |   await begin(page);
  9  |   await expect(page.locator('[data-ui="hud"]')).toBeHidden();
  10 |   await expect(page.locator('[data-ui="skip"]')).toBeHidden();
  11 |   const first = await observation(page);
  12 |   expect(first.world?.chapter).toBe(1);
> 13 |   expect(first.world?.surfaces).toBeGreaterThan(0);
     |                                 ^ Error: expect(received).toBeGreaterThan(expected)
  14 |   await inputSeconds(page, null, 11);
  15 |   const waiting = await observation(page);
  16 |   expect(waiting.world?.eventTime).toBe(0);
  17 |   expect(waiting.player?.position).toEqual(first.player?.position);
  18 |   await expect(page.locator('[data-ui="controls-hint"]')).toContainText(/E.*W.*Space/);
  19 |   await page.screenshot({ path: 'docs/qa/v2/city-awaiting-input.png' });
  20 |   await page.keyboard.press('e');
  21 |   await expect.poll(async () => (await observation(page)).world?.eventTime).toBeGreaterThan(.1);
  22 |   await skipCinematic(page);
  23 |   await expect(page.locator('[data-ui="chapter-label"]')).toContainText(/City Without People/i);
  24 |   expect(errors).toEqual([]);
  25 | });
  26 | 
  27 | test('E W and Space cannot wake or unpause the paused black opening', async ({ page }) => {
  28 |   await begin(page);
  29 |   await page.keyboard.press('Escape'); await phase(page, 'paused');
  30 |   // Space on the focused Resume button correctly activates it; test background input separately.
  31 |   await page.getByRole('heading', { name: 'Paused', exact: true }).click();
  32 |   const before = await observation(page);
  33 |   for (const key of ['e', 'w', 'Space']) {
  34 |     await page.keyboard.press(key); await inputSeconds(page, null, .25);
  35 |     await expect(page.locator('.tfd-ui'), `${key} outside an actionable control`).toHaveAttribute('data-phase', 'paused');
  36 |     expect((await observation(page)).world?.eventTime).toBe(0);
  37 |     expect((await observation(page)).player?.position).toEqual(before.player?.position);
  38 |   }
  39 |   await page.getByRole('button', { name: /^Resume$/ }).click();
  40 |   await phase(page, 'cinematic');
  41 |   await page.keyboard.press('Space');
  42 |   await expect.poll(async () => (await observation(page)).world?.eventTime).toBeGreaterThan(.1);
  43 | });
  44 | 
  45 | for (const key of ['w', 'Space']) test(`city accepts ${key} as wake input`, async ({ page }) => {
  46 |   await begin(page); await page.keyboard.press(key);
  47 |   await expect.poll(async () => (await observation(page)).world?.eventTime).toBeGreaterThan(.1);
  48 |   await skipCinematic(page); await phase(page, 'playing');
  49 | });
  50 | 
  51 | test('a real new V2 checkpoint survives reload without touching V1 save or settings', async ({ page }) => {
  52 |   const old = JSON.stringify({ version: 1, chapter: 7, unlocked: 7, completed: [1, 2, 3, 4, 5, 6], marker: 'QA legacy sentinel' });
  53 |   const settings = JSON.stringify({ volume: .1, brightness: 1.2, sensitivity: .8, reducedMotion: true });
  54 |   await page.addInitScript(({ old, settings }) => {
  55 |     if (!sessionStorage.getItem('qa-legacy-seeded')) {
  56 |       localStorage.setItem('twelve-final-doors-save-v1', old);
  57 |       localStorage.setItem('tfd-settings', settings);
  58 |       sessionStorage.setItem('qa-legacy-seeded', 'yes');
  59 |     }
  60 |   }, { old, settings });
  61 |   await begin(page); await page.keyboard.press('e'); await skipCinematic(page);
  62 |   await inputSeconds(page, 'w', .3);
  63 |   await page.reload();
  64 |   await page.getByRole('button', { name: /^Continue$/ }).click();
  65 |   await expect.poll(async () => (await observation(page)).world?.chapter).toBe(1);
  66 |   await page.keyboard.press('e'); await skipCinematic(page);
  67 |   const stored = await page.evaluate(() => ({ old: localStorage.getItem('twelve-final-doors-save-v1'), settings: localStorage.getItem('tfd-settings'), current: JSON.parse(localStorage.getItem('twelve-final-doors-save-v2')!) }));
  68 |   expect(stored.old).toBe(old); expect(stored.settings).toBe(settings);
  69 |   expect(stored.current.version).toBe(2); expect(stored.current.completed).toEqual([]);
  70 | });
  71 | 
```