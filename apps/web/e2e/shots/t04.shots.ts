import { test } from '@playwright/test';
import { captureShot } from '../fixtures/shots';

test.use({ locale: 'es-MX' });

// screenshot: tokens
// screenshot: espacio
// screenshot: movimiento
// screenshot: tipografia
// screenshot: botones
// screenshot: campos
// screenshot: controles
// screenshot: estados
// screenshot: dialogo
// screenshot: alerta
// screenshot: hoja
// screenshot: menu
// screenshot: foco-claro
// screenshot: foco-oscuro
for (const width of [375, 1280] as const) {
  for (const name of [
    'tokens',
    'espacio',
    'movimiento',
    'tipografia',
    'botones',
    'campos',
    'controles',
    'estados',
    'dialogo',
    'alerta',
    'hoja',
    'menu',
    'foco-claro',
    'foco-oscuro',
  ] as const) {
    test(`${name}-${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/dev/ui');
      await page
        .getByRole('heading', { name: 'Catálogo de interfaz' })
        .waitFor({ timeout: 30_000 });
      if (name === 'dialogo')
        await page
          .getByRole('button', { name: 'Abrir diálogo', exact: true })
          .click();
      if (name === 'alerta')
        await page
          .getByRole('button', { name: 'Abrir confirmación destructiva' })
          .click();
      if (name === 'hoja')
        await page.getByRole('button', { name: 'Abrir hoja' }).click();
      if (name === 'menu')
        await page
          .getByRole('button', { name: 'Abrir menú', exact: true })
          .click();
      if (name === 'foco-claro')
        await page
          .getByRole('button', { name: 'Acción secundaria', exact: true })
          .first()
          .focus();
      if (name === 'foco-oscuro')
        await page
          .getByRole('button', { name: 'Foco sobre fondo oscuro' })
          .focus();
      await page.waitForTimeout(350);
      const selectors: Record<string, string> = {
        tokens: '#colors',
        espacio: '#geometry',
        movimiento: '#motion',
        tipografia: '#type',
        botones: '#buttons',
        campos: '#fields',
        controles: '#controls',
        estados: '#states',
      };
      const selector = selectors[name];
      await captureShot(
        page,
        'T04',
        name,
        width,
        selector ? { selector } : { fullPage: false },
      );
    });
  }
}
