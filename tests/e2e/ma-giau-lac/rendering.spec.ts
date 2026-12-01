import { expect, test, sampleLitScene, settleRendering, skipCutsceneIfShown } from './test-support';

test('renders the lit scene through successive viewport changes without framebuffer failures', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  await skipCutsceneIfShown(page);
  const canvas = page.locator('canvas');
  await expect(canvas).toBeFocused();
  await page.keyboard.press('f');

  for (const viewport of [{ width: 1280, height: 800 }, { width: 960, height: 640 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(viewport);
    await settleRendering(page);
    await expect(page.getByText('MỤC TIÊU HIỆN TẠI')).toBeVisible();
    await expect.poll(async () => {
      const samples = await sampleLitScene(page);
      return !samples.contextLost && samples.width > 0 && samples.height > 0
        && samples.sampleCount === 32 && samples.peak >= 64 && samples.brightSamples >= 1;
    }, { message: `Live lit WebGL samples at ${viewport.width}×${viewport.height}`, timeout: 5000 }).toBe(true);
    const rect = await canvas.boundingBox();
    expect(rect?.width).toBe(viewport.width);
    expect(rect?.height).toBe(viewport.height);
  }
  expect(page.viewportSize()).toEqual({ width: 1920, height: 1080 });
  await expect(canvas).toBeFocused();
});

test('F changes the actual lit scene and keyboard and mouse input remain usable', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  await skipCutsceneIfShown(page);
  await settleRendering(page);
  const off = await sampleLitScene(page);
  await page.keyboard.press('f');
  await settleRendering(page);
  const on = await sampleLitScene(page);
  expect(on.contextLost).toBe(false);
  expect(on.mean).toBeGreaterThan(off.mean + 5);
  await page.keyboard.press('f');
  await settleRendering(page);
  const offAgain = await sampleLitScene(page);
  expect(offAgain.mean).toBeLessThan(on.mean - 5);
  await page.keyboard.press('f');

  const locked = await page.evaluate(() => document.pointerLockElement?.tagName === 'CANVAS');
  await page.mouse.move(640, 400);
  if (!locked) await page.mouse.down();
  await page.mouse.move(800, 400, { steps: 12 });
  if (!locked) await page.mouse.up();
  await page.keyboard.down('d');
  await page.waitForTimeout(200);
  await page.keyboard.up('d');
  await expect(page.locator('canvas')).toBeFocused();
  await expect(page.getByText('MỤC TIÊU HIỆN TẠI')).toBeVisible();
  expect((await sampleLitScene(page)).contextLost).toBe(false);
});
