import { defineConfig } from '@playwright/test';
import base from './playwright.ma-giau-lac.config';
export default defineConfig({
  ...base,
  workers: 1,
  outputDir: 'C:/Users/phamt/.codex/worktrees/b306/game/docs/qa/ma-giau-lac/cam02-lifecycle/baseline-regression-results',
  use: { ...base.use, channel: 'chrome', baseURL: 'http://127.0.0.1:5198' },
  webServer: {
    cwd: 'C:/Users/phamt/Documents/game',
    command: 'npm run dev -- --port 5198 --strictPort',
    url: 'http://127.0.0.1:5198',
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
