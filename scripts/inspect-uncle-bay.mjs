import { chromium, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const out = path.resolve('test-results/uncle-bay/main-inspection', new Date().toISOString().replace(/[:.]/g, '-'));
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [], missing = [];
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400 && !response.url().endsWith('/favicon.ico')) missing.push({ url: response.url(), status: response.status() }); });
  await page.addInitScript(() => {
    const Base = window.AudioContext;
    window.__audioInspection = [];
    window.AudioContext = class extends Base {
      constructor(...args) { super(...args); this.__played = []; window.__audioInspection.push(this); }
      createBufferSource() {
        const node = super.createBufferSource(), start = node.start.bind(node);
        node.start = (...args) => { this.__played.push(node.buffer?.duration); return start(...args); };
        return node;
      }
    };
  });
  await page.goto('http://127.0.0.1:5174/', { waitUntil: 'domcontentloaded' });
  if (process.argv.includes('--warm')) await page.evaluate(async () => {
    const { PlayerController } = await import('/src/uncle-bay/core/player.ts');
    const original = PlayerController.prototype.update;
    PlayerController.prototype.update = function (...args) {
      const result = original.apply(this, args);
      window.__observedPose = this.pose();
      return result;
    };
  });
  await page.locator('canvas.ub-canvas').waitFor({ state: 'visible', timeout: 20000 });
  const start = page.getByRole('button', { name: 'Bắt đầu', exact: true });
  await expect(start).toBeVisible();
  await page.screenshot({ path: path.join(out, '01-menu.png') });
  await start.click();
  await expect(start).toBeHidden();
  await page.waitForTimeout(1200);
  await page.locator('canvas.ub-canvas').click({ position: { x: 640, y: 360 } });
  if (process.argv.includes('--hand-review')) {
    await page.screenshot({ path: path.join(out, 'hand-off.png') });
    await page.keyboard.press('f'); await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(out, 'hand-on.png') });
    await expect(page.locator('.ub-ui')).toHaveAttribute('data-phase', 'playing');
    const result = { scope: 'Actual main changed-hand visual review only, not repeated gameplay acceptance', out, errors, missing };
    await writeFile(path.join(out, 'hand-report.json'), JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result, null, 2));
  } else if (process.argv.includes('--architecture-review')) {
    await page.keyboard.press('f');
    await page.mouse.move(640, 100, { steps: 12 });
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(out, 'architecture-roof.png') });
    await page.mouse.move(1100, 360, { steps: 12 });
    await page.screenshot({ path: path.join(out, 'architecture-side-one.png') });
    await page.mouse.move(180, 360, { steps: 16 });
    await page.screenshot({ path: path.join(out, 'architecture-side-two.png') });
    await page.mouse.move(640, 360, { steps: 12 });
    await page.keyboard.down('w'); await page.waitForTimeout(1000); await page.keyboard.up('w');
    await page.keyboard.down('a'); await page.waitForTimeout(650); await page.keyboard.up('a');
    await page.mouse.move(640, 535, { steps: 10 });
    expect(await page.locator('.ub-ui').innerText()).toContain('Công tắc phòng khách');
    await page.keyboard.press('e'); await page.waitForTimeout(300);
    await page.keyboard.press('f'); await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(out, 'architecture-warm-room.png') });
    await expect(page.locator('.ub-ui')).toHaveAttribute('data-phase', 'playing');
    expect(errors).toEqual([]); expect(missing).toEqual([]);
    const result = { scope: 'Actual native-input review of changed side walls, roof infill and room lighting only; not a repeated night-completion test', out, errors, missing };
    await writeFile(path.join(out, 'architecture-report.json'), JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result, null, 2));
  } else if (process.argv.includes('--warm')) {
    await page.keyboard.press('f');
    await page.keyboard.down('w'); await page.waitForTimeout(1000); await page.keyboard.up('w');
    await page.keyboard.down('a'); await page.waitForTimeout(650); await page.keyboard.up('a');
    await page.mouse.move(640, 535, { steps: 10 });
    await page.waitForTimeout(100);
    await page.screenshot({ path: path.join(out, '07-before-house-switch.png') });
    const before = await page.locator('.ub-ui').innerText();
    const pose = await page.evaluate(() => window.__observedPose);
    expect(before).toContain('Công tắc phòng khách');
    await page.keyboard.press('e');
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(out, '08-after-house-switch.png') });
    const result = { scope: 'Actual main physical keyboard/mouse approach to living switch; lighting/shape review only, not night completion', out, pose, before, after: await page.locator('.ub-ui').innerText(), errors, missing };
    await writeFile(path.join(out, 'warm-report.json'), JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result, null, 2));
  } else {
  await page.screenshot({ path: path.join(out, '02-house-torch-off.png') });
  await page.keyboard.press('f');
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, '03-house-torch-on.png') });
  const audio = await page.evaluate(() => window.__audioInspection.map(ctx => ({ state: ctx.state, played: ctx.__played })));
  await page.mouse.move(640, 600, { steps: 12 });
  await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(out, '04-look-down.png') });
  await page.mouse.move(640, 120, { steps: 12 });
  await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(out, '05-look-up.png') });
  await page.mouse.move(640, 360, { steps: 12 });
  await page.keyboard.down('w');
  await page.waitForTimeout(700);
  await page.keyboard.up('w');
  await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(out, '06-approach-door.png') });
  const phase = await page.locator('.ub-ui').getAttribute('data-phase');
  expect(errors).toEqual([]);
  expect(missing).toEqual([]);
  expect(audio.some(ctx => ctx.state === 'running' && ctx.played.some(duration => Math.abs(duration - 2.25) < .002))).toBe(true);
  expect(audio.some(ctx => ctx.played.some(duration => Math.abs(duration - 4.764) < .002))).toBe(true);
  const result = { scope: 'Actual main entry, fresh menu -> first night, F and mouse/W input, opening knock/voice decoded; not a full night or twelve-night completion', url: page.url(), phase, title: await page.title(), out, errors, missing, audio };
  await writeFile(path.join(out, 'report.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
  }
} catch (error) {
  const result = { scope: 'Actual main first integration, failed capture', out, errors, missing, error: String(error) };
  await writeFile(path.join(out, 'failure.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
  throw error;
} finally { await browser.close(); }
