import type { Page } from '@playwright/test';
import { expect, test, readEarnedSave, RealisticNavigator, readPlayerTelemetry, skipCutsceneIfShown } from './test-support';
import { NARRATIVE_COPY } from '../../../src/ma-giau-lac/content/narrative';

const MAP_NOTE_WORLD = { x: -1.58, z: 0.68 };
const WELL_PAPER_WORLD = { x: -9.1, z: -3.1 };
const YARD_NOTICE_WORLD = { x: 16.0, z: -4.09 };
const POND_LETTER_WORLD = { x: -17.08, z: -11.27 };
const LANE_RETURN_WORLD = { x: 0, z: -2.6 };
const LANE_SOUTH_WORLD = { x: -14.5, z: -14.4 };

// Empirically-derived grids (narrower than a blind full sweep) to keep each
// aim pass fast: cart note sits low and close so it needs a steep downward
// look, while the well/yard/pond props sit closer to eye level.
const MAP_NOTE_PITCH_LEVELS = [-28, -32, -36, -24, -40, -20, -44];
const MAP_NOTE_YAW_OFFSETS = [0, -10, 10, -20, 20, -30, 30];
const PROP_PITCH_LEVELS = [0, -8, -16, 8, -24, 16, -32, 24, -40];
const PROP_YAW_OFFSETS = [0, -10, 10, -20, 20, -30, 30, -40, 40];

async function startRun(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  await skipCutsceneIfShown(page);
  await expect(page.getByText('MỤC TIÊU HIỆN TẠI')).toBeVisible();
  await expect(page.locator('canvas')).toBeFocused();
}

async function openVillageGate(page: Page) {
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(2200);
  await page.keyboard.up('KeyW');
  await expect(page.getByRole('button', { name: /Cổng phên tre đầu xóm: Mở cửa/ })).toBeVisible({ timeout: 5000 });
  await page.keyboard.down('KeyQ');
  await page.waitForTimeout(220);
  await page.keyboard.press('KeyE');
  await page.keyboard.up('KeyQ');
  await expect.poll(async () => (await readEarnedSave(page))?.state?.doors?.['village-gate']?.open).toBe(true);
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(1500);
  await page.keyboard.up('KeyW');
}

