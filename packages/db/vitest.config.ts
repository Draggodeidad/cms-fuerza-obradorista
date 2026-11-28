import { readFile } from 'node:fs/promises';
import {
  cloudflareTest,
  readD1Migrations,
} from '@cloudflare/vitest-pool-workers';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    cloudflareTest(async () => ({
      remoteBindings: false,
      miniflare: {
        compatibilityDate: '2026-08-22',
        compatibilityFlags: ['nodejs_compat'],
        d1Databases: ['DB', 'REFERENCE_DB'],
        bindings: {
          TEST_MIGRATIONS: await readD1Migrations('./migrations'),
          TEST_REFERENCE_SQL: await readFile('../../database.sql', 'utf8'),
          TEST_SEED_SQL: await readFile('./src/seed.sql', 'utf8'),
        },
      },
    })),
  ],
  test: { setupFiles: ['./test/setup.ts'] },
});
