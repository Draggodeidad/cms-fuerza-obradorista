import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

const user = {
  id: 't27-user',
  name: 'Cuenta de prueba',
  email: 'cuenta@example.test',
  role: 'editor',
  banned: false,
  twoFactorEnabled: false,
  mustChangePassword: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};
const list = (items: unknown[]) => ({
  items,
  page: 1,
  pageSize: 20,
  total: items.length,
});
for (const width of [375, 1280]) {
  test(`usuarios, diálogos y accesibilidad ${width} @axe`, async ({
    newContext,
  }) => {
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      viewport: { width, height: 900 },
    });
    const page = await context.newPage();
    await page.route('**/api/admin/users?**', (route) =>
      route.fulfill({ json: list([user]) }),
    );
    await page.goto('/admin/usuarios');
    const region = page.getByRole('region', { name: 'Usuarios' });
    const row = region
      .locator('tr:visible, ul:visible > li')
      .filter({ hasText: user.email });
    await expect(row).toBeVisible({ timeout: 30_000 });
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
    await expectNoAxeViolations(page);
    await row.getByRole('button', { name: /acciones/i }).click();
    await page.getByRole('menuitem', { name: 'Cambiar rol' }).click();
    const dialog = page.getByRole('alertdialog');
    await expect(dialog.getByText(/deberá activar/)).toBeVisible();
    await page
      .locator('[data-slot=dropdown-menu-content]')
      .waitFor({ state: 'detached' });
    await expectNoAxeViolations(page);
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Nueva cuenta' }).click();
    const form = page.getByRole('dialog', { name: 'Nueva cuenta' });
    await expect(form).toBeVisible();
    await form.getByRole('button', { name: 'Generar' }).click();
    await expect(form.getByLabel('Contraseña temporal')).toHaveValue(/.{16,}/);
    await expectNoAxeViolations(page);
    await page.keyboard.press('Escape');
  });
}
test('vacío, filtros y error con referencia', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  let fail = false;
  await page.route('**/api/admin/users?**', (route) =>
    fail
      ? route.fulfill({
          status: 500,
          headers: { 'x-request-id': 't27-prueba' },
          json: {
            error: { code: 'INTERNAL_ERROR', message: 'Error de prueba' },
          },
        })
      : route.fulfill({ json: list([]) }),
  );
  await page.goto('/admin/usuarios?q=nadie');
  const region = page.getByRole('region', { name: 'Usuarios' });
  await expect(region.getByText('No hay cuentas que coincidan.')).toBeVisible({
    timeout: 30_000,
  });
  await expect(
    region.getByRole('button', { name: 'Quitar filtros' }),
  ).toBeVisible();
  fail = true;
  await page.reload();
  await expect(region.getByText(/t27-prueba/)).toBeVisible({ timeout: 30_000 });
});
test('el editor no tiene permiso', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.goto('/admin/usuarios');
  await expect(page.getByRole('heading', { name: /permiso/i })).toBeVisible({
    timeout: 30_000,
  });
});

