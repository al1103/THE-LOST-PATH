import type { Page } from '@playwright/test';
import { expect, readEarnedSave, readPlayerTelemetry, test } from './test-support';

const SAVE_KEY = 'ma-giau-lac-save-v1';
const QA_DIR = 'docs/qa/ma-giau-lac/cam02-lifecycle';

interface SaveProbe {
  blocked: boolean;
  attempts: number;
  failed: number;
  succeeded: number;
}

interface PhaseProbe {
  samples: string[];
  frame: number;
}

type ProbeWindow = Window & {
  __mglLifecycleSaveProbe?: SaveProbe;
  __mglLifecyclePhaseProbe?: PhaseProbe;
};

async function installSaveProbe(page: Page, blocked: boolean) {
  await page.addInitScript(({ saveKey, initiallyBlocked }) => {
    const original = Storage.prototype.setItem;
    const probe = { blocked: initiallyBlocked, attempts: 0, failed: 0, succeeded: 0 };
    (window as ProbeWindow).__mglLifecycleSaveProbe = probe;
    Storage.prototype.setItem = function (key: string, value: string) {
      const isRunSave = this === window.localStorage && key === saveKey;
      if (isRunSave) {
        probe.attempts++;
        if (probe.blocked) {
          probe.failed++;
          throw new DOMException('Injected run-save storage failure', 'QuotaExceededError');
        }
      }
      const result = original.call(this, key, value);
      if (isRunSave) probe.succeeded++;
      return result;
    };
  }, { saveKey: SAVE_KEY, initiallyBlocked: blocked });
}

async function readSaveProbe(page: Page) {
  return page.evaluate(() => {
    const probe = (window as ProbeWindow).__mglLifecycleSaveProbe;
    if (!probe) throw new Error('Run-save probe missing');
    return { ...probe };
  });
}

async function blockSave(page: Page, blocked: boolean) {
  await page.evaluate(value => {
    const probe = (window as ProbeWindow).__mglLifecycleSaveProbe;
    if (!probe) throw new Error('Run-save probe missing');
    probe.blocked = value;
  }, blocked);
}

async function waitForRenderedFrames(page: Page, count = 12) {
  await page.evaluate(frames => new Promise<void>(resolve => {
    let remaining = frames;
    const sample = () => {
      if (--remaining <= 0) resolve();
      else requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  }), count);
}

async function watchPausedFrames(page: Page) {
  await page.evaluate(() => {
    const probe: PhaseProbe = { samples: [], frame: 0 };
    (window as ProbeWindow).__mglLifecyclePhaseProbe = probe;
    const sample = () => {
      probe.samples.push(document.querySelector('[data-phase]')?.getAttribute('data-phase') ?? 'missing');
      probe.frame = requestAnimationFrame(sample);
    };
    probe.frame = requestAnimationFrame(sample);
  });
}

async function expectOnlyPausedFrames(page: Page) {
  await waitForRenderedFrames(page);
  const phases = await page.evaluate(() => {
    const probe = (window as ProbeWindow).__mglLifecyclePhaseProbe;
    if (!probe) throw new Error('Phase observer missing');
    cancelAnimationFrame(probe.frame);
    return probe.samples;
  });
  expect(phases.length, 'Observed actual UI frames across replay cleanup').toBeGreaterThan(1);
  expect([...new Set(phases)], 'Replay must never publish a playing frame before Resume').toEqual(['paused']);
}

async function startEarnedCs1(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  await expect(page.locator('[data-panel="cutscene"]')).toBeVisible();
  await expect.poll(async () => (await readEarnedSave(page))?.state?.seenCutscenes).toContain('cs1');
}

async function skipToGameplay(page: Page) {
  await page.locator('[data-ui-action="skip-cutscene"]').click();
  await expect(page.locator('[data-panel="cutscene"]')).toBeHidden();
  await expect(page.locator('[data-panel="playing"]')).toBeVisible();
  await expect(page.locator('canvas')).toBeFocused();
}

async function pauseGameplay(page: Page) {
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-panel="paused"]')).toBeVisible();
  await expect(page.locator('[data-phase]')).toHaveAttribute('data-phase', 'paused');
}

