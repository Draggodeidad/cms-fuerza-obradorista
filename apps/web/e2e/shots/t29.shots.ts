import { test } from '@playwright/test';
import { captureShot } from '../fixtures/shots';

// screenshot: completa
// screenshot: sin-destacada
// screenshot: cinco-recientes
// screenshot: vacia
// screenshot: sin-imagen
// screenshot: error
for (const width of [375, 1280] as const) {
  for (const [name, query] of Object.entries({
    completa: '',
    'sin-destacada': '?__t29_no_featured',
    'cinco-recientes': '',
    vacia: '?__t29_empty',
    'sin-imagen': '?__t29_no_hero_image',
    error: '?__t29_error',
  })) {
    test(`${name}-${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/' + query, { timeout: 30_000 });
      for (const img of await page.locator('img').all()) {
        await img.scrollIntoViewIfNeeded();
        await img.evaluate((element: HTMLImageElement) => element.decode());
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await captureShot(page, 'T29', name, width);
    });
  }
}
