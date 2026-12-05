import { test } from '@playwright/test';
import { captureShot } from '../fixtures/shots';

// screenshot: shell
// screenshot: menu
// screenshot: 404
// screenshot: 404-minimo
// screenshot: error
// screenshot: tarjetas
for (const width of [375, 1280] as const) {
  for (const name of [
    'shell',
    'menu',
    '404',
    '404-minimo',
    'error',
    'tarjetas',
  ] as const) {
    test(`${name}-${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const paths = {
        shell: '/',
        menu: '/',
        '404': '/no-existe',
        '404-minimo': '/no-existe?__t06_no_db=1',
        error: '/t06-error',
        tarjetas: '/dev/ui#t06',
      };
      await page.goto(paths[name]);
      if (name === 'menu' && width === 375)
        await page.getByRole('button', { name: 'Menú', exact: true }).click();
      if (name === 'tarjetas') {
        await page.locator('#t06').waitFor();
        for (const img of await page.locator('#t06 img').all()) {
          await img.scrollIntoViewIfNeeded();
          await img.evaluate((element: HTMLImageElement) => element.decode());
        }
        await page.evaluate(() => {
          for (const element of document.querySelectorAll<HTMLElement>(
            'body *',
          )) {
            if (
              !element.closest('#t06') &&
              getComputedStyle(element).position === 'fixed'
            )
              element.style.visibility = 'hidden';
          }
        });
      }
      await captureShot(
        page,
        'T06',
        name,
        width,
        name === 'tarjetas' ? { selector: '#t06' } : {},
      );
    });
  }
}
