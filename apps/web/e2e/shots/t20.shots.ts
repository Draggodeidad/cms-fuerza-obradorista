import { test, expect } from '@playwright/test';
import { captureShot } from '../fixtures/shots';
// screenshot: nueva
// screenshot: borrador
// screenshot: publicada
// screenshot: archivada
// screenshot: guardando
// screenshot: cambios
// screenshot: conflicto
// screenshot: requisitos
// screenshot: respaldo
// screenshot: sesion
// screenshot: error
// screenshot: movil-detalles
// screenshot: error-portada
// screenshot: error-categoria
const names = [
  'nueva',
  'borrador',
  'publicada',
  'archivada',
  'guardando',
  'cambios',
  'conflicto',
  'requisitos',
  'respaldo',
  'sesion',
  'error',
  'movil-detalles',
  'error-portada',
  'error-categoria',
] as const;
for (const width of [375, 1280] as const)
  for (const name of names) {
    test(`${name}-${width}`, async ({ browser }) => {
      test.setTimeout(90_000);
      const context = await browser.newContext({
        storageState: 'e2e/.auth/editor.json',
        viewport: { width, height: 900 },
      });
      const page = await context.newPage();
      const list = await context.request.get(
        '/api/admin/posts?q=Jornada%20comunitaria&page=1&pageSize=1',
      );
      const { items } = (await list.json()) as { items: { id: string }[] };
      const id = items[0]!.id;
      const detailResponse = await context.request.get(
        `/api/admin/posts/${id}`,
      );
      const detail = (await detailResponse.json()) as Record<string, unknown>;
      const newPage = ['nueva', 'respaldo'].includes(name);
      if (!newPage)
        await page.route(`**/api/admin/posts/${id}`, async (route) => {
          if (route.request().method() === 'GET') {
            if (name === 'error')
              return route.fulfill({
                status: 500,
                json: {
                  error: {
                    code: 'INTERNAL_ERROR',
                    message: 'No se pudo cargar la nota.',
                  },
                },
              });
            return route.fulfill({
              json: {
                ...detail,
                status:
                  name === 'publicada'
                    ? 'published'
                    : name === 'archivada'
                      ? 'archived'
                      : 'draft',
              },
            });
          }
          if (name === 'error-portada' || name === 'error-categoria')
            return route.fulfill({
              status: 400,
              json: {
                error: {
                  code: 'VALIDATION_ERROR',
                  message: 'Revisa los datos.',
                  details:
                    name === 'error-portada'
                      ? { mediaIds: [detail.coverMediaId] }
                      : { fields: ['categoryId'] },
                },
              },
            });
          if (name === 'guardando') {
            await new Promise((resolve) => setTimeout(resolve, 15_000));
            return route.abort();
          }
          if (name === 'conflicto')
            return route.fulfill({
              status: 409,
              json: {
                error: {
                  code: 'EDIT_CONFLICT',
                  message: 'Esta nota cambió. Recarga antes de guardar.',
                },
              },
            });
          if (name === 'sesion')
            return route.fulfill({
              status: 401,
              json: {
                error: { code: 'UNAUTHENTICATED', message: 'Sesión expirada' },
              },
            });
          return route.continue();
        });
      if (name === 'requisitos')
        await page.route(`**/api/admin/posts/${id}/publish`, (route) =>
          route.fulfill({
            status: 400,
            json: {
              error: {
                code: 'PUBLISH_REQUIREMENTS',
                message: 'Completa los requisitos.',
                details: {
                  missing: [
                    { field: 'title' },
                    { field: 'excerpt' },
                    { field: 'coverMediaId' },
                  ],
                },
              },
            },
          }),
        );
      await page.goto(newPage ? '/admin/notas/nueva' : `/admin/notas/${id}`);
      const main = page.getByRole('main');
      if (name === 'error')
        await expect(main.getByRole('alert')).toBeVisible({ timeout: 30_000 });
      else {
        await expect(
          main.getByRole('heading', {
            name: newPage ? 'Nueva nota' : 'Editar nota',
          }),
        ).toBeVisible({ timeout: 30_000 });
        if (
          [
            'guardando',
            'cambios',
            'conflicto',
            'sesion',
            'respaldo',
            'error-portada',
            'error-categoria',
          ].includes(name)
        ) {
          await main
            .getByLabel('Título', { exact: true })
            .fill('Una nota para la comunidad');
          if (name === 'respaldo') {
            await expect
              .poll(
                () =>
                  page.evaluate(() =>
                    Object.keys(localStorage).some((key) =>
                      key.startsWith('fo:draft:'),
                    ),
                  ),
                { timeout: 15_000 },
              )
              .toBe(true);
            await page.reload();
            await expect(
              main.getByRole('button', { name: 'Recuperar la versión local' }),
            ).toBeVisible({ timeout: 30_000 });
          } else if (name !== 'cambios') {
            await main
              .getByRole('button', { name: 'Guardar', exact: true })
              .filter({ visible: true })
              .click();
            if (name === 'guardando')
              await expect(
                main.getByText('Guardando…').filter({ visible: true }),
              ).toBeVisible();
            if (name === 'conflicto')
              await expect(
                page.getByRole('dialog', { name: 'Hay cambios más recientes' }),
              ).toBeVisible({ timeout: 30_000 });
            if (name === 'sesion')
              await expect(
                page.getByRole('dialog', { name: 'Tu sesión expiró' }),
              ).toBeVisible({ timeout: 30_000 });
          }
        }
        if (
          width === 375 &&
          ['borrador', 'publicada', 'archivada'].includes(name)
        )
          await main
            .getByRole('button', { name: 'Detalles', exact: true })
            .click();
        if (name === 'requisitos' || name === 'movil-detalles') {
          const region =
            width === 375 ? page.getByRole('dialog') : main.locator('aside');
          if (width === 375)
            await main
              .getByRole('button', { name: 'Detalles', exact: true })
              .click();
          if (name === 'requisitos') {
            await region
              .getByRole('button', { name: 'Publicar', exact: true })
              .click();
            if (width === 375) await page.keyboard.press('Escape');
            await expect(main.getByText('Antes de publicar')).toBeVisible({
              timeout: 30_000,
            });
          }
        }
      }
      const panel =
        width === 375
          ? page.getByRole('dialog', { name: 'Detalles' })
          : main.locator('aside');
      if (
        [
          'borrador',
          'publicada',
          'archivada',
          'movil-detalles',
          'error-portada',
          'error-categoria',
        ].includes(name)
      ) {
        const cover = panel.locator(
          'section[aria-labelledby=post-cover-label] img',
        );
        await expect(cover).toBeVisible({ timeout: 30_000 });
        await cover.evaluate(async (image) => {
          await (image as HTMLImageElement).decode();
        });
        expect(
          await cover.evaluate(
            (image) => (image as HTMLImageElement).naturalWidth,
          ),
        ).toBeGreaterThan(0);
      }
      await captureShot(page, 'T20', name, width, { fullPage: false });
      await context.close();
    });
  }
