import { cloudflareTest } from '@cloudflare/vitest-pool-workers';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: '../server/wrangler.test.jsonc' },
      remoteBindings: false,
    }),
  ],
  test: { passWithNoTests: true },
});
