import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { captureShot } from '../fixtures/shots';
// screenshot: fotos
// screenshot: vacio
// screenshot: subiendo
// screenshot: error-foto
// screenshot: reordenando
// screenshot: editar-alt
// screenshot: requisitos
// screenshot: ultima
// screenshot: conflicto
// screenshot: movil
// screenshot: fotos-barra
const id = '01900000-0000-7000-8000-000000000001';
const photoId = '01900000-0000-7000-8000-000000000002';
const photos = [photoId, '01900000-0000-7000-8000-000000000003'].map(
  (photoId, index) => ({
    id: photoId,
    r2Key: 'demo',
    thumbR2Key: 'demo',
    url: '/media/demo-t23',
    thumbUrl: '/media/demo-t23',
    originalName: `asamblea-${index + 1}.jpg`,
    mimeType: 'image/jpeg',
    sizeBytes: 10,
    width: 100,
    height: 100,
    altText: '',
    credit: null,
    uploadedBy: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    caption: 'Encuentro comunitario',
    sortOrder: index,
  }),
);
const names = [
  'fotos',
  'vacio',
  'subiendo',
  'error-foto',
  'reordenando',
  'editar-alt',
  'requisitos',
  'ultima',
  'conflicto',
  'movil',
] as const;
for (const width of [375, 1280] as const)
  for (const name of names) {
    test(`${name}-${width}`, async ({ browser }) => {
      const context = await browser.newContext({
        storageState: 'e2e/.auth/admin.json',
        viewport: { width, height: 900 },
      });
      const page = await context.newPage();
      let releaseOrderSave!: () => void;
      const orderSavePending = new Promise<void>((resolve) => {
        releaseOrderSave = resolve;
      });
      let orderSaveStarted!: () => void;
      const orderSaveSignal = new Promise<void>((resolve) => {
        orderSaveStarted = resolve;
      });
      const album = {
        id,
        title: 'Asamblea comunitaria',
        slug: 'asamblea-comunitaria',
        description: 'Encuentro de la comunidad.',
        status: name === 'ultima' ? 'published' : 'draft',
        cover: null,
        eventDate: null,
        location: 'Tabasco',
        publishedAt: null,
        createdAt: photos[0]!.createdAt,
        updatedAt: photos[0]!.updatedAt,
        coverMediaId: null,
        createdBy: null,
        updatedBy: null,
        photos:
          name === 'vacio'
            ? []
            : name === 'ultima'
              ? photos.slice(0, 1)
              : photos,
      };
      await page.route('**/media/demo-t23', async (route) =>
        route.fulfill({
          contentType: 'image/png',
          body: await readFile(
            new URL('../../scripts/miniatura.png', import.meta.url),
          ),
        }),
      );
      await page.route(`**/api/admin/albums/${id}**`, async (route) => {
        if (name === 'reordenando' && route.request().method() === 'PATCH') {
          orderSaveStarted();
          await orderSavePending;
          return route.fulfill({ json: album });
        }
        if (name === 'conflicto' && route.request().method() === 'PATCH')
          return route.fulfill({
            status: 409,
            json: {
              error: {
                code: 'EDIT_CONFLICT',
                message: 'Otra persona modificó este contenido.',
              },
            },
          });
        return route.fulfill({ json: album });
      });
      if (name === 'requisitos')
        await page.addInitScript(
          ({ id, photoId }) =>
            sessionStorage.setItem(
              `fo:publish-missing:${id}`,
              JSON.stringify([{ field: 'altText', mediaId: photoId }]),
            ),
          { id, photoId },
        );
      if (name === 'subiendo' || name === 'error-foto')
        await page.route('**/api/admin/media', async (route) => {
          if (name === 'subiendo')
            await new Promise((resolve) => setTimeout(resolve, 10_000));
          else
            await route.fulfill({
              status: 415,
              json: {
                error: {
                  code: 'UNSUPPORTED_MEDIA_TYPE',
                  message: 'Formato no admitido.',
                },
              },
            });
        });
      await page.goto(`/admin/galeria/${id}`);
      const main = page.getByRole('main');
      await expect(
        main.getByRole('heading', { name: 'Editar álbum' }),
      ).toBeVisible({ timeout: 30_000 });
      if (name === 'editar-alt') {
        await main
          .locator(`[data-item-id="${photoId}"]`)
          .getByRole('button', { name: 'Editar texto alternativo y crédito' })
          .click();
        await expect(page.getByRole('dialog')).toBeVisible();
      }
      if (name === 'conflicto') {
        await main
          .locator(`[data-item-id="${photoId}"]`)
          .getByRole('button', { name: 'Usar como portada' })
          .click();
        await expect(page.getByRole('dialog')).toBeVisible();
      }
      if (name === 'subiendo' || name === 'error-foto') {
        await main
          .getByRole('button', { name: 'Subir fotos' })
          .evaluateAll((buttons) =>
            (
              buttons.find(
                (button) => button.getClientRects().length > 0,
              ) as HTMLElement
            ).click(),
          );
        await main.locator('input[type=file]').setInputFiles({
          name: 'foto.png',
          mimeType: 'image/png',
          buffer: await readFile(
            new URL('../../scripts/miniatura.png', import.meta.url),
          ),
        });
        await expect(main.getByText('foto.png')).toBeVisible();
        if (name === 'error-foto')
          await expect(
            main.getByRole('button', { name: /Reintentar/ }),
          ).toBeVisible({ timeout: 30_000 });
      }
      if (name === 'reordenando') {
        await main
          .locator(`[data-item-id="${photoId}"]`)
          .getByRole('button', { name: /Mover después/ })
          .click();
        await orderSaveSignal;
        await expect(main.getByText('Guardando orden…')).toBeVisible();
      }
      if (width === 375)
        await page.addStyleTag({
          content: '.fixed-upload { display: none !important; }',
        });
      await captureShot(page, 'T23', name, width);
      if (name === 'fotos') {
        if (width === 375)
          await page.addStyleTag({
            content: '.fixed-upload { display: block !important; }',
          });
        await captureShot(page, 'T23', 'fotos-barra', width, {
          fullPage: false,
        });
      }
      releaseOrderSave();
      await context.close();
    });
  }
