import { test } from '@playwright/test';
import { captureShot } from '../fixtures/shots';

// screenshot: editor
// screenshot: admin
// screenshot: menu
// screenshot: gate
// screenshot: sin-permiso
// screenshot: error
// screenshot: no-encontrada
for (const width of [375, 1280] as const) {
  for (const name of [
    'editor',
    'admin',
    'menu',
    'gate',
    'sin-permiso',
    'error',
    'no-encontrada',
  ] as const) {
    test(`${name}-${width}`, async ({ browser, baseURL }) => {
      const role =
        name === 'gate'
          ? 'admin-sin-2fa'
          : name === 'admin' || name === 'menu'
            ? 'admin'
            : 'editor';
      const context = await browser.newContext({
        baseURL,
        viewport: { width, height: 900 },
        storageState: `e2e/.auth/${role}.json`,
      });
      const page = await context.newPage();
      await page.goto(
        name === 'gate'
          ? '/admin/cuenta'
          : name === 'sin-permiso'
            ? '/admin/usuarios'
            : name === 'error'
              ? '/admin/error-prueba'
              : name === 'no-encontrada'
                ? '/admin/inexistente'
                : '/admin',
      );
      await page.getByRole('main').waitFor();
      if (name === 'menu' && width === 375)
        await page.getByRole('button', { name: 'Abrir menú' }).click();
      await captureShot(page, 'T05', name, width, { fullPage: false });
      await context.close();
    });
  }
}
