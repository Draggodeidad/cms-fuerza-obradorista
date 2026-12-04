import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

async function tab(
  page: import('@playwright/test').Page,
  name: string,
  mobile: boolean,
) {
  const main = page.getByRole('main');
  if (mobile)
    await main
      .getByLabel('Sección', { exact: true })
      .selectOption({ label: name });
  else await main.getByRole('tab', { name }).click();
}

test('conserva cambios entre pestañas y envía el objeto completo @axe', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  let sent: Record<string, unknown> | undefined;
  await page.route('**/api/admin/settings', async (route) => {
    if (route.request().method() !== 'PUT') return route.continue();
    sent = route.request().postDataJSON() as Record<string, unknown>;
    const current = await context.request.get('/api/admin/settings');
    await route.fulfill({ status: 200, json: await current.json() });
  });
  await page.goto('/admin/sitio');
  const main = page.getByRole('main');
  await expect(main.getByLabel('Nombre del sitio')).toBeVisible({
    timeout: 30_000,
  });
  await main.getByLabel('Nombre del sitio').fill('Sitio de prueba');
  await tab(page, 'Contacto', isMobile);
  await main.getByLabel('Teléfono').fill('  ');
  await tab(page, 'Portada', isMobile);
  await expect(main.getByLabel('Nombre del sitio')).toHaveValue(
    'Sitio de prueba',
  );
  await expectNoAxeViolations(page);
  await main.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect.poll(() => sent?.siteName).toBe('Sitio de prueba');
  expect((sent?.contact as { phone: string | null }).phone).toBeNull();
  expect(sent).toHaveProperty('privacy');
  expect(sent).toHaveProperty('updatedAt');
  await expect(page.getByText('Datos del sitio actualizados.')).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test('error anidado lleva al campo', async ({ newContext, isMobile }) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  await page.route('**/api/admin/settings', async (route) => {
    if (route.request().method() !== 'PUT') return route.continue();
    await route.fulfill({
      status: 400,
      json: {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Revisa los datos.',
          details: [
            { path: ['contact', 'email'], message: 'Correo incorrecto.' },
          ],
        },
      },
    });
  });
  await page.goto('/admin/sitio');
  const main = page.getByRole('main');
  await expect(main.getByLabel('Nombre del sitio')).toBeVisible({
    timeout: 30_000,
  });
  await main.getByLabel('Nombre del sitio').fill('Cambio');
  await main.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(main.getByLabel('Correo electrónico')).toBeFocused();
  await expect(main.getByText('Correo incorrecto.')).toBeVisible();
  if (isMobile)
    await expect(main.getByLabel('Sección', { exact: true })).toHaveValue(
      'contacto',
    );
});

test('editor no tiene permiso', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.goto('/admin/sitio');
  await expect(
    page.getByRole('main').getByText('No tienes permiso', { exact: false }),
  ).toBeVisible({ timeout: 30_000 });
});

test('categorías guardan por fila y recuperan conflicto', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  let body: { name: string; updatedAt: string } | undefined;
  await page.route('**/api/admin/categories/*', async (route) => {
    body = route.request().postDataJSON() as typeof body;
    await route.fulfill({
      status: 409,
      json: { error: { code: 'EDIT_CONFLICT', message: 'Cambió.' } },
    });
  });
  await page.goto('/admin/sitio');
  const main = page.getByRole('main');
  await expect(main.getByLabel('Nombre del sitio')).toBeVisible({
    timeout: 30_000,
  });
  await tab(page, 'Categorías', isMobile);
  const region = main.getByRole('region', { name: 'Categorías' });
  const row = region.getByRole('listitem').filter({ hasText: 'noticias' });
  await row.getByRole('button', { name: 'Editar' }).click();
  await row.getByLabel('Nombre').fill('Nombre de prueba');
  await row.getByRole('button', { name: 'Guardar' }).click();
  await expect(
    page.getByText('Otra persona cambió esta categoría. Se actualizó la fila.'),
  ).toBeVisible();
  expect(body?.name).toBe('Nombre de prueba');
  expect(body?.updatedAt).toBeTruthy();
  await expect(row.getByRole('button', { name: 'Editar' })).toBeVisible();
});

test('conflicto y sesión conservan cambios', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  let status = 409;
  await page.route('**/api/admin/settings', async (route) => {
    if (route.request().method() !== 'PUT') return route.continue();
    await route.fulfill({
      status,
      json: {
        error: {
          code: status === 409 ? 'EDIT_CONFLICT' : 'UNAUTHENTICATED',
          message: 'Cambio de prueba.',
        },
      },
    });
  });
  await page.goto('/admin/sitio');
  const main = page.getByRole('main');
  await expect(main.getByLabel('Nombre del sitio')).toBeVisible({
    timeout: 30_000,
  });
  await main.getByLabel('Nombre del sitio').fill('Cambio pendiente');
  await main.getByRole('button', { name: 'Guardar cambios' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: /Copiar/ })).toBeVisible();
  await page.keyboard.press('Escape');
  status = 401;
  await main.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(dialog).toBeVisible();
  await expect(main.getByLabel('Nombre del sitio')).toHaveValue(
    'Cambio pendiente',
  );
});
