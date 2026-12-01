import { test } from '@playwright/test';
import { captureShot } from '../fixtures/shots';

// screenshot: catalogo
// screenshot: dialogo
// screenshot: hoja
// screenshot: foco-claro
// screenshot: foco-oscuro
// screenshot: movimiento-reducido
for (const width of [375, 1280] as const) {
  for (const name of [
    'catalogo',
    'dialogo',
    'hoja',
    'foco-claro',
    'foco-oscuro',
    'movimiento-reducido',
  ] as const) {
    test(`${name}-${width}`, async ({ page }) => {
      if (name === 'movimiento-reducido')
        await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/dev/ui');
      await page
        .getByRole('heading', { name: 'Catálogo de interfaz' })
        .waitFor();
      if (name === 'dialogo' || name === 'movimiento-reducido')
        await page.getByRole('button', { name: 'Abrir diálogo' }).click();
      if (name === 'hoja')
        await page.getByRole('button', { name: 'Abrir hoja' }).click();
      if (name === 'foco-claro')
        await page.getByRole('button', { name: 'Acción secundaria' }).focus();
      if (name === 'foco-oscuro')
        await page
          .getByRole('button', { name: 'Foco sobre fondo oscuro' })
          .focus();
      await captureShot(page, 'T04', name, width);
    });
  }
}
