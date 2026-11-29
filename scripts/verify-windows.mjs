import { _electron, expect } from '@playwright/test';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const config = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const executablePath = path.resolve(
  process.argv[2] || path.join(config.build.directories.output, 'win-unpacked', `${config.build.productName}.exe`),
);
const output = path.resolve('test-results/windows-app/ma-giau-lac', config.version);
if (!existsSync(executablePath)) throw new Error(`Packaged application missing: ${executablePath}`);
await mkdir(output, { recursive: true });
const profile = await mkdtemp(path.join(output, 'profile-'));
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;
delete env.MA_GIAU_LAC_DEV_URL;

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
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('request', request => {
    if (/^https?:/.test(request.url())) externalRequests.push(request.url());
  });
  page.on('requestfailed', request => failedRequests.push({ url: request.url(), error: request.failure()?.errorText }));

  await page.waitForURL(/^file:/, { waitUntil: 'load', timeout: 30000 });
  await page.context().setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('domcontentloaded');
  await page.locator('canvas').first().waitFor({ state: 'visible', timeout: 30000 });
  await page.waitForTimeout(1500);

  const details = await application.evaluate(({ app }) => ({
    isPackaged: app.isPackaged,
    version: app.getVersion(),
    applicationPath: app.getAppPath(),
  }));
  if (!details.isPackaged) throw new Error('Verification must launch the packaged Windows application.');
  if (details.version !== config.version) throw new Error(`Expected app ${config.version}, received ${details.version}.`);
  if (!page.url().startsWith('file:')) throw new Error('Application depends on a web server.');

  await page.screenshot({ path: path.join(output, '01-main-menu.png') });
  await expect(page.getByRole('heading', { name: 'MA GIẤU — LẠC' })).toBeVisible();
  await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  await expect(page.getByText('MỤC TIÊU HIỆN TẠI')).toBeVisible({ timeout: 30000 });
  const canvas = page.locator('canvas.mgl-canvas');
  await canvas.click({ position: { x: 640, y: 360 } });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(output, '02-scene-torch-off.png') });
  await page.keyboard.press('f');
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(output, '03-scene-torch-on.png') });
  await page.keyboard.down('w');
  await page.waitForTimeout(500);
  await page.keyboard.up('w');
  await page.screenshot({ path: path.join(output, '04-first-person-walk.png') });

  if (pageErrors.length) throw new Error(`Renderer errors: ${pageErrors.join('; ')}`);
  if (externalRequests.length) throw new Error(`Offline application made external requests: ${externalRequests.join('; ')}`);
  if (failedRequests.length) throw new Error(`Packaged file requests failed: ${JSON.stringify(failedRequests)}`);

  const result = {
    ...details,
    executablePath,
    url: page.url(),
    title: await page.title(),
    canvasCount: await page.locator('canvas').count(),
    pageErrors,
    externalRequests,
    failedRequests,
  };
  await writeFile(path.join(output, 'report.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
} finally {
  if (application) await application.close();
}
