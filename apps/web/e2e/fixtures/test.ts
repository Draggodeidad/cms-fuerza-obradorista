import { test as base, expect } from '@playwright/test';

export const test = base.extend({
  context: async ({ context }, use, workerInfo) => {
    const index = workerInfo.parallelIndex;
    await context.setExtraHTTPHeaders({
      'cf-connecting-ip': `198.18.${Math.floor(index / 254) % 256}.${(index % 254) + 1}`,
    });
    await use(context);
  },
});
export { expect };
