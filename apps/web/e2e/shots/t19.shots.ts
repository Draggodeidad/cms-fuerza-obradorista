import { test, expect } from '@playwright/test';
import { captureShot } from '../fixtures/shots';
// screenshot: editor
// screenshot: admin
// screenshot: carga
// screenshot: vacio
// screenshot: vacio-filtrado
// screenshot: error
// screenshot: menu
// screenshot: archivar
// screenshot: eliminar
// screenshot: requisitos
// screenshot: titulo-largo
// screenshot: sin-portada
// screenshot: con-portada
const names = [
  'editor',
  'admin',
  'carga',
  'vacio',
  'vacio-filtrado',
  'error',
  'menu',
  'archivar',
  'eliminar',
  'requisitos',
  'titulo-largo',
  'sin-portada',
  'con-portada',
] as const;
for (const width of [375, 1280] as const)
  for (const name of names) {
    test(`${name}-${width}`, async ({ browser }) => {
      const context = await browser.newContext({
        storageState: `e2e/.auth/${name === 'admin' || name === 'eliminar' ? 'admin' : 'editor'}.json`,
        viewport: { width, height: 900 },
      });
      const page = await context.newPage();
      if (name === 'carga')
        await page.route('**/api/admin/posts?*', async () => {
          await new Promise((resolve) => setTimeout(resolve, 5000));
        });
      if (name === 'vacio' || name === 'vacio-filtrado')
        await page.route('**/api/admin/posts?*', (route) =>
          route.fulfill({
            json: { items: [], total: 0, page: 1, pageSize: 20 },
          }),
        );
      if (name === 'error')
        await page.route('**/api/admin/posts?*', (route) =>
          route.fulfill({
            status: 500,
            headers: { 'x-request-id': 't19-ejemplo' },
            json: {
              error: {
                code: 'INTERNAL_ERROR',
                message: 'No se pudieron cargar las notas.',
              },
            },
          }),
        );
      if (name === 'requisitos')
        await page.route('**/api/admin/posts/*/publish', (route) =>
          route.fulfill({
            status: 400,
            json: {
              error: {
                code: 'PUBLISH_REQUIREMENTS',
                message: 'Completa los requisitos.',
                details: { missing: [{ field: 'title' }] },
              },
            },
          }),
        );
      await page.goto(
        `/admin/notas${name === 'vacio-filtrado' ? '?q=sin-resultados' : name === 'sin-portada' ? '?q=Conversatorio%20ciudadano%20en%20Morelia%2029' : name === 'con-portada' || name === 'requisitos' ? '?q=Jornada%20comunitaria%20en%20Oaxaca%2026' : name === 'titulo-largo' ? '?q=Comunidades%20de%20M%C3%A9rida' : ['menu', 'archivar', 'eliminar'].includes(name) ? '?q=Comunidades%20de%20M%C3%A9rida' : ''}`,
      );
      const main = page.getByRole('main');
      await expect(main.getByRole('heading', { name: 'Notas' })).toBeVisible({
        timeout: 30_000,
      });
      if (name === 'carga')
        await expect(main.getByRole('status')).toBeVisible();
      else if (name === 'vacio')
        await expect(
          main.getByText('Aún no hay notas. Crea la primera.'),
        ).toBeVisible({ timeout: 30_000 });
      else if (name === 'vacio-filtrado')
        await expect(
          main.getByText(
            'No hay notas que coincidan. Prueba con otros filtros.',
          ),
        ).toBeVisible({ timeout: 30_000 });
      else if (name === 'error')
        await expect(main.getByRole('alert')).toBeVisible({ timeout: 30_000 });
      else {
        await expect(main.getByText(/Mostrando/)).toBeVisible({
          timeout: 30_000,
        });
        if (['menu', 'archivar', 'eliminar', 'requisitos'].includes(name)) {
          const title =
            name === 'requisitos'
              ? 'Jornada comunitaria en Oaxaca 26'
              : await main
                  .getByRole('link', { name: /^Comunidades de Mérida/ })
                  .textContent();
          await main
            .getByRole('button', {
              name: `Acciones para ${title}`,
              exact: true,
            })
            .click();
          const menu = page.getByRole('menu');
          if (name === 'archivar')
            await menu.getByRole('menuitem', { name: 'Archivar' }).click();
          if (name === 'eliminar')
            await menu
              .getByRole('menuitem', { name: 'Eliminar definitivamente' })
              .click();
          if (name === 'requisitos') {
            await menu.getByRole('menuitem', { name: 'Publicar' }).click();
            await expect(page).toHaveURL(/\/admin\/notas\/[^?]+$/, {
              timeout: 30_000,
            });
          }
        }
      }
      await captureShot(page, 'T19', name, width, { fullPage: false });
      await context.close();
    });
  }