test('creación, conflicto, rol y bloqueo', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  let createConflict = true;
  let lastAdmin = false;
  await page.route('**/api/admin/users**', (route) => {
    if (route.request().method() === 'GET')
      return route.fulfill({ json: list([user]) });
    if (route.request().url().endsWith('/users') && createConflict)
      return route.fulfill({
        status: 409,
        json: { error: { code: 'CONFLICT', message: 'Correo repetido' } },
      });
    if (lastAdmin)
      return route.fulfill({
        status: 409,
        headers: { 'x-request-id': 't27-id' },
        json: {
          error: {
            code: 'LAST_ADMIN',
            message: 'Debe quedar al menos una cuenta administradora activa.',
          },
        },
      });
    return route.fulfill({ status: 200, json: user });
  });
  await page.goto('/admin/usuarios');
  const region = page.getByRole('region', { name: 'Usuarios' });
  const row = region
    .locator('tr:visible, ul:visible > li')
    .filter({ hasText: user.email });
  await expect(row).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Nueva cuenta' }).click();
  const dialog = page.getByRole('dialog', { name: 'Nueva cuenta' });
  await dialog.getByLabel('Nombre').fill('Nueva cuenta');
  await dialog.getByLabel('Correo electrónico').fill('nueva@example.test');
  await dialog.getByLabel('Contraseña temporal').fill('EjemploSeguro123456789');
  await dialog.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(
    dialog.getByText('Ya existe una cuenta con este correo.'),
  ).toBeVisible();
  createConflict = false;
  await dialog.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(
    dialog.getByText('Contraseña temporal lista para compartir'),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await row.getByRole('button', { name: /acciones/i }).click();
  await page.getByRole('menuitem', { name: 'Cambiar rol' }).click();
  let confirm = page.getByRole('alertdialog');
  await expect(confirm.getByText(/deberá activar/)).toBeVisible();
  await confirm.getByRole('button', { name: 'Cambiar rol' }).click();
  await expect(page.getByText('Rol actualizado.')).toBeVisible();
  lastAdmin = true;
  await row.getByRole('button', { name: /acciones/i }).click();
  await page.getByRole('menuitem', { name: 'Bloquear' }).click();
  confirm = page.getByRole('alertdialog');
  await confirm.getByLabel(/Cuenta de prueba/).fill('Cuenta de prueba');
  await confirm.getByRole('button', { name: 'Bloquear' }).click();
  await expect(page.getByText(/t27-id/)).toBeVisible();
});

test('crear y bloquear una cuenta real propia de la prueba', async ({
  newContext,
}) => {
  test.setTimeout(90_000);
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  const previous = await context.request.get(
    '/api/admin/users?q=t27-&pageSize=50',
  );
  expect(previous.ok()).toBe(true);
  const previousData = await previous.json();
  for (const account of previousData.items) {
    if (
      account.name === 'Cuenta T27' &&
      account.email.startsWith('t27-') &&
      !account.banned
    )
      await context.request.post(`/api/admin/users/${account.id}/ban`, {
        data: {},
      });
  }
  const email = `t27-${crypto.randomUUID()}@example.test`;
  try {
    await page.goto('/admin/usuarios');
    const region = page.getByRole('region', { name: 'Usuarios' });
    await expect(region).toBeVisible({ timeout: 30_000 });
    await page.getByRole('button', { name: 'Nueva cuenta' }).click();
    const dialog = page.getByRole('dialog', { name: 'Nueva cuenta' });
    await dialog.getByLabel('Nombre').fill('Cuenta T27');
    await dialog.getByLabel('Correo electrónico').fill(email);
    await dialog.getByRole('button', { name: 'Generar' }).click();
    await dialog.getByRole('button', { name: 'Crear cuenta' }).click();
    await expect(
      dialog.getByText('Contraseña temporal lista para compartir'),
    ).toBeVisible({ timeout: 30_000 });
    await page.keyboard.press('Escape');
    await region.getByLabel('Buscar por nombre o correo').fill(email);
    await expect
      .poll(() => new URL(page.url()).searchParams.get('q'), {
        timeout: 30_000,
      })
      .toBe(email);
    const row = region
      .locator('tr:visible, ul:visible > li')
      .filter({ hasText: email });
    await expect(row).toBeVisible({ timeout: 30_000 });
    await row.getByRole('button', { name: /acciones/i }).click();
    await page.getByRole('menuitem', { name: 'Bloquear' }).click();
    const confirm = page.getByRole('alertdialog');
    await confirm.getByLabel(/Cuenta T27/).fill('Cuenta T27');
    await confirm.getByRole('button', { name: 'Bloquear' }).click();
    await expect(row.getByText('Bloqueada')).toBeVisible({ timeout: 10_000 });
  } finally {
    const response = await context.request
      .get(`/api/admin/users?q=${encodeURIComponent(email)}`, { timeout: 5000 })
      .catch(() => null);
    if (response?.ok()) {
      const data = await response.json();
      for (const account of data.items)
        if (account.email === email && !account.banned)
          await context.request.post(`/api/admin/users/${account.id}/ban`, {
            data: {},
          });
    }
  }
});

