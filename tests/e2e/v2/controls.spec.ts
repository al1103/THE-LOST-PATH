import { expect, test } from '@playwright/test';
import { begin, inputSeconds, observation, observe, phase, skipCinematic } from './observe';
import { screenshotLuminance } from './image';

test.beforeEach(async ({ page }) => { await observe(page); });

test('city waits for deliberate wake input and keeps HUD/tutorial hidden initially', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await begin(page);
  await expect(page.locator('[data-ui="hud"]')).toBeHidden();
  await expect(page.locator('[data-ui="skip"]')).toBeHidden();
  const opening = await page.screenshot({ path: 'docs/qa/v2/city-black-opening.png' });
  expect(screenshotLuminance(opening).mean, 'The specified black opening must actually render black').toBeLessThan(10);
  const first = await observation(page);
  expect(first.world?.chapter).toBe(1);
  expect(first.world?.surfaces).toBeGreaterThan(0);
  await inputSeconds(page, null, 11);
  const waiting = await observation(page);
  expect(waiting.world?.eventTime).toBe(0);
  expect(waiting.player?.position).toEqual(first.player?.position);
  await expect(page.locator('[data-ui="controls-hint"]')).toContainText(/E.*W.*Space/);
  await page.screenshot({ path: 'docs/qa/v2/city-awaiting-input.png' });
  await page.keyboard.press('e');
  await expect.poll(async () => (await observation(page)).world?.eventTime).toBeGreaterThan(.1);
  await skipCinematic(page);
  await expect(page.locator('[data-ui="chapter-label"]')).toContainText(/City Without People/i);
  expect(errors).toEqual([]);
});

test('E W and Space cannot wake or unpause the paused black opening', async ({ page }) => {
  await begin(page);
  await page.keyboard.press('Escape'); await phase(page, 'paused');
  // Space on the focused Resume button correctly activates it; test background input separately.
  await page.getByRole('heading', { name: 'Paused', exact: true }).click();
  const before = await observation(page);
  for (const key of ['e', 'w', 'Space']) {
    await page.keyboard.press(key); await inputSeconds(page, null, .25);
    await expect(page.locator('.tfd-ui'), `${key} outside an actionable control`).toHaveAttribute('data-phase', 'paused');
    expect((await observation(page)).world?.eventTime).toBe(0);
    expect((await observation(page)).player?.position).toEqual(before.player?.position);
  }
  await page.getByRole('button', { name: /^Resume$/ }).click();
  await phase(page, 'cinematic');
  await page.keyboard.press('Space');
  await expect.poll(async () => (await observation(page)).world?.eventTime).toBeGreaterThan(.1);
});

for (const key of ['w', 'Space']) test(`city accepts ${key} as wake input`, async ({ page }) => {
  await begin(page); await page.keyboard.press(key);
  await expect.poll(async () => (await observation(page)).world?.eventTime).toBeGreaterThan(.1);
  await skipCinematic(page); await phase(page, 'playing');
});

test('a real new V2 checkpoint survives reload without touching V1 save or settings', async ({ page }) => {
  const old = JSON.stringify({ version: 1, chapter: 7, unlocked: 7, completed: [1, 2, 3, 4, 5, 6], marker: 'QA legacy sentinel' });
  const settings = JSON.stringify({ volume: .1, brightness: 1.2, sensitivity: .8, reducedMotion: true });
  await page.addInitScript(({ old, settings }) => {
    if (!sessionStorage.getItem('qa-legacy-seeded')) {
      localStorage.setItem('twelve-final-doors-save-v1', old);
      localStorage.setItem('tfd-settings', settings);
      sessionStorage.setItem('qa-legacy-seeded', 'yes');
    }
  }, { old, settings });
  await begin(page); await page.keyboard.press('e'); await skipCinematic(page);
  await inputSeconds(page, 'w', .3);
  await page.reload();
  await page.getByRole('button', { name: /^Continue$/ }).click();
  await expect.poll(async () => (await observation(page)).world?.chapter).toBe(1);
  await page.keyboard.press('e'); await skipCinematic(page);
  const stored = await page.evaluate(() => ({ old: localStorage.getItem('twelve-final-doors-save-v1'), settings: localStorage.getItem('tfd-settings'), current: JSON.parse(localStorage.getItem('twelve-final-doors-save-v2')!) }));
  expect(stored.old).toBe(old); expect(stored.settings).toBe(settings);
  expect(stored.current.version).toBe(2); expect(stored.current.completed).toEqual([]);
});

test('native Space activates focused Resume without also skipping the pending wake', async ({ page }) => {
  await begin(page); await page.keyboard.press('Escape'); await phase(page, 'paused');
  const resume = page.getByRole('button', { name: /^Resume$/ });
  await expect(resume).toBeFocused();
  await page.keyboard.press('Space'); await phase(page, 'cinematic');
  expect((await observation(page)).world?.eventTime).toBe(0);
  await page.keyboard.press('e');
  await expect.poll(async () => (await observation(page)).world?.eventTime).toBeGreaterThan(.1);
});
