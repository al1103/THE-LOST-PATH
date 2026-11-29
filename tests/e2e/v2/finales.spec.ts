import { expect, test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { CHAPTERS } from '../../../src/content/chapters';
import { createWorld } from '../../../src/world';
import type { EndingChoice } from '../../../src/contracts';
import { inputSeconds, observation, observe, phase } from './observe';
import { WalkingRoute } from './navigation';
import { sourceSnapshot } from './evidence';

// Created ONLY by the actual-input journey after earning chapter12. No fabricated save fallback.
test.use({ storageState: 'docs/qa/v2/profiles/earned-white.json' });

for (const branch of ['erase', 'sacrifice', 'loop'] as EndingChoice[]) test(`earned final checkpoint → ${branch} 3D action → credits → postcredit`, async ({ page }, testInfo) => {
  test.setTimeout(180_000);
  const sources = sourceSnapshot(), errors: string[] = [], hmr: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (/\[vite\].*(hot updated|page reload)/i.test(message.text())) hmr.push(message.text()); });
  await observe(page); await page.goto('/');
  await page.getByRole('button', { name: /^Continue$/ }).click();
  await expect.poll(async () => (await observation(page)).world?.chapter).toBe(12);
  await expect(page.locator('[data-ui="hud"]')).toBeHidden();
  // Let the complete authored white-room dialogue play; this path does not skip it.
  await phase(page, 'cinematic');
  await expect(page.locator('.tfd-ui')).toHaveAttribute('data-phase', 'playing', { timeout: 65_000 });
  const route = new WalkingRoute(page, createWorld(CHAPTERS[11]));
  try {
    await route.target('final-chair'); await page.keyboard.press('e'); await phase(page, 'choice');
    await page.locator('[data-ui="choices"] button').click();
    if (await page.locator('.tfd-ui').getAttribute('data-phase') === 'cinematic') await expect(page.locator('.tfd-ui')).toHaveAttribute('data-phase', 'playing', { timeout: 65_000 });
    await route.target('final-choice'); await page.keyboard.press('e'); await phase(page, 'choice');
    const choices = page.locator('[data-ui="choices"] button');
    await expect(choices).toHaveCount(3);
    await expect(choices).toHaveText([/Erase the system/i, /Take his place/i, /begin the loop/i]);
    const before = await page.evaluate(() => JSON.parse(localStorage.getItem('twelve-final-doors-save-v2')!));
    await choices.nth(branch === 'erase' ? 0 : branch === 'sacrifice' ? 1 : 2).click();
    await expect.poll(async () => (await observation(page)).world?.event).toBe(branch);
    await inputSeconds(page, null, .2);
    const actionStart = await observation(page), actor = actionStart.world?.actors[`ending-${branch}`];
    expect(actor, 'The ending needs actual scene actors').toBeDefined(); expect(actor?.visible).toBe(true);
    await inputSeconds(page, null, 1.3);
    const actionNext = await observation(page);
    expect(actionNext.world?.actors[`ending-${branch}`].visual, 'Actual 3D transforms/materials must change, not only subtitle text').not.toBe(actor?.visual);
    await page.screenshot({ path: `docs/qa/v2/ending-${branch}-action.png`, style: '.tfd-ui { visibility:hidden !important }' });
    await expect(page.locator('.tfd-ui')).toHaveAttribute('data-phase', 'credits', { timeout: 35_000 });
    if (branch === 'sacrifice') await page.getByRole('button', { name: /Skip credits/i }).click();
    else if (branch === 'loop') await page.keyboard.press('Space');
    await expect(page.locator('.tfd-ui')).toHaveAttribute('data-phase', 'postcredit', { timeout: 30_000 });
    await expect(page.locator('[data-ui="postcredit-message"]')).toContainText('You have completed twelve chapters.', { timeout: 10_000 });
    await expect(page.locator('[data-ui="postcredit-notice"]')).toContainText(/Local gameplay recording|Gameplay recording unavailable.*reconstructed local scene/);
    const postcredit = await observation(page);
    expect(postcredit.world?.actors['postcredit-phone']).toBeDefined();
    await page.screenshot({ path: `docs/qa/v2/ending-${branch}-phone.png` });
    await expect(page.locator('[data-ui="postcredit-message"]')).toContainText('But who is playing this game?', { timeout: 10_000 });
    await expect(page.locator('.tfd-ui')).toHaveAttribute('data-phase', 'ending', { timeout: 10_000 });
    const finished = await page.evaluate(() => JSON.parse(localStorage.getItem('twelve-final-doors-save-v2')!));
    expect(finished.lastEnding).toBe(branch); expect(finished.completed).toEqual(Array.from({ length: 12 }, (_, index) => index + 1));
    expect(finished.history).toHaveLength(before.history.length + 1);
    if (branch === 'loop') {
      await page.getByRole('button', { name: /Return to the city/i }).click();
      await expect.poll(async () => (await observation(page)).world?.chapter).toBe(1);
      await phase(page, 'cinematic');
      const loop = await page.evaluate(() => JSON.parse(localStorage.getItem('twelve-final-doors-save-v2')!));
      expect(loop.chapter).toBe(1); expect(loop.completed).toEqual([]); expect(loop.run).toBe(finished.run + 1);
      expect(loop.history).toEqual(finished.history); expect(loop.collected).toEqual(finished.collected);
      expect((await observation(page)).world?.eventTime).toBe(0);
    }
    expect(errors).toEqual([]); expect(hmr).toEqual([]); expect(sourceSnapshot()).toEqual(sources);
    mkdirSync('docs/qa/v2/profiles', { recursive: true });
    await page.context().storageState({ path: `docs/qa/v2/profiles/earned-ending-${branch}.json` });
    const evidence = { source: 'http://127.0.0.1:5174', sources, branch, actionStart, actionNext, postcredit, before, finished, errors, hmr };
    writeFileSync(`docs/qa/v2/finale-${branch}.json`, JSON.stringify(evidence, null, 2));
    await testInfo.attach('actual-finale', { body: JSON.stringify(evidence), contentType: 'application/json' });
  } finally { route.dispose(); }
});