for (const [code, message, status] of [
  [
    'SELF_ACTION_FORBIDDEN',
    'No puedes realizar esta acción sobre tu propia cuenta.',
    403,
  ],
  ['NOT_FOUND', 'No encontramos esta cuenta.', 404],
  ['FORBIDDEN', 'Solo un administrador puede gestionar cuentas.', 403],
  ['LAST_ADMIN', 'Debe quedar al menos una cuenta administradora activa.', 409],
  ['VALIDATION_ERROR', 'Datos inválidos de prueba.', 400],
] as const) {
  test(`error de mutación ${code}`, async ({ newContext }) => {
    const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
    const page = await context.newPage();
    await page.route('**/api/admin/users**', (route) =>
      route.request().method() === 'GET'
        ? route.fulfill({ json: list([user]) })
        : route.fulfill({
            status,
            headers: { 'x-request-id': 't27-error' },
            json: { error: { code, message } },
          }),
    );
    await page.goto('/admin/usuarios');
    const region = page.getByRole('region', { name: 'Usuarios' });
    const row = region
      .locator('tr:visible, ul:visible > li')
      .filter({ hasText: user.email });
    await expect(row).toBeVisible({ timeout: 30_000 });
    await row.getByRole('button', { name: /acciones/i }).click();
    await page.getByRole('menuitem', { name: 'Cambiar rol' }).click();
    const dialog = page.getByRole('alertdialog');
    await dialog.getByRole('button', { name: 'Cambiar rol' }).click();
    await expect(
      page.getByRole('alert').filter({ hasText: message }),
    ).toBeVisible();
    await expect(page.getByText(/t27-error/)).toBeVisible();
  });
}

test('fila propia sin acciones y desbloqueo y restablecimiento de otra cuenta', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const response = await context.request.get('/api/auth/get-session');
  const session = await response.json();
  const page = await context.newPage();
  let blocked = true;
  await page.route('**/api/admin/users**', (route) => {
    if (route.request().method() === 'GET')
      return route.fulfill({
        json: list([
          {
            ...user,
            id: session.user.id,
            name: 'Cuenta propia',
            email: session.user.email,
          },
          { ...user, banned: blocked },
        ]),
      });
    if (route.request().url().endsWith('/unban')) blocked = false;
    return route.fulfill({ status: 200, json: user });
  });
  await page.goto('/admin/usuarios');
  const region = page.getByRole('region', { name: 'Usuarios' });
  const own = region
    .locator('tr:visible, ul:visible > li')
    .filter({ hasText: 'Cuenta propia' });
  const row = region
    .locator('tr:visible, ul:visible > li')
    .filter({ hasText: user.email });
  await expect(row).toBeVisible({ timeout: 30_000 });
  await own.getByRole('button', { name: /acciones/i }).click();
  await expect(
    page.getByText('No puedes cambiar tu propia cuenta desde aquí.'),
  ).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Cambiar rol' })).toHaveCount(
    0,
  );
  await expect(page.getByRole('menuitem', { name: 'Bloquear' })).toHaveCount(0);
  await expect(
    page.getByRole('menuitem', { name: 'Restablecer contraseña' }),
  ).toHaveCount(0);
  await page.keyboard.press('Escape');
  await row.getByRole('button', { name: /acciones/i }).click();
  await page.getByRole('menuitem', { name: 'Desbloquear' }).click();
  await page
    .getByRole('alertdialog')
    .getByRole('button', { name: 'Desbloquear' })
    .click();
  await expect(page.getByText('Cuenta desbloqueada.')).toBeVisible();
  await row.getByRole('button', { name: /acciones/i }).click();
  await page.getByRole('menuitem', { name: 'Restablecer contraseña' }).click();
  const dialog = page.getByRole('dialog', { name: /Restablecer contraseña/ });
  await dialog.getByRole('button', { name: 'Generar' }).click();
  await dialog.getByRole('button', { name: 'Restablecer contraseña' }).click();
  await expect(
    dialog.getByText('Contraseña temporal lista para compartir'),
  ).toBeVisible();
});

