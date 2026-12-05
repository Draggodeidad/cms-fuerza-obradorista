import { defineConfig, devices } from '@playwright/test';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const argument = process.argv.find((value) => /^t\d{2}(?:[-.]|$)/i.test(value));
const task =
  process.env.FO_TASK ?? argument?.slice(0, 3).toUpperCase() ?? 'T00';
process.env.FO_TASK = task;
if (!/^T\d{2}$/.test(task))
  throw new Error('FO_TASK debe tener el formato TNN.');
if (!process.env.FO_E2E_IP_GROUP) {
  const directory = fileURLToPath(new URL('./e2e/.auth/', import.meta.url));
  const file = `${directory}e2e-ip-group`;
  mkdirSync(directory, { recursive: true });
  let previous = -1;
  try {
    previous = Number(readFileSync(file, 'utf8'));
  } catch {
    /* first run */
  }
  const group =
    (Number.isInteger(previous) && previous >= 0 ? previous + 1 : 0) % 256;
  writeFileSync(file, String(group));
  process.env.FO_E2E_IP_GROUP = String(group);
}
const shots = process.env.FO_SHOTS === '1';
const preview =
  process.env.FO_PREVIEW === '1' ||
  process.argv.some(
    (value) => value === '--project=preview' || value === 'preview',
  );
if (preview) process.env.FO_PREVIEW = '1';
const port = (preview ? 5400 : 5200) + Number(task.slice(1));
const serverCommand = preview
  ? `./scripts/preview.sh ${task}`
  : `../../scripts/frontend/dev.sh ${task}`;
const serverLog = process.env.FO_E2E_SERVER_LOG
  ? ' > "$FO_E2E_SERVER_LOG" 2>&1'
  : '';
export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.ts',
  webServer: {
    command: serverCommand + serverLog,
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: !preview,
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
      testMatch: shots ? '**/*.shots.ts' : '**/__shots_disabled__.ts',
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
