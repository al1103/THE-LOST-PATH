import { expect, test } from '@playwright/test';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { CHAPTERS } from '../../../src/content/chapters';
import { createWorld } from '../../../src/world';
import { begin, inputSeconds, observation, observe, phase, skipCinematic } from './observe';
import { WalkingRoute } from './navigation';
import { sourceSnapshot } from './evidence';
const partialCity = 'docs/qa/v2/profiles/latest-actual-city-attempt.json';
test.use({ storageState: existsSync(partialCity) ? partialCity : undefined });

test('new city optional discoveries and physical tower route lead directly to the station', async ({ page }, testInfo) => {
  test.setTimeout(300_000);
  const sources = sourceSnapshot();
  await testInfo.attach('source-start', { body: JSON.stringify(sources, null, 2), contentType: 'application/json' });
  const errors: string[] = [], hmr: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (/\[vite\].*(hot updated|page reload)/i.test(message.text())) hmr.push(message.text()); });
  await observe(page); await page.goto('/');
  const resume = page.getByRole('button', { name: /^Continue$/ });
  if (await resume.isEnabled()) await resume.click(); else await page.getByRole('button', { name: /^Begin story/ }).click();
  await phase(page, 'cinematic');
  await page.keyboard.press('e'); await skipCinematic(page);
  const route = new WalkingRoute(page, createWorld(CHAPTERS[0]));
  const evidence: unknown[] = [];
  try {
    for (const id of ['c01-doc-1', 'c01-doc-2']) {
      const collected: string[] = await page.evaluate(() => JSON.parse(localStorage.getItem('twelve-final-doors-save-v2')!).collected);
      if (collected.includes(id)) { evidence.push({ id, previousActualRead: true, profile: partialCity }); continue; }
      await route.target(id); await page.keyboard.press('e'); await phase(page, 'journal');
      const document = CHAPTERS[0].documents.find(document => document.id === id)!;
      await expect(page.getByRole('heading', { name: document.title })).toBeVisible();
      evidence.push({ id, observed: await observation(page), actualDocument: document.title });
      await page.screenshot({ path: `docs/qa/v2/${id}.png` });
      await page.getByRole('button', { name: 'Back', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Journal', exact: true })).toBeVisible();
      await page.getByRole('button', { name: 'Close journal', exact: true }).click();
      await phase(page, 'playing');
    }
    for (const step of CHAPTERS[0].steps) {
      await route.target(step.id); await page.keyboard.press('e'); await phase(page, 'choice');
      const options = page.locator('[data-ui="choices"] button'); await expect(options).toHaveCount(1); await options.click();
      await expect.poll(async () => (await observation(page)).world?.step).toBe(CHAPTERS[0].steps.indexOf(step) + 1);
      if (await page.locator('.tfd-ui').getAttribute('data-phase') === 'cinematic') {
        await inputSeconds(page, null, .8); evidence.push({ id: step.id, observed: await observation(page) });
        await page.screenshot({ path: `docs/qa/v2/${step.id}.png` }); await skipCinematic(page);
      }
    }
    await route.target('exit'); await page.keyboard.press('e');
    await phase(page, 'cinematic');
    await page.getByRole('button', { name: /Skip cinematic/i }).click();
    await expect.poll(async () => (await observation(page)).world?.chapter).toBe(2);
    if (await page.locator('.tfd-ui').getAttribute('data-phase') === 'cinematic') await skipCinematic(page);
    await expect(page.locator('[data-ui="chapter-label"]')).toContainText(/Train Without a Destination/i);
    const save = await page.evaluate(() => JSON.parse(localStorage.getItem('twelve-final-doors-save-v2')!));
    expect(save.completed).toEqual([1]); expect(save.chapter).toBe(2); expect(save.collected).toEqual(expect.arrayContaining(['c01-doc-1', 'c01-doc-2']));
    const sourcesAfter = sourceSnapshot();
    await testInfo.attach('source-finish', { body: JSON.stringify(sourcesAfter, null, 2), contentType: 'application/json' });
    expect(errors).toEqual([]); expect(hmr, 'Source changed during this run; do not call it a stable journey').toEqual([]);
    expect(sourcesAfter, 'Runtime source changed during the input journey').toEqual(sources);
    mkdirSync('docs/qa/v2/profiles', { recursive: true });
    await page.context().storageState({ path: 'docs/qa/v2/profiles/earned-station.json' });
    await page.screenshot({ path: 'docs/qa/v2/earned-station.png' });
    writeFileSync('docs/qa/v2/city-station.json', JSON.stringify({ testedAt: new Date().toISOString(), source: 'http://127.0.0.1:5174', input: 'real WASD/E and visible choice buttons; geometry planning only', save, evidence, errors, hmr }, null, 2));
  } finally {
    mkdirSync('docs/qa/v2/profiles', { recursive: true });
    await page.context().storageState({ path: 'docs/qa/v2/profiles/latest-actual-city-attempt.json' });
    const current = await observation(page).catch(() => null);
    const audit = { sources, sourcesAfter: sourceSnapshot(), errors, hmr, current, evidence };
    writeFileSync('docs/qa/v2/latest-city-attempt.json', JSON.stringify(audit, null, 2));
    await testInfo.attach('attempt-audit', { body: JSON.stringify(audit), contentType: 'application/json' });
    route.dispose();
  }
});

