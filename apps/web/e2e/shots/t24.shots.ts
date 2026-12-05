import { test, expect } from '@playwright/test';
import { captureShot } from '../fixtures/shots';
// screenshot: datos
// screenshot: carga
// screenshot: vacio
// screenshot: busqueda-vacia
// screenshot: detalle
// screenshot: detalle-acciones
// screenshot: en-uso
// screenshot: aviso-editor
// screenshot: aviso-admin
// screenshot: eliminar
// screenshot: subida-413
// screenshot: subida-415
const names = [
  'datos',
  'carga',
  'vacio',
  'busqueda-vacia',
  'detalle',
  'detalle-acciones',
  'en-uso',
  'aviso-editor',
  'aviso-admin',
  'eliminar',
  'subida-413',
  'subida-415',
] as const;
for (const width of [375, 1280] as const)
  for (const name of names) {
    test(`${name}-${width}`, async ({ browser }) => {
      const role = ['aviso-admin', 'eliminar', 'en-uso'].includes(name)
        ? 'admin'
        : 'editor';
      const context = await browser.newContext({
        storageState: `e2e/.auth/${role}.json`,
        viewport: { width, height: 900 },
      });
      const page = await context.newPage();
      const response = await context.request.get(
        '/api/admin/media?page=1&pageSize=20',
      );
      const data = (await response.json()) as {
        items: { id: string; originalName: string | null }[];
      };
      const item = data.items[0]!;
      const detail = [
        'detalle',
        'detalle-acciones',
        'en-uso',
        'aviso-editor',
        'aviso-admin',
        'eliminar',
      ].includes(name);
      if (name === 'carga')
        await page.route('**/api/admin/media?*', async () => {
          await new Promise((resolve) => setTimeout(resolve, 5000));
        });
      if (name === 'vacio' || name === 'busqueda-vacia')
        await page.route('**/api/admin/media?*', (route) =>
          route.fulfill({
            json: { items: [], total: 0, page: 1, pageSize: 20 },
          }),
        );
      if (name === 'en-uso' || name === 'eliminar')
        await page.route(`**/api/admin/media/${item.id}/usage**`, (route) =>
          route.fulfill({
            json:
              name === 'en-uso'
                ? [
                    {
                      type: 'post_cover',
                      id: item.id,
                      title: 'Asamblea comunitaria',
                    },
                  ]
                : [],
          }),
        );
      if (name.startsWith('aviso-'))
        await page.route(`**/api/admin/media/${item.id}*`, async (route) => {
          if (route.request().method() !== 'PATCH') return route.continue();
          const current = await context.request.get(
            `/api/admin/media/${item.id}`,
          );
          const media = await current.json();
          await route.fulfill({
            json: {
              ...media,
              altText: 'Texto actualizado',
              staleContent: [
                {
                  type: 'post_content',
                  id: item.id,
                  title: 'Asamblea comunitaria',
                },
                {
                  type: 'settings_about_content',
                  id: '1',
                  title: 'Quiénes somos',
                },
              ],
            },
          });
        });
      if (name.startsWith('subida-'))
        await page.route('**/api/admin/media', (route) =>
          route.request().method() === 'POST'
            ? route.fulfill({
                status: name === 'subida-413' ? 413 : 415,
                json: {
                  error: {
                    code:
                      name === 'subida-413'
                        ? 'PAYLOAD_TOO_LARGE'
                        : 'UNSUPPORTED_MEDIA_TYPE',
                    message:
                      name === 'subida-413'
                        ? 'El archivo supera el tamaño máximo de 5 MB.'
                        : 'Solo se permiten imágenes WebP, JPEG, PNG o AVIF.',
                  },
                },
              })
            : route.continue(),
        );
      await page.goto(
        `/admin/medios${detail ? `?media=${item.id}` : name === 'busqueda-vacia' ? '?q=sin-resultados' : ''}`,
      );
      const main = page.getByRole('main');
      await expect(
        main.getByRole('heading', { name: 'Biblioteca de medios' }),
      ).toBeVisible({ timeout: 30_000 });
      if (name === 'carga')
        await expect(
          main
            .getByRole('region', { name: 'Imágenes' })
            .locator('[role=status]'),
        ).toBeVisible({ timeout: 30_000 });
      else if (name === 'vacio' || name === 'busqueda-vacia')
        await expect(
          main.getByText(
            name === 'vacio'
              ? 'Aún no hay imágenes. Sube la primera.'
              : 'No encontramos imágenes con ese texto.',
          ),
        ).toBeVisible({ timeout: 30_000 });
      else if (detail) {
        const panel = page.getByRole('dialog', { name: 'Detalle de imagen' });
        await expect(panel.getByRole('heading', { name: 'Usos' })).toBeVisible({
          timeout: 30_000,
        });
        if (name === 'detalle-acciones') {
          await expect(
            panel.getByText('Esta imagen no tiene usos.'),
          ).toBeVisible({ timeout: 30_000 });
          await panel.evaluate((element) => {
            element.scrollTop = element.scrollHeight;
          });
        }
        if (name === 'en-uso')
          await expect(
            panel.getByText('Esta imagen está en uso y no se puede borrar.'),
          ).toBeVisible({ timeout: 30_000 });
        if (name === 'en-uso')
          await panel
            .getByText('Esta imagen está en uso y no se puede borrar.')
            .scrollIntoViewIfNeeded();
        if (name === 'eliminar') {
          await expect(
            panel.getByText('Esta imagen no tiene usos.'),
          ).toBeVisible({ timeout: 30_000 });
          await panel.getByRole('button', { name: 'Eliminar' }).click();
          await expect(page.getByRole('alertdialog')).toBeVisible();
        }
        if (name.startsWith('aviso-')) {
          await panel.getByRole('button', { name: 'Editar datos' }).click();
          const edit = page.getByRole('dialog', {
            name: 'Editar texto alternativo y crédito',
          });
          await edit.getByLabel('Texto alternativo').fill('Texto actualizado');
          await edit.getByRole('button', { name: 'Guardar' }).click();
          await expect(
            panel.getByText(
              name === 'aviso-editor'
                ? 'Pide a una persona administradora que actualice los textos del sitio.'
                : 'Contenido por actualizar',
            ),
          ).toBeVisible({ timeout: 30_000 });
          if (name === 'aviso-editor')
            await panel
              .getByText(
                'Pide a una persona administradora que actualice los textos del sitio.',
              )
              .scrollIntoViewIfNeeded();
          else
            await panel
              .getByRole('button', { name: 'Actualizar textos del sitio' })
              .scrollIntoViewIfNeeded();
        }
      } else if (name.startsWith('subida-')) {
        await main.getByRole('button', { name: 'Subir imágenes' }).click();
        const dialog = page.getByRole('dialog', { name: 'Subir imágenes' });
        const bytes = await page.evaluate(async () => {
          const canvas = document.createElement('canvas');
          canvas.width = 100;
          canvas.height = 100;
          const blob = await new Promise<Blob>((resolve) =>
            canvas.toBlob((value) => resolve(value!), 'image/png'),
          );
          return Array.from(new Uint8Array(await blob.arrayBuffer()));
        });
        await dialog.locator('input[type=file]').setInputFiles({
          name: 'imagen.png',
          mimeType: 'image/png',
          buffer: Buffer.from(bytes),
        });
        await expect(
          dialog.getByText(
            name === 'subida-413'
              ? 'El archivo supera el tamaño máximo de 5 MB.'
              : 'Solo se permiten imágenes WebP, JPEG, PNG o AVIF.',
          ),
        ).toBeVisible({ timeout: 30_000 });
      } else
        await expect(main.getByText(/Mostrando/)).toBeVisible({
          timeout: 30_000,
        });
      await page
        .locator('img')
        .evaluateAll((images) =>
          Promise.all(
            images.map((image) =>
              (image as HTMLImageElement).decode().catch(() => {}),
            ),
          ),
        );
      await captureShot(page, 'T24', name, width, { fullPage: false });
      await context.close();
    });
  }
