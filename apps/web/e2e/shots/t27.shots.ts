import { test } from '@playwright/test';
import { captureShot } from '../fixtures/shots';

// screenshot: datos
// screenshot: carga
// screenshot: vacio-filtros
// screenshot: error
// screenshot: crear
// screenshot: correo-repetido
// screenshot: contrasena-visible
// screenshot: rol-sin-2fa
// screenshot: bloquear
// screenshot: ultimo-admin
// screenshot: sin-permiso
const user = {
  id: 't27-ejemplo',
  name: 'Cuenta de ejemplo',
  email: 'ejemplo@example.test',
  role: 'editor',
  banned: false,
  twoFactorEnabled: false,
  mustChangePassword: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};
for (const width of [375, 1280] as const)
  for (const name of [
    'datos',
    'carga',
    'vacio-filtros',
    'error',
    'crear',
    'correo-repetido',
    'contrasena-visible',
    'rol-sin-2fa',
    'bloquear',
    'ultimo-admin',
    'sin-permiso',
  ] as const) {
    test(`${name}-${width}`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({
        baseURL,
        viewport: { width, height: 900 },
        storageState: `e2e/.auth/${name === 'sin-permiso' ? 'editor' : 'admin'}.json`,
      });
      const page = await context.newPage();
      if (name !== 'datos' && name !== 'sin-permiso')
        await page.route('**/api/admin/users**', async (route) => {
          if (route.request().method() !== 'GET') {
            if (name === 'correo-repetido')
              return route.fulfill({
                status: 409,
                json: {
                  error: { code: 'CONFLICT', message: 'Correo repetido' },
                },
              });
            if (name === 'ultimo-admin')
              return route.fulfill({
                status: 409,
                headers: { 'x-request-id': 't27-ejemplo' },
                json: {
                  error: {
                    code: 'LAST_ADMIN',
                    message:
                      'Debe quedar al menos una cuenta administradora activa.',
                  },
                },
              });
            return route.fulfill({ status: 201, json: user });
          }
          if (name === 'carga') {
            await new Promise((done) => setTimeout(done, 30000));
            return route.abort();
          }
          if (name === 'error')
            return route.fulfill({
              status: 500,
              headers: { 'x-request-id': 't27-ejemplo' },
              json: {
                error: {
                  code: 'INTERNAL_ERROR',
                  message: 'No se pudieron cargar las cuentas.',
                },
              },
            });
          const items = name === 'vacio-filtros' ? [] : [user];
          return route.fulfill({
            json: { items, page: 1, pageSize: 20, total: items.length },
          });
        });
      const sessionResponse =
        name === 'datos'
          ? await context.request.get('/api/auth/get-session')
          : null;
      const session = sessionResponse ? await sessionResponse.json() : null;
      await page.goto(
        name === 'datos'
          ? `/admin/usuarios?q=${encodeURIComponent(session.user.email)}`
          : name === 'vacio-filtros'
            ? '/admin/usuarios?q=nadie'
            : '/admin/usuarios',
      );
      if (name === 'sin-permiso')
        await page
          .getByRole('heading', { name: /permiso/i })
          .waitFor({ timeout: 30_000 });
      else {
        const region = page.getByRole('region', { name: 'Usuarios' });
        await region.waitFor({ timeout: 30_000 });
        if (name === 'carga')
          await region.getByRole('status').waitFor({ timeout: 30_000 });
        else if (name === 'error')
          await region.getByText(/t27-ejemplo/).waitFor({ timeout: 30_000 });
        else if (name === 'vacio-filtros')
          await region
            .getByText('No hay cuentas que coincidan.')
            .waitFor({ timeout: 30_000 });
        else if (name === 'datos') {
          await region
            .locator('tr:visible, ul:visible > li')
            .filter({ hasText: session.user.email })
            .waitFor({ timeout: 30_000 });
        } else {
          const row = region
            .locator('tr:visible, ul:visible > li')
            .filter({ hasText: user.email });
          await row.waitFor({ timeout: 30_000 });
          if (
            ['crear', 'correo-repetido', 'contrasena-visible'].includes(name)
          ) {
            await page.getByRole('button', { name: 'Nueva cuenta' }).click();
            const dialog = page.getByRole('dialog', { name: 'Nueva cuenta' });
            await dialog.waitFor({ timeout: 30_000 });
            if (name !== 'crear') {
              await dialog.getByLabel('Nombre').fill('Cuenta de ejemplo');
              await dialog
                .getByLabel('Correo electrónico')
                .fill('ejemplo@example.test');
              await dialog
                .getByLabel('Contraseña temporal')
                .fill('EjemploSeguro123456789');
              await dialog
                .getByRole('button', { name: 'Crear cuenta' })
                .click();
              if (name === 'correo-repetido')
                await dialog
                  .getByText('Ya existe una cuenta con este correo.')
                  .waitFor({ timeout: 30_000 });
              else
                await dialog
                  .getByText('Contraseña temporal lista para compartir')
                  .waitFor({ timeout: 30_000 });
            }
          }
          if (['rol-sin-2fa', 'bloquear', 'ultimo-admin'].includes(name)) {
            await row.getByRole('button', { name: /acciones/i }).click();
            await page
              .getByRole('menuitem', {
                name: name === 'rol-sin-2fa' ? 'Cambiar rol' : 'Bloquear',
              })
              .click();
            const dialog = page.getByRole('alertdialog');
            await dialog.waitFor({ timeout: 30_000 });
            if (name === 'ultimo-admin') {
              await dialog
                .getByLabel(/Cuenta de ejemplo/)
                .fill('Cuenta de ejemplo');
              await dialog.getByRole('button', { name: 'Bloquear' }).click();
              await page
                .getByText(
                  'Debe quedar al menos una cuenta administradora activa.',
                )
                .waitFor({ timeout: 30_000 });
            }
          }
        }
      }
      await captureShot(page, 'T27', name, width, { fullPage: true });
      await context.close();
    });
  }
