import { test } from '@playwright/test';
import { captureShot } from '../fixtures/shots';

// screenshot: datos
// screenshot: carga
// screenshot: vacio
// screenshot: error
// screenshot: crear-errores
// screenshot: eliminar
// screenshot: sin-permiso
const item = {
  id: '019b1270-0000-7000-8000-000000000001',
  platform: 'facebook',
  label: 'Fuerza Obradorista',
  handle: '@fuerzaobradorista',
  url: 'https://example.test/fuerza',
  visible: true,
  sortOrder: 0,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};
for (const width of [375, 1280] as const)
  for (const state of [
    'datos',
    'carga',
    'vacio',
    'error',
    'crear-errores',
    'eliminar',
    'sin-permiso',
  ] as const) {
    test(`${state}-${width}`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({
        baseURL,
        viewport: { width, height: 900 },
        storageState: `e2e/.auth/${state === 'sin-permiso' ? 'editor' : 'admin'}.json`,
      });
      const page = await context.newPage();
      if (state !== 'sin-permiso')
        await page.route('**/api/admin/social-links?**', async (route) => {
          if (state === 'carga') {
            await new Promise((resolve) => setTimeout(resolve, 30000));
            return route.abort();
          }
          if (state === 'error')
            return route.fulfill({
              status: 500,
              headers: { 'x-request-id': 't25-ejemplo' },
              json: {
                error: {
                  code: 'INTERNAL_ERROR',
                  message: 'No se pudieron cargar las redes.',
                },
              },
            });
          const items = state === 'vacio' ? [] : [item];
          return route.fulfill({
            json: { items, total: items.length, page: 1, pageSize: 50 },
          });
        });
      await page.goto('/admin/redes');
      if (state === 'sin-permiso')
        await page
          .getByRole('heading', { name: /permiso/i })
          .waitFor({ timeout: 30_000 });
      else {
        const region = page.getByRole('region', { name: 'Redes sociales' });
        await region.waitFor({ timeout: 30_000 });
        if (state === 'carga')
          await region.getByRole('status').waitFor({ timeout: 30_000 });
        else if (state === 'error')
          await region.getByText(/t25-ejemplo/).waitFor({ timeout: 30_000 });
        else if (state === 'vacio')
          await region
            .getByText('Aún no hay redes. Agrega la primera.')
            .waitFor({ timeout: 30_000 });
        else {
          const row = region
            .getByRole('listitem')
            .filter({ hasText: item.label });
          await row.waitFor({ timeout: 30_000 });
          if (state === 'crear-errores') {
            await page.getByRole('button', { name: 'Agregar red' }).click();
            const dialog = page.getByRole('dialog', { name: 'Agregar red' });
            await dialog.getByRole('button', { name: 'Guardar' }).click();
            await dialog
              .getByText(/Escribe una URL válida/)
              .waitFor({ timeout: 30_000 });
          }
          if (state === 'eliminar') {
            await row.getByRole('button', { name: /Acciones/ }).click();
            await page.getByRole('menuitem', { name: 'Eliminar' }).click();
            await page.getByRole('alertdialog').waitFor({ timeout: 30_000 });
          }
        }
      }
      await captureShot(page, 'T25', state, width);
      await context.close();
    });
  }