test('durably earns CS1 before its first playback finishes and Continue does not repeat it', async ({ page }) => {
  await startEarnedCs1(page);
  const earned = await readEarnedSave(page);
  expect(earned.product).toBe('ma-giau-lac');
  expect(earned.state.seenCutscenes).toEqual(['cs1']);
  await page.screenshot({ path: `${QA_DIR}/01-cs1-durable-while-visible.png` });
  await expect(page.locator('[data-panel="cutscene"]')).toBeVisible();

  await page.reload();
  const continueButton = page.getByRole('button', { name: 'Tiếp tục', exact: true });
  await expect(continueButton).toBeEnabled();
  await continueButton.click();
  await expect(page.locator('[data-panel="playing"]')).toBeVisible();
  await expect(page.locator('canvas')).toBeFocused();
  await waitForRenderedFrames(page);
  await expect(page.locator('[data-panel="cutscene"]')).toBeHidden();
  expect((await readEarnedSave(page)).state.seenCutscenes).toEqual(['cs1']);
});

test('a visible movie releases pointer lock and mouse Skip restores click-to-look gameplay', async ({ page }) => {
  await startEarnedCs1(page);
  await expect.poll(() => page.evaluate(() => document.pointerLockElement === null), 'Cinematic must release pointer ownership for the Skip button').toBe(true);
  await skipToGameplay(page);
  await page.locator('canvas').click({ position: { x: 640, y: 400 } });
  await expect.poll(() => page.evaluate(() => document.pointerLockElement === document.querySelector('canvas')), 'A real gameplay canvas click reacquires pointer lock').toBe(true);
  const before = await readPlayerTelemetry(page);
  await page.mouse.move(760, 400, { steps: 6 });
  await waitForRenderedFrames(page, 4);
  const after = await readPlayerTelemetry(page);
  const yawDelta = ((after.yawDeg - before.yawDeg + 540) % 360) - 180;
  expect(yawDelta, 'Moving the real mouse right turns the camera right').toBeLessThan(-2);
});
test('storage failure leaves controls live without RAF retries and a deliberate pause rearms one claim', async ({ page }) => {
  await installSaveProbe(page, true);
  await page.goto('/');
  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  await expect(page.locator('[data-panel="cutscene"]')).toBeHidden();
  await expect(page.locator('canvas')).toBeFocused();
  await waitForRenderedFrames(page);
  const initial = await readSaveProbe(page);
  expect(initial.failed).toBeGreaterThan(0);
  expect(initial.succeeded).toBe(0);
  expect(await readEarnedSave(page)).toBeNull();
  await waitForRenderedFrames(page);
  expect((await readSaveProbe(page)).attempts).toBe(initial.attempts);

  const before = await readPlayerTelemetry(page);
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(350);
  await page.keyboard.up('KeyW');
  const after = await readPlayerTelemetry(page);
  expect(Math.hypot(after.x - before.x, after.z - before.z), 'Failed claim must not take movement input').toBeGreaterThan(0.05);
  expect((await readSaveProbe(page)).attempts).toBe(initial.attempts);

  await pauseGameplay(page);
  await waitForRenderedFrames(page, 4);
  expect((await readSaveProbe(page)).attempts, 'One deliberate pause-save write').toBe(initial.attempts + 1);
  await page.getByRole('button', { name: 'Tiếp tục chơi', exact: true }).click();
  await expect.poll(async () => (await readSaveProbe(page)).attempts).toBe(initial.attempts + 2);
  await waitForRenderedFrames(page);
  expect((await readSaveProbe(page)).attempts, 'One rearmed claim, with no RAF write loop').toBe(initial.attempts + 2);
  await expect(page.locator('[data-panel="cutscene"]')).toBeHidden();
  await expect(page.locator('canvas')).toBeFocused();
});