// Continuation cases consume only checkpoints exported by earlier actual-input cases.
for (let id = 2; id <= 11; id++) test.describe(`actual continuation chapter ${id}`, () => {
  const previous = id === 2 ? 'docs/qa/v2/profiles/earned-station.json' : `docs/qa/v2/profiles/earned-chapter-${String(id).padStart(2, '0')}.json`;
  test.use({ storageState: previous });
  test(`earned chapter ${id} → chapter ${id + 1} using physical actions`, async ({ page }, testInfo) => {
    test.setTimeout(600_000);
    const sources = sourceSnapshot(), errors: string[] = [], hmr: string[] = [], evidence: unknown[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (/\[vite\].*(hot updated|page reload)/i.test(message.text())) hmr.push(message.text()); });
    await observe(page); await page.goto('/'); await page.getByRole('button', { name: /^Continue$/ }).click();
    await expect.poll(async () => (await observation(page)).world?.chapter).toBe(id);
    if (await page.locator('.tfd-ui').getAttribute('data-phase') === 'cinematic') await skipCinematic(page);
    await phase(page, 'playing');
    const route = new WalkingRoute(page, createWorld(CHAPTERS[id - 1]));
    const syncWorld = async () => {
      const o = await observation(page), w = o.world!;
      route.world.update(0, { time: w.time, memory: w.mirror, progress: w.step, gravity: w.gravity, threat: 0, water: w.water, player: o.player!.position as [number, number, number], gaze: [0, 0, -1], state: w.state, cinematic: null, reducedMotion: false, ending: null, postcredit: -1 });
    };
    const climb = async (height: number) => { await page.keyboard.press('e'); await expect.poll(async () => (await observation(page)).player?.feet).toBeGreaterThan(height - .15); };
    const jump = async (key: string, seconds: number, height: number) => {
      await page.keyboard.press('Space'); await inputSeconds(page, key, seconds); await inputSeconds(page, null, .8);
      expect((await observation(page)).player?.grounded).toBe(true); expect((await observation(page)).player!.feet).toBeGreaterThan(height - .2);
    };
    try {
      if (id === 7) {
        await route.move(5.5, 17); const before = await observation(page);
        await inputSeconds(page, 'd', .5); await inputSeconds(page, null, 1.5);
        await expect.poll(async () => (await observation(page)).player?.falls).toBeGreaterThan(before.player!.falls);
        evidence.push({ action: 'real void fall and safe-ledge recovery', before, after: await observation(page) });
      }
      let deathRetryVerified = false;
      for (let index = 0; index < CHAPTERS[id - 1].steps.length; index++) {
        const step = CHAPTERS[id - 1].steps[index]; await syncWorld();
        if (id === 4 && step.id.startsWith('loop-')) {
          await route.move(0, 1); await inputSeconds(page, 'w', .45);
          await expect.poll(async () => (await observation(page)).world?.loop).toBe(index);
          evidence.push({ action: 'crossed actual loop gate', observed: await observation(page) });
        }
        if (step.id === 'park-mirror' || step.id === 'mirror-path') { await page.keyboard.press('q'); await syncWorld(); }
        if (step.id === 'mirror-shards') await page.keyboard.down('c');
        if (step.id === 'floating-raft') {
          await route.move(-2, -13); await climb(.95); await route.move(-4, -13); await climb(2);
          evidence.push({ action: 'climbed visible intermediate step and raised raft', observed: await observation(page) });
        }
        if (step.id === 'bell-one') {
          await route.move(-5, 10.5); await climb(.65); await jump('w', .55, 1);
        }
        if (step.id === 'bell-two') {
          await route.move(-3, 4.5); await climb(2); await route.move(4.5, .5); await jump('d', .55, 3);
        }
        if (step.id === 'bell-three') { await route.move(6, -6.5); await climb(4); }
        await route.target(step.id);
        await page.keyboard.press('e'); await phase(page, 'choice');
        if (['house-album', 'machine-cooling', 'park-ride'].includes(step.id)) await inputSeconds(page, null, step.id === 'park-ride' ? 6.2 : 3.2);
        if (['park-wheel', 'machine-control'].includes(step.id)) await expect(page.locator('[data-ui="choice-text"]')).toContainText('GREEN', { timeout: 6000 });
        const choice = step.id === 'machine-decision' ? 'shutdown' : step.id === 'control-decision' ? 'trust' : step.action;
        await page.locator(`[data-ui="choices"] button[data-choice="${choice}"]`).click();
        await expect.poll(async () => (await observation(page)).world?.step).toBe(index + 1);
        if (step.id === 'mirror-shards') await page.keyboard.up('c');
        if (step.id === 'fuse-c') expect((await observation(page)).events.filter(event => event.chapter === 2 && ['train-power', 'passenger-turn'].includes(event.event))).toEqual([]);
        if (await page.locator('.tfd-ui').getAttribute('data-phase') === 'cinematic') {
          await inputSeconds(page, null, .7); evidence.push({ id: step.id, cinematic: await observation(page) });
          await page.screenshot({ path: `docs/qa/v2/c${id}-${step.id}.png` });
          if (['station-power', 'pod-twelve', 'lab-breaker', 'temple-bell', 'apocalypse-switch', 'control-first'].includes(step.id)) await expect(page.locator('.tfd-ui')).toHaveAttribute('data-phase', 'playing', { timeout: 65_000 });
          else await skipCinematic(page);
        }
        evidence.push({ id: step.id, observed: await observation(page) });
        if (id === 2 && step.id === 'station-power' && !deathRetryVerified) {
          await route.move(10, -3); const pose = (await observation(page)).player!.position;
          await route.face(pose[0], pose[2] + 10);
          await expect(page.locator('.tfd-ui')).toHaveAttribute('data-phase', 'dead', { timeout: 35_000 });
          const death = await observation(page);
          await page.screenshot({ path: 'docs/qa/v2/station-real-death.png' });
          await page.getByRole('button', { name: 'Retry chapter', exact: true }).click();
          const confirmation = page.getByRole('button', { name: 'Confirm', exact: true });
          if (await confirmation.isVisible()) await confirmation.click();
          await expect.poll(async () => (await observation(page)).world?.step).toBe(0);
          if (await page.locator('.tfd-ui').getAttribute('data-phase') === 'cinematic') await skipCinematic(page);
          const retrySave = await page.evaluate(() => JSON.parse(localStorage.getItem('twelve-final-doors-save-v2')!));
          expect(retrySave.completed).toEqual([1]); expect(retrySave.chapter).toBe(2);
          evidence.push({ action: 'actual enemy death → visible Retry → same earned chapter', death, after: await observation(page), save: retrySave });
          deathRetryVerified = true; index = -1; continue;
        }
        if (step.id === 'station-power') expect((await observation(page)).events.some(event => event.event === 'passenger-turn' && event.step === index + 1)).toBe(true);
        if (step.id === 'temple-gravity') {
          await page.keyboard.press('g'); await inputSeconds(page, null, .1);
          expect((await observation(page)).world?.actors['surface-temple-gravity-bridge-1'].visible).toBe(false);
          await page.keyboard.press('g'); await inputSeconds(page, null, .1);
          expect((await observation(page)).world?.actors['surface-temple-gravity-bridge-1'].visible).toBe(true);
        }
      }
      await syncWorld(); await route.target('exit'); await page.keyboard.press('e');
      if (await page.locator('.tfd-ui').getAttribute('data-phase') === 'cinematic') await page.getByRole('button', { name: /Skip cinematic/i }).click();
      await expect.poll(async () => (await observation(page)).world?.chapter).toBe(id + 1);
      const save = await page.evaluate(() => JSON.parse(localStorage.getItem('twelve-final-doors-save-v2')!));
      expect(save.completed).toEqual(Array.from({ length: id }, (_, index) => index + 1));
      const next = id === 11 ? 'docs/qa/v2/profiles/earned-white.json' : `docs/qa/v2/profiles/earned-chapter-${String(id + 1).padStart(2, '0')}.json`;
      await page.context().storageState({ path: next });
      await page.screenshot({ path: `docs/qa/v2/earned-after-chapter-${id}.png` });
      expect(errors).toEqual([]); expect(hmr).toEqual([]); expect(sourceSnapshot()).toEqual(sources);
    } finally {
      const audit = { id, sources, sourcesAfter: sourceSnapshot(), errors, hmr, evidence, current: await observation(page).catch(() => null) };
      await page.context().storageState({ path: `docs/qa/v2/profiles/latest-actual-chapter-${id}-attempt.json` });
      writeFileSync(`docs/qa/v2/journey-chapter-${id}.json`, JSON.stringify(audit, null, 2));
      await testInfo.attach('actual-chapter-audit', { body: JSON.stringify(audit), contentType: 'application/json' });
      route.dispose();
    }
  });
});
