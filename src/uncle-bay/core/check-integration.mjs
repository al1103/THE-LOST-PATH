import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

// Actual product entry and native inputs only. This is a short integration smoke,
// not acceptance of all twelve nights or the packaged Windows executable.
const output = 'src/uncle-bay/core/integration-evidence';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const report = { kind: 'source-first-integration', errors: [], consoleErrors: [], audioResponses: [], screenshots: [], completed: false };
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  page.on('pageerror', error => report.errors.push(String(error)));
  page.on('console', message => { if (message.type() === 'error') report.consoleErrors.push(message.text()); });
  page.on('response', response => { if (response.url().includes('/uncle-bay/audio/')) report.audioResponses.push({ file: response.url().split('/').at(-1), status: response.status() }); });
  await page.addInitScript(() => {
    window.ubSmokeAudio = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.ubSmokeAudio.push({ duration: this.buffer?.duration, loop: this.loop, state: this.context.state });
      return Reflect.apply(start, this, args);
    };
  });
  await page.goto('http://127.0.0.1:5174/', { waitUntil: 'networkidle' });
  const entry = await page.locator('script[type=module][src]').evaluateAll(nodes => nodes.map(node => node.getAttribute('src')));
  assert(entry.some(src => src.includes('/src/uncle-bay/main.ts')), 'Root must switch the actual product entry before this check.');
  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  await page.waitForTimeout(900);
  report.phaseStart = await page.locator('.ub-ui').getAttribute('data-phase');
  assert.equal(report.phaseStart, 'playing');
  report.torchBefore = await page.locator('[data-ui="torch-status"]').innerText();
  const picture = async name => { const path = `${output}/${name}.png`; await page.screenshot({ path }); report.screenshots.push(path); };
  await page.keyboard.down('KeyW'); await page.waitForTimeout(300); await page.keyboard.up('KeyW');
  await picture('01-dark-walk');
  await page.keyboard.press('KeyF'); await page.waitForTimeout(350); await picture('02-torch-on');
  report.torchAfter = await page.locator('[data-ui="torch-status"]').innerText();
  assert.equal(report.torchBefore, 'Đèn pin tắt'); assert.equal(report.torchAfter, 'Đèn pin bật');
  const canvas = page.locator('canvas.ub-canvas');
  await canvas.click({ position: { x: 680, y: 360 } });
  await page.mouse.move(680, 360); await page.mouse.down();
  await page.mouse.move(680, 200, { steps: 12 }); await page.waitForTimeout(150); await picture('03-look-up');
  await page.mouse.move(680, 520, { steps: 16 }); await page.waitForTimeout(150); await picture('04-look-down');
  await page.mouse.up();
  await page.keyboard.press('Escape'); await page.waitForTimeout(250); await picture('05-paused');
  report.phasePaused = await page.locator('.ub-ui').getAttribute('data-phase'); assert.equal(report.phasePaused, 'paused');
  report.audioStarts = await page.evaluate(() => window.ubSmokeAudio);
  report.visibleText = (await page.locator('.ub-ui').innerText()).slice(0, 2200);
  assert.equal(report.errors.length, 0, 'Actual entry raised a browser exception.');
  report.completed = true;
} catch (error) {
  report.failure = String(error); process.exitCode = 1;
} finally {
  await writeFile(`${output}/report.json`, JSON.stringify(report, null, 2));
  await browser.close();
  process.stdout.write(JSON.stringify(report, null, 2));
}
