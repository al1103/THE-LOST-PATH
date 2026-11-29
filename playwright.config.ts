import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 90_000,
  expect: { timeout: 12_000 },
  workers: 1,
  fullyParallel: false,
  outputDir: 'docs/qa/v2/artifacts',
  reporter: [['list'], ['html', { outputFolder: 'docs/qa/v2/playwright-report', open: 'never' }]],
  use: { baseURL: process.env.TFD_QA_URL || 'http://127.0.0.1:5174', viewport: { width: 1280, height: 720 }, actionTimeout: 15_000, navigationTimeout: 20_000, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'v2-contract', testMatch: /v2[\\/](?:state|physical|world|beats)\.spec\.ts/ },
    { name: 'v2-browser', testMatch: /v2[\\/](?:controls|physical-browser|cinematic|recording)\.spec\.ts/, use: { browserName: 'chromium', channel: 'chrome' } },
    { name: 'v2-journey', testMatch: /v2[\\/]journey\.spec\.ts/, use: { browserName: 'chromium', channel: 'chrome' } },
    { name: 'v2-finales', testMatch: /v2[\\/]finales\.spec\.ts/, use: { browserName: 'chromium', channel: 'chrome' } },
  ],
  // Root owns the running source server; never preview the archived V1 dist as V2.
});
