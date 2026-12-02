import { test } from '@playwright/test';
import { captureShot } from '../fixtures/shots';
// screenshot: datos
// screenshot: carga
// screenshot: vacio
// screenshot: vacio-filtrado
// screenshot: error
// screenshot: filtros
// screenshot: bitacora
for (const width of [375, 1280] as const) {
  for (const name of [
    'datos',
    'carga',
    'vacio',
    'vacio-filtrado',
    'error',
    'filtros',
    'bitacora',
  ] as const) {
    test(`${name}-${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/dev/ui#t08');
      const area = page.locator('#t08 section').first();
      await area.locator('#t08-title').waitFor({ timeout: 30_000 });
      if (name === 'carga')
        await area.getByLabel('Estado de demostración').selectOption('loading');
      if (name === 'vacio')
        await area.getByLabel('Estado de demostración').selectOption('empty');
      if (name === 'error')
        await area.getByLabel('Estado de demostración').selectOption('error');
      if (name === 'vacio-filtrado') {
        await area.getByLabel('Buscar notas').fill('imposible');
        await area.getByText('No hay resultados con estos filtros.').waitFor();
      }
      if (name === 'bitacora') {
        await captureShot(page, 'T08', name, width, {
          selector: '[aria-label="Ejemplo de bitácora"]',
        });
      } else if (name === 'filtros' && width === 375) {
        await area.getByRole('button', { name: 'Filtros (0)' }).click();
        await captureShot(page, 'T08', name, width, { fullPage: false });
      } else
        await captureShot(page, 'T08', name, width, {
          selector: '#t08 section:first-child',
        });
    });
  }
}