test('a deliberate save after storage recovery drains pending CS1 without a new zone entry', async ({ page }) => {
  await installSaveProbe(page, true);
  await page.goto('/');
  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  await expect(page.locator('canvas')).toBeFocused();
  await waitForRenderedFrames(page);
  const blocked = await readSaveProbe(page);
  const poseBefore = await readPlayerTelemetry(page);
  await blockSave(page, false);
  await pauseGameplay(page);
  await waitForRenderedFrames(page, 4);
  expect((await readSaveProbe(page)).attempts).toBe(blocked.attempts + 1);
  const savedBeforeClaim = await readEarnedSave(page);
  expect(savedBeforeClaim.state.seenCutscenes ?? []).not.toContain('cs1');
  await expect(page.locator('[data-panel="cutscene"]')).toBeHidden();

  await page.getByRole('button', { name: 'Tiếp tục chơi', exact: true }).click();
  await expect(page.locator('[data-panel="cutscene"]')).toBeVisible();
  const claimed = await readEarnedSave(page);
  expect(claimed.state.seenCutscenes).toEqual(['cs1']);
  expect(claimed.state.checkpoint).toBe(savedBeforeClaim.state.checkpoint);
  expect(claimed.state.clues).toEqual(savedBeforeClaim.state.clues);
  expect(claimed.state.doors).toEqual(savedBeforeClaim.state.doors);
  expect((await readSaveProbe(page)).attempts).toBe(blocked.attempts + 2);
  await skipToGameplay(page);
  await waitForRenderedFrames(page);
  expect((await readSaveProbe(page)).attempts, 'Finishing a claimed movie does not save it again').toBe(blocked.attempts + 2);
  const poseAfter = await readPlayerTelemetry(page);
  expect(Math.hypot(poseAfter.x - poseBefore.x, poseAfter.z - poseBefore.z), 'No movement or zone re-entry was used to recover the pending event').toBeLessThan(0.04);
});

test('an older earned save keeps Continue valid but cannot acknowledge a failed new-run claim', async ({ page }) => {
  await installSaveProbe(page, false);
  await startEarnedCs1(page);
  await skipToGameplay(page);
  await pauseGameplay(page);
  await page.getByRole('button', { name: 'Về màn hình chính', exact: true }).click();
  await expect(page.locator('[data-panel="menu"]')).toBeVisible();
  const oldEarned = await readEarnedSave(page);
  expect(oldEarned.state.seenCutscenes).toEqual(['cs1']);
  await expect(page.getByRole('button', { name: 'Tiếp tục', exact: true })).toBeEnabled();
  await blockSave(page, true);

  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  await expect(page.locator('canvas')).toBeFocused();
  await expect(page.locator('[data-panel="cutscene"]')).toBeHidden();
  await waitForRenderedFrames(page);
  const failed = await readSaveProbe(page);
  expect(failed.failed).toBeGreaterThan(0);
  expect(await readEarnedSave(page)).toEqual(oldEarned);
  await waitForRenderedFrames(page);
  expect((await readSaveProbe(page)).attempts).toBe(failed.attempts);

  await pauseGameplay(page);
  await page.getByRole('button', { name: 'Về màn hình chính', exact: true }).click();
  await expect(page.locator('[data-panel="menu"]')).toBeVisible();
  const continueButton = page.getByRole('button', { name: 'Tiếp tục', exact: true });
  await expect(continueButton).toBeEnabled();
  await continueButton.click();
  await expect(page.locator('canvas')).toBeFocused();
  await waitForRenderedFrames(page);
  await expect(page.locator('[data-panel="cutscene"]')).toBeHidden();
  expect(await readEarnedSave(page)).toEqual(oldEarned);
});

