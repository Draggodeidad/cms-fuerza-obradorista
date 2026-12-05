import { test, expect } from '@playwright/test';
import { captureShot } from '../fixtures/shots';
// screenshot: portada
// screenshot: quienes
// screenshot: contacto
// screenshot: privacidad
// screenshot: seo
// screenshot: categorias
// screenshot: error-anidado
// screenshot: imagen-inexistente
// screenshot: conflicto
// screenshot: cambios
// screenshot: categoria-editando
// screenshot: sin-permiso
const names = [
  'portada',
  'quienes',
  'contacto',
  'privacidad',
  'seo',
  'categorias',
  'error-anidado',
  'imagen-inexistente',
  'conflicto',
  'cambios',
  'categoria-editando',
  'sin-permiso',
] as const;
for (const width of [375, 1280] as const) {
  for (const name of names) {
    test(`${name}-${width}`, async ({ browser }) => {
      const context = await browser.newContext({
        storageState: `e2e/.auth/${name === 'sin-permiso' ? 'editor' : 'admin'}.json`,
        viewport: { width, height: 900 },
      });
      const page = await context.newPage();
      let heroId = '';
      if (['error-anidado', 'imagen-inexistente', 'conflicto'].includes(name)) {
        await page.route('**/api/admin/settings', async (route) => {
          if (route.request().method() !== 'PUT') {
            const response = await route.fetch();
            const data = (await response.json()) as {
              hero: { mediaId: string | null };
            };
            heroId = data.hero.mediaId ?? '';
            return route.fulfill({ response });
          }
          if (name === 'error-anidado')
            return route.fulfill({
              status: 400,
              json: {
                error: {
                  code: 'VALIDATION_ERROR',
                  message: 'Revisa los datos.',
                  details: [
                    {
                      path: ['contact', 'email'],
                      message: 'Correo incorrecto.',
                    },
                  ],
                },
              },
            });
          if (name === 'imagen-inexistente')
            return route.fulfill({
              status: 400,
              json: {
                error: {
                  code: 'VALIDATION_ERROR',
                  message:
                    'Algunas imágenes ya no están disponibles. Selecciónalas de nuevo.',
                  details: {
                    mediaIds: [heroId],
                  },
                },
              },
            });
          return route.fulfill({
            status: 409,
            json: {
              error: {
                code: 'EDIT_CONFLICT',
                message: 'Este contenido cambió por otra persona.',
              },
            },
          });
        });
      }
      const tab = [
        'quienes',
        'contacto',
        'privacidad',
        'seo',
        'categorias',
      ].includes(name)
        ? name
        : name === 'categoria-editando'
          ? 'categorias'
          : 'portada';
      await page.goto(`/admin/sitio?tab=${tab}`);
      const main = page.getByRole('main');
      if (name === 'sin-permiso')
        await expect(
          main.getByText('No tienes permiso', { exact: false }),
        ).toBeVisible({ timeout: 30_000 });
      else {
        await expect(
          main.getByRole('heading', { name: 'Datos del sitio' }),
        ).toBeVisible({ timeout: 30_000 });
        if (tab === 'categorias')
          await expect(
            main
              .getByRole('region', { name: 'Categorías' })
              .getByRole('listitem'),
          ).toHaveCount(3, { timeout: 30_000 });
        else if (tab === 'quienes')
          await expect(main.getByLabel('Texto de quiénes somos')).toBeVisible({
            timeout: 30_000,
          });
        else if (tab === 'privacidad')
          await expect(
            main.getByLabel('Aviso de privacidad', { exact: true }),
          ).toBeVisible({ timeout: 30_000 });
        else
          await expect(
            main.getByRole('button', { name: 'Guardar cambios' }),
          ).toBeVisible({ timeout: 30_000 });
        if (name === 'categoria-editando')
          await main
            .getByRole('listitem')
            .filter({ hasText: 'noticias' })
            .getByRole('button', { name: 'Editar' })
            .click();
        if (
          [
            'error-anidado',
            'imagen-inexistente',
            'conflicto',
            'cambios',
          ].includes(name)
        ) {
          await main.getByLabel('Nombre del sitio').fill('Nombre actualizado');
          if (name !== 'cambios')
            await main.getByRole('button', { name: 'Guardar cambios' }).click();
          if (name === 'conflicto')
            await expect(page.getByRole('dialog')).toBeVisible();
          if (name === 'error-anidado')
            await expect(main.getByText('Correo incorrecto.')).toBeVisible();
          if (name === 'imagen-inexistente')
            await expect(main.getByRole('alert')).toContainText(
              'Algunas imágenes ya no están disponibles. Selecciónalas de nuevo.',
            );
        }
      }
      await captureShot(page, 'T26', name, width, { fullPage: false });
      await context.close();
    });
  }
}
