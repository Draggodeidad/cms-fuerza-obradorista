import { test } from '@playwright/test';
import { captureShot } from '../fixtures/shots';

// screenshot: pagina-1
// screenshot: pagina-2
// screenshot: categoria
// screenshot: vacio
// screenshot: categoria-vacia
for (const width of [375, 1280] as const) {
  for (const [name, query] of Object.entries({
    'pagina-1': '',
    'pagina-2': '?pagina=2',
    categoria: '?categoria=noticias',
    vacio: '?__t30_empty',
    'categoria-vacia': '?categoria=noticias&__t30_empty',
  })) {
    test(`${name}-${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/notas' + query, { timeout: 30_000 });
      for (const img of await page.locator('img').all()) {
        await img.scrollIntoViewIfNeeded();
        await img.evaluate((element: HTMLImageElement) => element.decode());
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await captureShot(page, 'T30', name, width);
    });
  }
}
