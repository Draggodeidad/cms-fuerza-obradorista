import { test } from '@playwright/test';
import { captureShot } from '../fixtures/shots';

// screenshot: texto
// screenshot: vacio
for (const width of [375, 1280] as const) {
  for (const [name, query] of Object.entries({
    texto: '?__t34_text',
    vacio: '?__t34_empty',
  })) {
    test(`${name}-${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/aviso-de-privacidad' + query, { timeout: 30_000 });
      for (const img of await page.locator('img').all()) {
        await img.scrollIntoViewIfNeeded();
        await img.evaluate((element: HTMLImageElement) => element.decode());
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await captureShot(page, 'T34', name, width);
    });
  }
}
