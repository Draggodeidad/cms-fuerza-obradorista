import { defineConfig, devices } from '@playwright/test';

const argument = process.argv.find((value) => /^t\d{2}(?:[-.]|$)/i.test(value));
const task =
  process.env.FO_TASK ?? argument?.slice(0, 3).toUpperCase() ?? 'T00';
process.env.FO_TASK = task;
if (!/^T\d{2}$/.test(task))
  throw new Error('FO_TASK debe tener el formato TNN.');
const preview =
  process.env.FO_PREVIEW === '1' ||
  process.argv.some(
    (value) => value === '--project=preview' || value === 'preview',
  );
if (preview) process.env.FO_PREVIEW = '1';
const port = (preview ? 5400 : 5200) + Number(task.slice(1));
export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.ts',
  webServer: {
    command: preview
      ? `pnpm exec vite preview --host 127.0.0.1 --port ${port} --strictPort`
      : `../../scripts/frontend/dev.sh ${task}`,
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
  testMatch: '**/*.e2e.ts',
  use: { baseURL: `http://127.0.0.1:${port}` },
  projects: [
    {
      name: 'chromium-desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      name: 'chromium-mobile',
      use: { ...devices['Pixel 7'], viewport: { width: 375, height: 812 } },
    },
    {
      name: 'shots',
      testMatch: '**/*.shots.ts',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'preview',
      testMatch: preview ? '**/*.e2e.ts' : '**/*.preview.ts',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: `http://127.0.0.1:${5400 + Number(task.slice(1))}`,
      },
    },
  ],
});
