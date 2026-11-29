import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
const artTag = process.argv.includes('--art-before') ? 'before' : process.argv.includes('--art-after') ? 'after' : '';
const folder = artTag ? `src/uncle-bay/flashlight/images/art-polish/${artTag}-${new Date().toISOString().replace(/[:.]/g,'-')}/component` : 'src/uncle-bay/flashlight/images'; mkdirSync(folder, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  const errors = []; page.on('pageerror', error => errors.push(error.message)); page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('http://127.0.0.1:5174/src/uncle-bay/flashlight/review.html'); await page.waitForFunction(() => window.__ubRigReview?.ready);
  const records = [];
  const nearWall = process.argv.includes('--near-wall');
  const views = nearWall ? [['component-near-wall', { cameraZ: -2.635, pitch: 0, time: 10 }]] : artTag ? [
    ['component-grip-oblique', {pitch:0,time:11,view:'oblique'}],
    ['component-thumb-press-oblique', {pitch:0,time:11.09,view:'oblique',torch:{on:true,charge:1,cells:0,toggledAt:11,replacedAt:-10}}],
  ] : [
    ['component-rest', { pitch: 0, time: 10 }], ['component-up', { pitch: .65, time: 10 }], ['component-down', { pitch: -.65, time: 10 }],
    ['component-toggle', { pitch: 0, time: 10.09, torch: { on: false, charge: 1, cells: 0, toggledAt: 10, replacedAt: -10 } }],
    ['component-off', { pitch: 0, time: 11, torch: { on: false, charge: 1, cells: 0, toggledAt: 10, replacedAt: -10 } }],
    ['component-grip-oblique', { pitch: 0, time: 11, view: 'oblique', torch: { on: true, charge: 1, cells: 0, toggledAt: -10, replacedAt: -10 } }],
  ];
  for (const [name, patch] of views) {
    const result = await page.evaluate(patch => window.__ubRigReview.draw(patch), patch); records.push({ name, ...result });
    await page.screenshot({ path: `${folder}/${name}.png` });
  }
  if (errors.length) throw new Error(errors.join('\n'));
  writeFileSync(`${folder}/${nearWall ? 'component-near-wall-record' : 'component-records'}.json`, JSON.stringify({ scope: 'component receiver fixture only; not actual house gameplay', records, errors }, null, 2));
  console.log(`PASS rendered component captures ${records.map(record => record.name).join(', ')}; no page or shader errors; fixed-exposure records saved at ${folder}.`);
} finally { await browser.close(); }
