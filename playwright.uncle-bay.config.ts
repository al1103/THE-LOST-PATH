import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e/uncle-bay',
  timeout: 120_000,
  expect: { timeout: 12_000 },
  workers: 1,
  fullyParallel: false,
  outputDir: 'docs/qa/uncle-bay/artifacts',
  reporter: [['list'], ['html', { outputFolder: 'docs/qa/uncle-bay/playwright-report', open: 'never' }]],
  use: {
    baseURL: process.env.UNCLE_BAY_QA_URL || 'http://127.0.0.1:5174',
    viewport: { width: 1280, height: 720 },
    actionTimeout: 15_000,
    navigationTimeout: 20_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    browserName: 'chromium',
    channel: 'chrome',
  },
});