test('objetivos táctiles y vacío sin filtros', async ({ newContext }) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    viewport: { width: 375, height: 900 },
  });
  const page = await context.newPage();
  await page.route('**/api/admin/users?**', (route) =>
    route.fulfill({ json: list([]) }),
  );
  await page.goto('/admin/usuarios');
  const region = page.getByRole('region', { name: 'Usuarios' });
  await expect(
    region.getByText('No hay cuentas.', { exact: true }),
  ).toBeVisible({ timeout: 30_000 });
  for (const target of await page
    .locator('main button:visible, main input:visible')
    .all()) {
    await expect
      .poll(async () => {
        const box = await target.boundingBox();
        return box ? Math.min(box.width, box.height) : 0;
      })
      .toBeGreaterThanOrEqual(44);
  }
  await page.getByRole('button', { name: 'Nueva cuenta' }).click();
  const dialog = page.getByRole('dialog', { name: 'Nueva cuenta' });
  for (const target of await dialog
    .locator('button:visible, input:visible, select:visible')
    .all()) {
    await expect
      .poll(async () => {
        const box = await target.boundingBox();
        return box ? Math.min(box.width, box.height) : 0;
      })
      .toBeGreaterThanOrEqual(44);
  }
});

test('403 del listado muestra referencia y oculta crear', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  await page.route('**/api/admin/users?**', (route) =>
    route.fulfill({
      status: 403,
      headers: { 'x-request-id': 't27-prohibido' },
      json: { error: { code: 'FORBIDDEN', message: 'Prohibido' } },
    }),
  );
  await page.goto('/admin/usuarios');
  await expect(
    page
      .getByRole('alert')
      .getByText('Solo un administrador puede gestionar cuentas.'),
  ).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/t27-prohibido/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Nueva cuenta' })).toHaveCount(
    0,
  );
});

test('petición demorada conserva el diálogo y la contraseña enviada', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  let started!: () => void;
  const received = new Promise<void>((resolve) => {
    started = resolve;
  });
  await page.route('**/api/admin/users**', async (route) => {
    if (route.request().method() === 'GET')
      return route.fulfill({ json: list([user]) });
    started();
    await pending;
    return route.fulfill({ status: 201, json: user });
  });
  await page.goto('/admin/usuarios');
  await expect(page.getByRole('region', { name: 'Usuarios' })).toBeVisible({
    timeout: 30_000,
  });
  await page.getByRole('button', { name: 'Nueva cuenta' }).click();
  const dialog = page.getByRole('dialog', { name: 'Nueva cuenta' });
  await dialog.getByLabel('Nombre').fill('Ejemplo');
  await dialog.getByLabel('Correo electrónico').fill('nuevo@example.test');
  const secret = 'EjemploTemporalSeguro123';
  await dialog.getByLabel('Contraseña temporal').fill(secret);
  await dialog.getByRole('button', { name: 'Crear cuenta' }).click();
  await received;
  await page.keyboard.press('Escape');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel('Contraseña temporal')).toBeDisabled();
  await expect(dialog.getByRole('button', { name: 'Cerrar' })).toHaveCount(0);
  release();
  await expect(dialog.getByText(secret, { exact: true })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Copiar' })).toBeVisible();
  await expect(page.getByText('Cuenta creada.')).toBeVisible();
});
