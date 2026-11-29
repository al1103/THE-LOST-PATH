import { chromium } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const output = `test-results/world-inspection/${version}`;
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('pageerror', error => errors.push(error.message));
  for (const chapter of Array.from({ length: 12 }, (_, index) => index + 1)) {
    await page.goto(`http://127.0.0.1:5174/scripts/preview-world.html?chapter=${chapter}`);
    await page.locator('canvas').waitFor({ state: 'visible', timeout: 30000 });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `${output}/chapter-${String(chapter).padStart(2, '0')}.png` });
  }
  await writeFile(`${output}/report.json`, JSON.stringify({ purpose: 'World-module visual inspection; not a game playthrough', errors }, null, 2));
  if (errors.length) throw new Error(errors.join('; '));
  console.log('Captured twelve chapter worlds without page errors. These captures do not prove gameplay or cinematic events.');
} finally { await browser.close(); }