test('pause replay hides the pause controls and skip restores paused focus before explicit Resume', async ({ page }) => {
  await installSaveProbe(page, false);
  await startEarnedCs1(page);
  await skipToGameplay(page);
  const poseBefore = await readPlayerTelemetry(page);
  await pauseGameplay(page);
  const earned = await readEarnedSave(page);
  const writes = (await readSaveProbe(page)).attempts;
  await watchPausedFrames(page);
  await page.locator('[data-panel="paused"] [data-cutscene-id="cs1"]').click();
  await expect(page.locator('[data-panel="cutscene"]')).toBeVisible();
  await expect(page.locator('[data-panel="paused"]')).toBeHidden();
  await expect(page.locator('[data-panel="playing"]')).toBeHidden();
  await expect(page.locator('[data-phase]')).toHaveAttribute('data-phase', 'paused');
  await expect(page.locator('[data-ui-action="skip-cutscene"]')).toBeFocused();
  // Deliberate UI fault injection: hidden controls must not break the active replay session.
  for (const action of ['resume', 'retry', 'menu']) {
    await page.locator(`[data-panel="paused"] [data-ui-action="${action}"]`).evaluate(button => (button as HTMLButtonElement).click());
    await waitForRenderedFrames(page, 2);
    await expect(page.locator('[data-panel="cutscene"]')).toBeVisible();
    await expect(page.locator('[data-phase]')).toHaveAttribute('data-phase', 'paused');
    expect(await readEarnedSave(page)).toEqual(earned);
    expect((await readSaveProbe(page)).attempts).toBe(writes);
  }
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-panel="cutscene"]')).toBeVisible();
  await page.screenshot({ path: `${QA_DIR}/02-paused-replay-visible.png` });

  await page.locator('[data-ui-action="skip-cutscene"]').click();
  await expect(page.locator('[data-panel="cutscene"]')).toBeHidden();
  await expect(page.locator('[data-panel="paused"]')).toBeVisible();
  const resumeButton = page.getByRole('button', { name: 'Tiếp tục chơi', exact: true });
  await expect(resumeButton).toBeFocused();
  await page.screenshot({ path: `${QA_DIR}/03-paused-menu-restored.png` });
  await expectOnlyPausedFrames(page);
  expect((await readSaveProbe(page)).attempts, 'Replay and skip do not write save data').toBe(writes);
  expect(await readEarnedSave(page)).toEqual(earned);

  await resumeButton.click();
  await expect(page.locator('canvas')).toBeFocused();
  const restored = await readPlayerTelemetry(page);
  expect(Math.hypot(restored.x - poseBefore.x, restored.z - poseBefore.z)).toBeLessThan(0.04);
  expect(restored.yawDeg).toBe(poseBefore.yawDeg);
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(350);
  await page.keyboard.up('KeyW');
  const moved = await readPlayerTelemetry(page);
  expect(Math.hypot(moved.x - restored.x, moved.z - restored.z), 'Movement works after explicit Resume').toBeGreaterThan(0.05);
});

test('natural completion of pause replay stays paused through cleanup and restores the canvas only on Resume', async ({ page }) => {
  test.setTimeout(120_000);
  await installSaveProbe(page, false);
  await startEarnedCs1(page);
  await skipToGameplay(page);
  const poseBefore = await readPlayerTelemetry(page);
  await pauseGameplay(page);
  const earned = await readEarnedSave(page);
  const writes = (await readSaveProbe(page)).attempts;
  await watchPausedFrames(page);
  await page.locator('[data-panel="paused"] [data-cutscene-id="cs1"]').click();
  const movie = page.locator('[data-panel="cutscene"]');
  await expect(movie).toBeVisible();
  // Real presenter time is frame-clamped; shared software rendering can take longer than CS1's 13 seconds.
  await expect(movie).toBeHidden({ timeout: 90_000 });
  await expect(page.locator('[data-panel="paused"]')).toBeVisible();
  const resumeButton = page.getByRole('button', { name: 'Tiếp tục chơi', exact: true });
  await expect(resumeButton).toBeFocused();
  await expectOnlyPausedFrames(page);
  expect((await readSaveProbe(page)).attempts).toBe(writes);
  expect(await readEarnedSave(page)).toEqual(earned);

  await resumeButton.click();
  await expect(page.locator('canvas')).toBeFocused();
  await expect(page.locator('[data-panel="playing"]')).toBeVisible();
  const restored = await readPlayerTelemetry(page);
  expect(Math.hypot(restored.x - poseBefore.x, restored.z - poseBefore.z)).toBeLessThan(0.04);
  expect(restored.yawDeg).toBe(poseBefore.yawDeg);
});
