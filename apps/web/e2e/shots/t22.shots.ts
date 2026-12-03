import { test, expect } from '@playwright/test';
import { captureShot } from '../fixtures/shots';
// screenshot: datos
// screenshot: carga
// screenshot: vacio
// screenshot: vacio-filtrado
// screenshot: error
// screenshot: nuevo
// screenshot: archivar
// screenshot: eliminar
// screenshot: paginacion
const names = [
  'datos',
  'carga',
  'vacio',
  'vacio-filtrado',
  'error',
  'nuevo',
  'archivar',
  'eliminar',
  'paginacion',
] as const;
for (const width of [375, 1280] as const) {
  for (const name of names) {
    test(`${name}-${width}`, async ({ browser }) => {
      const context = await browser.newContext({
        storageState: `e2e/.auth/${name === 'eliminar' ? 'admin' : 'editor'}.json`,
        viewport: { width, height: 900 },
      });
      const admin = await browser.newContext({
        storageState: 'e2e/.auth/admin.json',
      });
      const page = await context.newPage();
      const title = 'Asamblea comunitaria T22';
      const created = await context.request.post('/api/admin/albums', {
        data: { title },
      });
      expect(created.status()).toBe(201);
      const { id } = (await created.json()) as { id: string };
      try {
        if (name === 'paginacion')
          await page.route('**/api/admin/albums?*', async (route) => {
            const response = await route.fetch();
            const data = (await response.json()) as { items: unknown[] };
            await route.fulfill({
              response,
              json: { ...data, total: 40, page: 1, pageSize: 20 },
            });
          });
        if (name === 'carga')
          await page.route('**/api/admin/albums?*', async () => {
            await new Promise((resolve) => setTimeout(resolve, 5000));
          });
        if (name === 'vacio' || name === 'vacio-filtrado')
          await page.route('**/api/admin/albums?*', (route) =>
            route.fulfill({
              json: { items: [], total: 0, page: 1, pageSize: 20 },
            }),
          );
        if (name === 'error')
          await page.route('**/api/admin/albums?*', (route) =>
            route.fulfill({
              status: 500,
              headers: { 'x-request-id': 't22-ejemplo' },
              json: {
                error: {
                  code: 'INTERNAL_ERROR',
                  message: 'No se pudieron cargar los álbumes.',
                },
              },
            }),
          );
        const q =
          name === 'datos' || name === 'nuevo'
            ? '?q=Encuentro'
            : name === 'vacio-filtrado'
              ? '?q=sin-resultados'
              : ['archivar', 'eliminar'].includes(name)
                ? `?q=${encodeURIComponent(title)}`
                : '';
        await page.goto(`/admin/galeria${q}`);
        const main = page.getByRole('main');
        await expect(
          main.getByRole('heading', { name: 'Álbumes', exact: true }),
        ).toBeVisible({ timeout: 30_000 });
        if (name === 'carga')
          await expect(main.getByRole('status')).toBeVisible();
        else if (name === 'error')
          await expect(main.getByRole('alert')).toBeVisible({
            timeout: 30_000,
          });
        else if (name === 'vacio' || name === 'vacio-filtrado')
          await expect(
            main.getByText(
              name === 'vacio'
                ? 'Aún no hay álbumes. Crea el primero.'
                : 'No hay álbumes que coincidan. Prueba con otros filtros.',
            ),
          ).toBeVisible({ timeout: 30_000 });
        else {
          await expect(main.getByText(/Mostrando/)).toBeVisible({
            timeout: 30_000,
          });
          if (name === 'nuevo')
            await main.getByRole('button', { name: 'Nuevo álbum' }).click();
          if (name === 'archivar' || name === 'eliminar') {
            await main
              .getByRole('region', { name: 'Listado de álbumes' })
              .getByRole('button', { name: `Acciones para ${title}` })
              .click();
            await page
              .getByRole('menu')
              .getByRole('menuitem', {
                name:
                  name === 'archivar' ? 'Archivar' : 'Eliminar definitivamente',
              })
              .click();
          }
        }
        if (name === 'datos' || name === 'nuevo') {
          await page
            .locator('main img')
            .evaluateAll((images) =>
              Promise.all(
                images.map((image) =>
                  (image as HTMLImageElement).decode().catch(() => {}),
                ),
              ),
            );
        }
        if (name === 'paginacion')
          await main
            .getByRole('button', { name: 'Siguiente' })
            .scrollIntoViewIfNeeded();
        await captureShot(page, 'T22', name, width, { fullPage: false });
      } finally {
        await admin.request.delete(`/api/admin/albums/${id}`, { data: {} });
        await context.close();
        await admin.close();
      }
    });
  }
}
