import { defineConfig } from 'vitest/config';
import { sveltekit } from '@sveltejs/kit/vite';

export default defineConfig({
  plugins: [sveltekit()],
  resolve: {
    conditions: ['browser'],
    alias: { $lib: new URL('./src/lib', import.meta.url).pathname },
  },
  test: { environment: 'jsdom', include: ['src/**/*.test.ts'] },
});
