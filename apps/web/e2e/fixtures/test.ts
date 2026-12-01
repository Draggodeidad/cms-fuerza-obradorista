import {
  test as base,
  expect,
  type Browser,
  type BrowserContext,
  type BrowserContextOptions,
} from '@playwright/test';

type Fixtures = {
  newContext: (options?: BrowserContextOptions) => Promise<BrowserContext>;
};
export const test = base.extend<Fixtures>({
  context: async ({ context }, use, workerInfo) => {
    await context.setExtraHTTPHeaders({
      'cf-connecting-ip': workerIp(workerInfo.parallelIndex),
    });
    await use(context);
  },
  newContext: async ({ browser }: { browser: Browser }, use, workerInfo) => {
    const contexts: BrowserContext[] = [];
    await use(async (options = {}) => {
      const context = await browser.newContext({
        ...options,
        extraHTTPHeaders: {
          ...options.extraHTTPHeaders,
          'cf-connecting-ip': workerIp(workerInfo.parallelIndex),
        },
      });
      contexts.push(context);
      return context;
    });
    await Promise.all(contexts.map((context) => context.close()));
  },
});
function workerIp(index: number): string {
  const group = Number(process.env.FO_E2E_IP_GROUP ?? 0);
  return `198.18.${(group + Math.floor(index / 254)) % 256}.${(index % 254) + 1}`;
}
export { expect };
