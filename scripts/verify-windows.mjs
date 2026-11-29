import { _electron, expect } from '@playwright/test';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const config = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const executablePath = path.resolve(process.argv[2] || path.join(config.build.directories.output, 'win-unpacked', `${config.build.productName}.exe`));
const output = path.resolve('test-results/windows-app/uncle-bay', config.version);
if (!existsSync(executablePath)) throw new Error(`Packaged application missing: ${executablePath}`);
await mkdir(output, { recursive: true });
const profile = await mkdtemp(path.join(output, 'profile-'));
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;
delete env.TWELVE_DEV_URL;
delete env.UNCLE_BAY_DEV_URL;
let application;
try {
  application = await _electron.launch({
    executablePath,
    args: [`--user-data-dir=${profile}`],
    env,
    timeout: 45000,
  });
  const page = await application.firstWindow();
  const pageErrors = [];
  const externalRequests = [];
  const failedRequests = [];
  const audioWarnings = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('request', request => {
    if (/^https?:/.test(request.url())) externalRequests.push(request.url());
  });
  page.on('requestfailed', request => failedRequests.push({ url: request.url(), error: request.failure()?.errorText }));
  page.on('console', message => { if (message.text().startsWith('Uncle Bay audio:')) audioWarnings.push(message.text()); });
  await page.addInitScript(() => {
    const Base = window.AudioContext;
    window.__packagedAudio = [];
    window.AudioContext = class extends Base {
      constructor(...args) { super(...args); this.__played = []; window.__packagedAudio.push(this); }
      createBufferSource() {
        const node = super.createBufferSource(), start = node.start.bind(node);
        node.start = (...args) => { this.__played.push(node.buffer?.duration); return start(...args); };
        return node;
      }
    };
  });
  // Complete the initial file navigation before deliberately reloading it offline.
  // Otherwise the test can abort its own first JavaScript module request.
  await page.waitForURL(/^file:/, { waitUntil: 'load', timeout: 30000 });
  await page.context().setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('domcontentloaded');
  await page.locator('canvas').first().waitFor({ state: 'visible', timeout: 30000 });
  await page.waitForTimeout(2000);
  const details = await application.evaluate(({ app }) => ({
    isPackaged: app.isPackaged, version: app.getVersion(), applicationPath: app.getAppPath(),
  }));
  if (!details.isPackaged) throw new Error('Verification must launch the packaged Windows application.');
  if (details.version !== config.version) throw new Error(`Expected app ${config.version}, received ${details.version}.`);
  if (!page.url().startsWith('file:')) throw new Error('Application depends on a web server.');
  await page.screenshot({ path: path.join(output, '01-main-menu.png') });
  await expect(page.locator('.ub-ui')).toHaveAttribute('data-phase', 'menu');
  const start = page.getByRole('button', { name: 'Bắt đầu', exact: true });
  await start.click();
  await expect(page.locator('.ub-ui')).toHaveAttribute('data-phase', 'playing', { timeout: 30000 });
  const canvas = page.locator('canvas.ub-canvas');
  await canvas.click({ position: { x: 640, y: 360 } });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(output, '02-night-one-torch-off.png') });
  await page.keyboard.press('f');
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(output, '03-night-one-torch-on.png') });
  await page.keyboard.down('w');
  await page.waitForTimeout(500);
  await page.keyboard.up('w');
  await page.screenshot({ path: path.join(output, '04-first-person-walk.png') });
  const audio = await page.evaluate(() => window.__packagedAudio.map(context => ({ state: context.state, played: context.__played })));
  for (const duration of [2.25, 4.764, .16]) {
    if (!audio.some(context => context.state === 'running' && context.played.some(value => Math.abs(value - duration) < .002))) throw new Error(`Packaged local sound did not start: expected ${duration}s decoded source.`);
  }
  if (pageErrors.length) throw new Error(`Renderer errors: ${pageErrors.join('; ')}`);
  if (externalRequests.length) throw new Error(`Offline application made external requests: ${externalRequests.join('; ')}`);
  if (failedRequests.length) throw new Error(`Packaged file requests failed: ${JSON.stringify(failedRequests)}`);
  if (audioWarnings.length) throw new Error(`Packaged audio warnings: ${audioWarnings.join('; ')}`);
  const result = { ...details, executablePath, url: page.url(), title: await page.title(),
    canvasCount: await page.locator('canvas').count(), startPhase: await page.locator('.ub-ui').getAttribute('data-phase'), pageErrors, externalRequests, failedRequests, audioWarnings, audio,
    checked: ['matching-version packaged Windows executable launch', 'local forced-offline renderer/reload', 'visible 3D canvas', 'fresh-profile Vietnamese menu to first-night house', 'actual F toggle and W input captured', 'local knock/Vietnamese arrival voice/torch click decoded and started'],
    notChecked: ['complete packaged twelve-night playthrough', 'human voice acting quality', 'NSIS installation on a clean Windows machine', 'code signing'],
  };
  await writeFile(path.join(output, 'report.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
} finally {
  if (application) await application.close();
}
