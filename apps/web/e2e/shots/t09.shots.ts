import { test, expect } from '@playwright/test';
import { captureShot } from '../fixtures/shots';
// screenshot: confirmacion
// screenshot: destructivo-inactivo
// screenshot: destructivo-activo
// screenshot: conflicto
// screenshot: sesion
// screenshot: cambios
for (const width of [375, 1280] as const) {
  for (const name of [
    'confirmacion',
    'destructivo-inactivo',
    'destructivo-activo',
    'conflicto',
    'sesion',
    'cambios',
  ] as const) {
    test(`${name}-${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/dev/ui');
      await expect(page.locator('#t09')).toBeVisible({ timeout: 30_000 });
      if (name === 'cambios') {
        await page.getByLabel('Contenido de ejemplo').fill('Trabajo local');
        await captureShot(page, 'T09', name, width, { selector: '#t09' });
      } else {
        const trigger =
          name === 'confirmacion'
            ? 'Abrir confirmación'
            : name.startsWith('destructivo')
              ? 'Abrir eliminación'
              : name === 'conflicto'
                ? 'Abrir conflicto'
                : 'Simular sesión expirada';
        await page.getByRole('button', { name: trigger, exact: true }).click();
        if (name === 'destructivo-activo')
          await page
            .getByLabel('Nombre exacto: Nota de ejemplo')
            .fill('Nota de ejemplo');
        await captureShot(page, 'T09', name, width, { fullPage: false });
      }
    });
  }
}
