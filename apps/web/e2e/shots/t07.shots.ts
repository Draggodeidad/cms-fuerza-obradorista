import { test } from '@playwright/test';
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
          route.fulfill({
            status: 200,
            contentType: 'text/html',
            body: '<title>Contenido</title>',
          }),
      );
      await page.goto('/dev/ui');
      const section = page.locator('#t07');
      await section
        .getByRole('heading', { name: 'Vista de lectura' })
        .waitFor();
      if (name === 'activadas') {
        for (let i = 0; i < 5; i++)
          await section.locator('.embed-facade button').first().click();
      }
      await captureShot(page, 'T07', name, width, {
        selector: name === 'lectura' ? '#t07 article' : '#t07 .reading',
      });
    });
  }
}

// screenshot: sin-js
for (const width of [375, 1280] as const) {
  test(`sin-js-${width}`, async ({ page, browser }) => {
    await page.goto('/dev/ui');
    await page.locator('#t07 article').waitFor();
    const snapshot = await page.evaluate(() => {
      const article = document
        .querySelector('#t07 article')!
        .cloneNode(true) as HTMLElement;
      article
        .querySelectorAll('.is-enhanced')
        .forEach((item) => item.classList.remove('is-enhanced'));
      const css = Array.from(document.styleSheets)
        .flatMap((sheet) => {
          try {
            return Array.from(sheet.cssRules, (rule) => rule.cssText);
          } catch {
            return [];
          }
        })
        .join('\n');
      return { html: article.outerHTML, css };
    });
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width, height: 900 },
    });
    const noJs = await context.newPage();
    await noJs.setContent(
      `<base href="http://127.0.0.1:5207/"><style>${snapshot.css}</style>${snapshot.html}`,
    );
    await captureShot(noJs, 'T07', 'sin-js', width, { selector: 'article' });
    await context.close();
  });
}
