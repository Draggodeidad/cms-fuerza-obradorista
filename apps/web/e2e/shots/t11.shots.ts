import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { captureShot } from '../fixtures/shots';
test.setTimeout(60_000);
// screenshot: biblioteca
// screenshot: vacio
// screenshot: busqueda-vacia
// screenshot: subir
// screenshot: multiple
// screenshot: editar-alt
// screenshot: aviso-admin
// screenshot: aviso-editor
const makeItem = (id: string) => ({
  id,
  r2Key: id,
  thumbR2Key: id,
  url: '/media/demo',
  thumbUrl: '/media/demo',
  originalName: `${id}.jpg`,
  mimeType: 'image/jpeg',
  sizeBytes: 10,
  width: 100,
  height: 100,
  altText: '',
  credit: null,
  uploadedBy: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});
for (const width of [375, 1280] as const)
  for (const state of [
    'biblioteca',
    'vacio',
    'busqueda-vacia',
    'subir',
    'multiple',
    'editar-alt',
    'aviso-admin',
    'aviso-editor',
  ] as const) {
    test(`${state}-${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.route('**/api/admin/media**', async (route) => {
        if (route.request().method() === 'PATCH')
          return route.fulfill({
            json: {
              ...makeItem('asamblea'),
              altText: 'Personas reunidas',
              staleContent: [
                { type: 'post_content', id: 'nota', title: 'Asamblea local' },
                {
                  type: 'settings_about_content',
                  id: '1',
                  title: 'Quiénes somos',
                },
              ],
            },
          });
        const q = new URL(route.request().url()).searchParams.get('q');
        return route.fulfill({
          json: {
            items:
              state === 'vacio' || q
                ? []
                : [makeItem('asamblea'), makeItem('reunion')],
            total: state === 'vacio' || q ? 0 : 2,
            page: 1,
            pageSize: 20,
          },
        });
      });
      await page.route('**/media/demo', async (route) =>
        route.fulfill({
          status: 200,
          contentType: 'image/png',
          body: await readFile(
            new URL('../../scripts/miniatura.png', import.meta.url),
          ),
        }),
      );
      await page.goto(
        `/dev/ui${state === 'aviso-editor' ? '?t11-editor' : ''}#t11`,
      );
      await expect(page.locator('#t11')).toBeVisible({ timeout: 30_000 });
      await page
        .getByRole('button', {
          name:
            state === 'multiple' ? 'Elegir varias imágenes' : 'Elegir portada',
        })
        .click();
      const dialog = page.getByRole('dialog', { name: 'Elegir imágenes' });
      await expect(dialog).toBeVisible();
      if (state === 'busqueda-vacia') {
        await dialog.getByLabel('Buscar imágenes').fill('sin resultados');
        await expect(
          dialog.getByText('No hay resultados para esta búsqueda.'),
        ).toBeVisible();
      } else if (state === 'vacio')
        await expect(
          dialog.getByText('Todavía no hay imágenes.'),
        ).toBeVisible();
      else if (state === 'subir')
        await dialog.getByRole('tab', { name: 'Subir nueva' }).click();
      else {
        await expect(
          dialog.getByRole('button', { name: /^asamblea\.jpg/ }),
        ).toBeVisible();
        if (state === 'multiple') {
          await dialog.getByRole('button', { name: /^asamblea\.jpg/ }).click();
          await dialog.getByRole('button', { name: /^reunion\.jpg/ }).click();
        }
        if (['editar-alt', 'aviso-admin', 'aviso-editor'].includes(state)) {
          await dialog
            .getByRole('button', {
              name: 'Editar texto alternativo y crédito de asamblea.jpg',
              exact: true,
            })
            .first()
            .click();
          const edit = page.getByRole('dialog', {
            name: 'Editar texto alternativo y crédito',
          });
          await edit.getByLabel('Texto alternativo').fill('Personas reunidas');
          if (state !== 'editar-alt') {
            await edit.getByRole('button', { name: 'Guardar' }).click();
            await expect(
              dialog.getByText('Contenido por actualizar'),
            ).toBeVisible();
          }
        }
      }
      await captureShot(
        page,
        'T11',
        state,
        width,
        state === 'aviso-admin' || state === 'aviso-editor'
          ? { selector: 'aside[aria-label="Contenido por actualizar"]' }
          : { fullPage: false },
      );
    });
  }
