import { defineConfig } from '@playwright/test';
import base from './playwright.ma-giau-lac.config';

export default defineConfig({
  ...base,
  workers: 1,
  outputDir: './docs/qa/ma-giau-lac/cam02-lifecycle/test-results',
  use: { ...base.use, channel: 'chrome', baseURL: 'http://127.0.0.1:5197' },
  webServer: {
    command: 'npm run dev -- --port 5197 --strictPort',
    url: 'http://127.0.0.1:5197',
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
