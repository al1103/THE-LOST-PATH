import { chromium, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

// Changed actual product case only. Fresh isolated browser; no generated save or state/pose injection.
const artTag = process.argv.includes('--art-before') ? 'before' : process.argv.includes('--art-after') ? 'after' : '';
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const out = artTag ? path.resolve('src/uncle-bay/flashlight/images/art-polish', `${artTag}-${stamp}`, 'gameplay') : path.resolve('src/uncle-bay/flashlight/images/house-readability', stamp);
const sourceHashes = {};
for (const file of ['index.ts','geometry.ts']) sourceHashes[file] = createHash('sha256').update(await readFile(path.resolve('src/uncle-bay/flashlight',file))).digest('hex');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [], shaders = [];
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error' && /WebGLProgram|shader error|VALIDATE_STATUS/i.test(message.text())) shaders.push(message.text()); });
  await page.goto('http://127.0.0.1:5174/', { waitUntil: 'domcontentloaded' });
  const start = page.getByRole('button', { name: 'Bắt đầu', exact: true }); await start.waitFor({ timeout: 20000 }); await start.click();
  await page.locator('.ub-ui[data-phase="playing"]').waitFor();
  await page.waitForTimeout(1200);
  await page.locator('canvas.ub-canvas').click({ position: { x: 640, y: 360 } });
  if (artTag) await page.screenshot({ path: path.join(out, '02-house-torch-off.png') });
  await page.keyboard.press('f'); await expect(page.getByText('Đèn pin bật', { exact: true })).toBeVisible(); await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, '03-house-torch-on.png') });
  await page.mouse.move(640, 600, { steps: 12 }); await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(out, '04-look-down.png') });
  await page.mouse.move(640, 120, { steps: 12 }); await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(out, '05-look-up.png') });
  if (artTag) {
    await page.mouse.move(640, 360, { steps: 12 }); await page.keyboard.press('f'); await page.waitForTimeout(70);
    await page.screenshot({ path: path.join(out, '06-switch-press-off.png') });
  }
  expect(errors).toEqual([]); expect(shaders).toEqual([]);
  const report = { scope: 'Actual main Night1 after public Begin/F/mouse controls; changed hand views only, not a full-night route or packaged proof', artTag, sourceHashes, out, url: page.url(), phase: await page.locator('.ub-ui').getAttribute('data-phase'), errors, shaders, capturedAtUTC: new Date().toISOString(), files: artTag ? ['02-house-torch-off.png','03-house-torch-on.png','04-look-down.png','05-look-up.png','06-switch-press-off.png'] : ['03-house-torch-on.png','04-look-down.png','05-look-up.png'] };
  await writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 2)); console.log(JSON.stringify(report, null, 2));
} finally { await browser.close(); }