test.describe('story clue progression (map note, well, communal yard, pond house)', () => {
  test('shows the pre-map objective, then the post-map objective after inspecting the cart note', async ({ page }) => {
    test.setTimeout(150_000);
    await startRun(page);
    await expect(page.locator('[data-value="objective"]')).toHaveText(NARRATIVE_COPY.hud.beforeMap);

    const nav = new RealisticNavigator(page);
    await nav.init();
    await nav.walkToward(MAP_NOTE_WORLD.x, MAP_NOTE_WORLD.z, 0.9);
    const found = await nav.aimUntilPromptShows(page, 'họa đồ', MAP_NOTE_PITCH_LEVELS, MAP_NOTE_YAW_OFFSETS);
    expect(found, 'camera should be able to line up on the map-note prop near the cart').toBe(true);
    await page.keyboard.press('KeyE');

    await expect(page.locator('[data-value="toast"]')).toContainText('họa đồ giấy dó nhắc đến giếng đá');
    await expect(page.locator('[data-value="objective"]')).toHaveText(NARRATIVE_COPY.hud.afterMap);
    await expect.poll(async () => (await readEarnedSave(page))?.state?.clues).toContain('paper-map');
  });

  test('rejects the communal-yard notice before the well paper is collected', async ({ page }) => {
    test.setTimeout(240_000);
    await startRun(page);
    const nav = new RealisticNavigator(page);
    await nav.init();
    await openVillageGate(page);

    await nav.walkToward(YARD_NOTICE_WORLD.x, YARD_NOTICE_WORLD.z, 1.3);
    const found = await nav.aimUntilPromptShows(page, 'tìm trẻ', PROP_PITCH_LEVELS, PROP_YAW_OFFSETS);
    expect(found, 'camera should be able to line up on the communal-yard notice').toBe(true);
    await page.keyboard.press('KeyE');

    await expect(page.locator('[data-value="toast"]')).toHaveText(NARRATIVE_COPY.feedback.yardTooEarly);
    expect((await readEarnedSave(page)).state.clues).toEqual([]);
    expect((await readEarnedSave(page)).state.completedLandmarks).toEqual([]);
  });

  test('collects well -> communal yard -> pond clues in order with matching objective and checkpoint updates', async ({ page }) => {
    test.setTimeout(480_000);
    await startRun(page);
    const nav = new RealisticNavigator(page);
    await nav.init();
    await openVillageGate(page);

    await nav.walkToward(WELL_PAPER_WORLD.x, WELL_PAPER_WORLD.z, 1.3);
    let found = await nav.aimUntilPromptShows(page, 'giếng', PROP_PITCH_LEVELS, PROP_YAW_OFFSETS);
    expect(found, 'camera should line up on the well paper').toBe(true);
    await page.keyboard.press('KeyE');
    await expect(page.locator('[data-value="toast"]')).toContainText('Cò là em út');
    await expect(page.locator('[data-value="objective"]')).toHaveText(NARRATIVE_COPY.hud.afterWell);
    await expect.poll(async () => (await readEarnedSave(page))?.state?.checkpoint).toBe('well');

    await page.keyboard.press('KeyE');
    await expect(page.locator('[data-value="toast"]')).toHaveText(NARRATIVE_COPY.feedback.clueRepeated);

    await nav.walkToward(LANE_RETURN_WORLD.x, LANE_RETURN_WORLD.z, 1.2);
    await nav.walkToward(YARD_NOTICE_WORLD.x, YARD_NOTICE_WORLD.z, 1.3);
    found = await nav.aimUntilPromptShows(page, 'tìm trẻ', PROP_PITCH_LEVELS, PROP_YAW_OFFSETS);
    expect(found, 'camera should line up on the communal-yard notice').toBe(true);
    await page.keyboard.press('KeyE');
    await expect(page.locator('[data-value="toast"]')).toContainText('Cò thuộc nhà họ Trần');
    await expect(page.locator('[data-value="objective"]')).toHaveText(NARRATIVE_COPY.hud.afterYard);
    await expect.poll(async () => (await readEarnedSave(page))?.state?.checkpoint).toBe('communal-yard');

    await nav.walkToward(LANE_SOUTH_WORLD.x, LANE_SOUTH_WORLD.z, 1.4);
    await nav.walkToward(POND_LETTER_WORLD.x, POND_LETTER_WORLD.z, 1.3);
    found = await nav.aimUntilPromptShows(page, 'phản', PROP_PITCH_LEVELS, PROP_YAW_OFFSETS);
    expect(found, 'camera should line up on the pond-house letter').toBe(true);
    await page.keyboard.press('KeyE');
    await expect(page.locator('[data-value="toast"]')).toContainText('Văn Lộc là anh');
    await expect(page.locator('[data-value="objective"]')).toHaveText(NARRATIVE_COPY.hud.afterPond);
    await expect.poll(async () => (await readEarnedSave(page))?.state?.checkpoint).toBe('pond');

    const finalSave = await readEarnedSave(page);
    expect(finalSave.state.clues).toEqual(['clue-well-youngest', 'clue-yard-household', 'clue-pond-brothers']);
    expect(finalSave.state.completedLandmarks).toEqual(['well', 'communal-yard', 'pond']);
  });

  test('persists the checkpoint and collected clues after reloading mid-playthrough', async ({ page }) => {
    test.setTimeout(420_000);
    await startRun(page);
    const nav = new RealisticNavigator(page);
    await nav.init();
    await openVillageGate(page);

    await nav.walkToward(WELL_PAPER_WORLD.x, WELL_PAPER_WORLD.z, 1.3);
    let found = await nav.aimUntilPromptShows(page, 'giếng', PROP_PITCH_LEVELS, PROP_YAW_OFFSETS);
    expect(found).toBe(true);
    await page.keyboard.press('KeyE');
    await expect.poll(async () => (await readEarnedSave(page))?.state?.checkpoint).toBe('well');

    await nav.walkToward(LANE_RETURN_WORLD.x, LANE_RETURN_WORLD.z, 1.2);
    await nav.walkToward(YARD_NOTICE_WORLD.x, YARD_NOTICE_WORLD.z, 1.3);
    found = await nav.aimUntilPromptShows(page, 'tìm trẻ', PROP_PITCH_LEVELS, PROP_YAW_OFFSETS);
    expect(found).toBe(true);
    await page.keyboard.press('KeyE');
    await expect.poll(async () => (await readEarnedSave(page))?.state?.checkpoint).toBe('communal-yard');

    const earnedBeforeReload = await readEarnedSave(page);
    expect(earnedBeforeReload.state.clues).toEqual(['clue-well-youngest', 'clue-yard-household']);

    await page.reload();
    const continueButton = page.getByRole('button', { name: 'Tiếp tục', exact: true });
    await expect(continueButton).toBeEnabled();
    await continueButton.click();
    await expect(page.getByText('MỤC TIÊU HIỆN TẠI')).toBeVisible();
    await expect(page.locator('canvas')).toBeFocused();
    await expect(page.locator('[data-value="objective"]')).toHaveText(NARRATIVE_COPY.hud.afterYard);

    const earnedAfterReload = await readEarnedSave(page);
    expect(earnedAfterReload.state.checkpoint).toBe('communal-yard');
    expect(earnedAfterReload.state.clues).toEqual(['clue-well-youngest', 'clue-yard-household']);
  });
});

test('diagnostic: confirms real player telemetry via the F9 dev overlay stays stable after a short walk', async ({ page }) => {
  await startRun(page);
  const before = await readPlayerTelemetry(page);
  expect(before.x).toBeCloseTo(0, 1);
  expect(before.z).toBeCloseTo(4.4, 1);
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(600);
  await page.keyboard.up('KeyW');
  const after = await readPlayerTelemetry(page);
  expect(after.z).toBeLessThan(before.z);
});
