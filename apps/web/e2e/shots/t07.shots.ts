import { test } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { captureShot } from '../fixtures/shots';

// screenshot: lectura
// screenshot: fachadas
// screenshot: activadas
for (const width of [375, 1280] as const) {
  for (const name of ['lectura', 'fachadas', 'activadas'] as const) {
    test(`${name}-${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.route(
        /https:\/\/(?:www\.youtube-nocookie\.com|www\.facebook\.com|www\.instagram\.com|www\.tiktok\.com|platform\.twitter\.com)\//,
        (route) =>
          route.request().url().includes('widgets.js')
            ? route.fulfill({
                status: 200,
                contentType: 'application/javascript',
                body: "window.twttr={widgets:{createTweet:async (id,target)=>{const iframe=document.createElement('iframe');iframe.title='Contenido de X';target.append(iframe);return iframe}}};",
              })
            : route.fulfill({
                status: 200,
                contentType: 'text/html',
                body: '<title>Contenido</title>',
              }),
      );
      await page.route('https://i.ytimg.com/**', (route) =>
        route.fulfill({
          path: fileURLToPath(
            new URL('../../src/lib/content/demo-youtube.jpg', import.meta.url),
          ),
          contentType: 'image/jpeg',
        }),
      );
      await page.goto('/dev/ui');
      const section = page.locator('#t07');
      await section
        .getByRole('heading', { name: 'Vista de lectura' })
        .waitFor();
      await section
        .locator('.embed-facade button img')
        .scrollIntoViewIfNeeded();
      await section
        .locator('.embed-facade button img')
        .evaluate((image: HTMLImageElement) => image.decode().catch(() => {}));
      if (name === 'activadas') {
        for (let i = 0; i < 5; i++)
          await section.locator('.embed-facade button').first().click();
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await captureShot(page, 'T07', name, width, {
        selector: name === 'lectura' ? '#t07 article' : '#t07 .reading',
      });
    });
  }
}

// screenshot: sin-js
for (const width of [375, 1280] as const) {
  test(`sin-js-${width}`, async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width, height: 900 },
    });
    const noJs = await context.newPage();
    await noJs.goto('/dev/contenido');
    await captureShot(noJs, 'T07', 'sin-js', width, { selector: 'article' });
    await context.close();
  });
}
