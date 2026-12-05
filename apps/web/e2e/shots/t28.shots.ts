import { test } from '@playwright/test';
import { captureShot } from '../fixtures/shots';

// screenshot: datos
// screenshot: carga
// screenshot: vacio
// screenshot: error
// screenshot: rango
// screenshot: detalle
// screenshot: filtros
// screenshot: sin-permiso
const row = {
  id: '01900000-0000-7000-8000-000000000001',
  userId: 'user-1',
  userEmail: 'admin@example.test',
  action: 'update',
  entityType: 'post',
  entityId: '01900000-0000-7000-8000-000000000002',
  summary: 'Se actualizó la nota.',
  metadata: { fields: ['title', 'content'], change: 'content_rerendered' },
  ipAddress: '192.0.2.1',
  createdAt: '2026-12-01T18:00:00.000Z',
};
for (const width of [375, 1280] as const) {
  for (const name of [
    'datos',
    'carga',
    'vacio',
    'error',
    'rango',
    'detalle',
    'filtros',
    'sin-permiso',
  ] as const) {
    test(`${name}-${width}`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({
        baseURL,
        viewport: { width, height: 900 },
        storageState: `e2e/.auth/${name === 'sin-permiso' ? 'editor' : 'admin'}.json`,
      });
      const page = await context.newPage();
      if (name !== 'sin-permiso')
        await page.route('**/api/admin/audit-log**', async (route) => {
          if (name === 'carga') {
            await new Promise((done) => setTimeout(done, 30000));
            return route.abort();
          }
          if (name === 'error')
            return route.fulfill({
              status: 500,
              headers: { 'x-request-id': 't28-ejemplo' },
              json: {
                error: {
                  code: 'INTERNAL_ERROR',
                  message: 'No se pudo cargar la bitácora.',
                },
              },
            });
          const items = name === 'vacio' ? [] : [row];
          return route.fulfill({
            json: { items, page: 1, pageSize: 20, total: items.length },
          });
        });
      await page.goto(
        name === 'rango'
          ? '/admin/bitacora?from=2026-12-03T06%3A00%3A00.000Z&to=2026-12-02T05%3A59%3A59.999Z'
          : '/admin/bitacora',
      );
      await page.locator('main').waitFor({ timeout: 30_000 });
      if (name === 'sin-permiso')
        await page
          .getByRole('heading', { name: /permiso/i })
          .waitFor({ timeout: 30_000 });
      else {
        const region = page.getByRole('region', { name: 'Bitácora' });
        await region.waitFor({ timeout: 30_000 });
        if (name === 'carga')
          await region.getByRole('status').waitFor({ timeout: 30_000 });
        else if (name === 'vacio')
          await region
            .getByText('No hay registros con estos filtros.')
            .waitFor({ timeout: 30_000 });
        else if (name === 'error')
          await region.getByText(/t28-ejemplo/).waitFor({ timeout: 30_000 });
        else if (name === 'rango') {
          if (width === 375)
            await region.getByRole('button', { name: /Filtros/ }).click();
          await region
            .getByRole('alert')
            .getByText(
              'La fecha final debe ser igual o posterior a la inicial.',
            )
            .waitFor({ timeout: 30_000 });
        } else {
          await region
            .getByText('Se actualizó la nota.')
            .filter({ visible: true })
            .waitFor({ timeout: 30_000 });
          if (name === 'detalle')
            await region
              .getByRole('button', { name: 'Ver detalle' })
              .filter({ visible: true })
              .click();
          if (name === 'detalle')
            await page
              .getByRole('dialog', { name: 'Detalle del registro' })
              .waitFor({ timeout: 30_000 });
          if (name === 'filtros' && width === 375)
            await region.getByRole('button', { name: /Filtros/ }).click();
        }
      }
      await captureShot(page, 'T28', name, width, { fullPage: true });
      await context.close();
    });
  }
}
