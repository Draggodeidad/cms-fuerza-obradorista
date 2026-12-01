import type { Page } from '@playwright/test';

export async function mockTurnstile(page: Page): Promise<void> {
  await page.route(
    'https://challenges.cloudflare.com/turnstile/v0/api.js*',
    (route) =>
      route.fulfill({
        contentType: 'application/javascript',
        body: `window.turnstile={render:function(element,options){if(options.callback)options.callback('XXXX.DUMMY.TOKEN.XXXX');return 'demo'},reset:function(){},remove:function(){}};`,
      }),
  );
}
