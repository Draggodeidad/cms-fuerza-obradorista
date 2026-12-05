import { test } from '@playwright/test';
import { captureShot } from '../fixtures/shots';

// screenshot: datos
// screenshot: carga
// screenshot: vacio
// screenshot: error
for (const width of [375, 1280] as const) {
  for (const name of ['datos', 'carga', 'vacio', 'error'] as const) {
    test(`${name}-${width}`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({
        baseURL,
        viewport: { width, height: 900 },
        storageState: 'e2e/.auth/editor.json',
      });
      const page = await context.newPage();
      if (name !== 'datos')
        await page.route('**/api/admin/posts**', async (route) => {
          if (name === 'carga') {
            await new Promise((done) => setTimeout(done, 30000));
            return route.abort();
          }
          if (name === 'vacio')
            return route.fulfill({
              json: { items: [], page: 1, pageSize: 5, total: 0 },
            });
          return new URL(route.request().url()).searchParams.has('status')
            ? route.continue()
            : route.fulfill({
                status: 500,
                headers: { 'x-request-id': 't18' },
              });
        });
      await page.goto('/admin');
      await page
        .getByRole('heading', { name: 'Inicio' })
        .waitFor({ timeout: 30_000 });
      if (name === 'datos')
        await page
          .locator('main section li')
          .first()
          .waitFor({ timeout: 30_000 });
      if (name === 'vacio')
        await page
          .getByText('No tienes borradores pendientes.')
          .waitFor({ timeout: 30_000 });
      if (name === 'error')
        await page.getByText(/t18/).waitFor({ timeout: 30_000 });
      if (name === 'datos' || name === 'error')
        await page
          .locator('section')
          .filter({
            has: page.getByRole('heading', { name: 'Borradores pendientes' }),
          })
          .getByRole('status')
          .waitFor({ state: 'hidden', timeout: 30_000 });
      await captureShot(page, 'T18', name, width, { fullPage: true });
      await context.close();
    });
  }
}
