import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

const item = {
  id: '01900000-0000-7000-8000-000000000001',
  userId: 'user-1',
  userEmail: 'actor@example.test',
  action: 'role_change',
  entityType: 'user',
  entityId: 'user-2',
  summary: 'Cambio de rol',
  metadata: { from: 'editor', to: 'admin' },
  ipAddress: '192.0.2.1',
  createdAt: '2026-12-01T18:00:00.000Z',
};
const result = (items: unknown[]) => ({
  items,
  page: 1,
  pageSize: 20,
  total: items.length,
});

for (const width of [375, 1280]) {
  test(`bitácora real y accesible ${width} @axe`, async ({ newContext }) => {
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      viewport: { width, height: 900 },
    });
    const page = await context.newPage();
    await page.goto('/admin/bitacora');
    const region = page.getByRole('region', { name: 'Bitácora' });
    await expect
      .poll(() => region.locator('tbody:visible tr, ul:visible > li').count(), {
        timeout: 30_000,
      })
      .toBeGreaterThan(0);
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
    await expectNoAxeViolations(page);
  });
}

test('detalle traducido, enlaces y filtros rápidos', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  await page.route('**/api/admin/audit-log**', (route) =>
    route.fulfill({ json: result([item]) }),
  );
  await page.goto('/admin/bitacora');
  const region = page.getByRole('region', { name: 'Bitácora' });
  const row = region
    .locator('tr:visible, ul:visible > li')
    .filter({ hasText: 'Cambio de rol' });
  await expect(row).toBeVisible({ timeout: 30_000 });
  await row.getByRole('button', { name: 'Ver detalle' }).click();
  const dialog = page.getByRole('dialog', { name: 'Detalle del registro' });
  await expect(
    dialog.getByText('Administrador', { exact: true }),
  ).toBeVisible();
  await expect(dialog.getByText('Editor', { exact: true })).toBeVisible();
  await expect(
    dialog.getByRole('link', { name: 'Ver elemento' }),
  ).toHaveAttribute('href', '/admin/usuarios');
  await expectNoAxeViolations(page);
  await page.keyboard.press('Escape');
  await expect(row.getByRole('button', { name: 'Ver detalle' })).toBeFocused();
  await row.getByRole('button', { name: 'Ver detalle' }).click();
  await dialog
    .getByRole('button', { name: 'Filtrar por este elemento' })
    .click();
  await expect(page).toHaveURL(/entityType=user/);
  await expect(page).toHaveURL(/entityId=user-2/);
});

test('vacío, error y 403', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  let mode = 'empty';
  await page.route('**/api/admin/audit-log**', (route) =>
    mode === 'empty'
      ? route.fulfill({ json: result([]) })
      : mode === 'error'
        ? route.fulfill({
            status: 500,
            headers: { 'x-request-id': 't28-test' },
            json: {
              error: { code: 'INTERNAL_ERROR', message: 'Error de prueba' },
            },
          })
        : route.fulfill({
            status: 403,
            json: { error: { code: 'FORBIDDEN', message: 'Prohibido' } },
          }),
  );
  await page.goto('/admin/bitacora');
  await expect(
    page.getByText('No hay registros con estos filtros.'),
  ).toBeVisible({ timeout: 30_000 });
  mode = 'error';
  await page.reload();
  await expect(page.getByText(/t28-test/)).toBeVisible({ timeout: 30_000 });
  mode = 'forbidden';
  await page.reload();
  await expect(
    page.getByText('Solo un administrador puede ver la bitácora.'),
  ).toBeVisible({ timeout: 30_000 });
});

test('rango invertido se valida antes de consultar', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  let calls = 0;
  await page.route('**/api/admin/audit-log**', (route) => {
    calls++;
    return route.fulfill({ json: result([]) });
  });
  await page.goto(
    '/admin/bitacora?from=2026-12-03T06%3A00%3A00.000Z&to=2026-12-02T05%3A59%3A59.999Z',
  );
  if ((page.viewportSize()?.width ?? 1280) < 768)
    await page
      .getByRole('region', { name: 'Bitácora' })
      .getByRole('button', { name: /Filtros/ })
      .click();
  await expect(
    page
      .getByRole('region', { name: 'Bitácora' })
      .getByRole('alert')
      .getByText('La fecha final debe ser igual o posterior a la inicial.'),
  ).toBeVisible({ timeout: 30_000 });
  expect(calls).toBe(0);
});

test('editor no puede ver la bitácora', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.goto('/admin/bitacora');
  await expect(page.getByRole('heading', { name: /permiso/i })).toBeVisible({
    timeout: 30_000,
  });
});

test('traduce metadatos y enlaza cada tipo de elemento', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  const cases = [
    {
      ...item,
      id: '01900000-0000-7000-8000-000000000001',
      action: 'update',
      entityType: 'post',
      entityId: 'nota-1',
      summary: 'Nota de prueba',
      metadata: {
        fields: ['title', 'content'],
        change: 'content_rerendered',
        extra_key: 'valor',
      },
    },
    {
      ...item,
      id: '01900000-0000-7000-8000-000000000002',
      action: 'update',
      entityType: 'album',
      entityId: 'album-1',
      summary: 'Álbum de prueba',
      metadata: { change: 'order' },
    },
    {
      ...item,
      id: '01900000-0000-7000-8000-000000000003',
      entityType: 'media',
      entityId: 'media-1',
      summary: 'Medio de prueba',
    },
    {
      ...item,
      id: '01900000-0000-7000-8000-000000000004',
      entityType: 'session',
      entityId: 'sesion-1',
      summary: 'Sesión de prueba',
    },
  ];
  await page.route('**/api/admin/audit-log**', (route) =>
    route.fulfill({ json: result(cases) }),
  );
  await page.goto('/admin/bitacora');
  const region = page.getByRole('region', { name: 'Bitácora' });
  for (const [summary, href] of [
    ['Nota de prueba', '/admin/notas/nota-1'],
    ['Álbum de prueba', '/admin/galeria/album-1'],
    ['Medio de prueba', '/admin/medios?media=media-1'],
    ['Sesión de prueba', ''],
  ] as const) {
    const row = region
      .locator('tr:visible, ul:visible > li')
      .filter({ hasText: summary });
    await expect(row).toBeVisible({ timeout: 30_000 });
    await row.getByRole('button', { name: 'Ver detalle' }).click();
    const dialog = page.getByRole('dialog', { name: 'Detalle del registro' });
    if (href)
      await expect(
        dialog.getByRole('link', { name: 'Ver elemento' }),
      ).toHaveAttribute('href', href);
    else
      await expect(
        dialog.getByRole('link', { name: 'Ver elemento' }),
      ).toHaveCount(0);
    if (summary === 'Nota de prueba') {
      await expect(dialog.getByText('Título', { exact: true })).toBeVisible();
      await expect(dialog.getByText(/Se actualizó el HTML/)).toBeVisible();
      await expect(dialog.getByText('valor', { exact: true })).toBeVisible();
    }
    if (summary === 'Álbum de prueba')
      await expect(dialog.getByText('Se reordenaron las redes')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(
      row.getByRole('button', { name: 'Ver detalle' }),
    ).toBeFocused();
  }
  const post = region
    .locator('tr:visible, ul:visible > li')
    .filter({ hasText: 'Nota de prueba' });
  await post.getByRole('button', { name: 'Ver detalle' }).click();
  await page
    .getByRole('dialog', { name: 'Detalle del registro' })
    .getByRole('button', { name: 'Filtrar por este usuario' })
    .click();
  await expect(page).toHaveURL(/userId=user-1/);
});

test('error 400 señala fecha e incluye identificador', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  await page.route('**/api/admin/audit-log**', (route) =>
    route.fulfill({
      status: 400,
      headers: { 'x-request-id': 't28-400' },
      json: {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Fecha inválida',
          details: [{ path: ['to'], message: 'Fecha inválida' }],
        },
      },
    }),
  );
  await page.goto('/admin/bitacora');
  const region = page.getByRole('region', { name: 'Bitácora' });
  await expect(region.getByText(/t28-400/)).toBeVisible({ timeout: 30_000 });
  if ((page.viewportSize()?.width ?? 1280) < 768)
    await region.getByRole('button', { name: /Filtros/ }).click();
  const field = page.getByLabel('Hasta').filter({ visible: true });
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await expect(field).toHaveAccessibleDescription('Fecha inválida');
});

test('fechas locales se convierten a los límites UTC y los objetivos son amplios', async ({
  newContext,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    viewport: { width: 375, height: 900 },
  });
  const page = await context.newPage();
  await page.route('**/api/admin/audit-log**', (route) =>
    route.fulfill({ json: result([item]) }),
  );
  await page.goto('/admin/bitacora');
  const region = page.getByRole('region', { name: 'Bitácora' });
  await expect(region.getByRole('button', { name: /Filtros/ })).toBeVisible({
    timeout: 30_000,
  });
  await region.getByRole('button', { name: /Filtros/ }).click();
  const sheet = page.getByRole('dialog');
  await sheet.getByLabel('Desde').fill('2026-12-01');
  await expect(page).toHaveURL(/from=2026-12-01T06%3A00%3A00.000Z/);
  await sheet.getByLabel('Hasta').fill('2026-12-01');
  await expect(page).toHaveURL(/to=2026-12-02T05%3A59%3A59.999Z/);
  for (const target of await sheet.locator('button, input').all()) {
    if (!(await target.isVisible())) continue;
    const size = await target.boundingBox();
    expect(size?.width).toBeGreaterThanOrEqual(44 - 0.01);
    expect(size?.height).toBeGreaterThanOrEqual(44 - 0.01);
  }
  await expectNoAxeViolations(page);
});

test('buscar usuario consulta nombre o correo y fija el filtro', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  await page.route('**/api/admin/users**', (route) => {
    const q = new URL(route.request().url()).searchParams.get('q');
    return route.fulfill({
      json: result(
        q === 'Ana'
          ? [
              {
                id: 'ana-1',
                name: 'Ana',
                email: 'ana@example.test',
                role: 'editor',
                banned: false,
                twoFactorEnabled: false,
                mustChangePassword: false,
                createdAt: item.createdAt,
                updatedAt: item.createdAt,
              },
            ]
          : [],
      ),
    });
  });
  await page.route('**/api/admin/audit-log**', (route) =>
    route.fulfill({ json: result([]) }),
  );
  await page.goto('/admin/bitacora');
  const region = page.getByRole('region', { name: 'Bitácora' });
  await expect(region).toBeVisible({ timeout: 30_000 });
  let filters = region;
  if ((page.viewportSize()?.width ?? 1280) < 768) {
    await region.getByRole('button', { name: /Filtros/ }).click();
    filters = page.getByRole('dialog');
  }
  await filters.getByLabel('Buscar usuario por nombre o correo').fill('Ana');
  await expect
    .poll(
      async () => {
        await filters.getByRole('combobox', { name: 'Usuario' }).click();
        const option = page
          .getByRole('listbox')
          .getByRole('option', { name: /Ana/ });
        const visible = await option.isVisible();
        if (!visible) await page.keyboard.press('Escape');
        return visible;
      },
      { timeout: 30_000 },
    )
    .toBe(true);
  await page.getByRole('listbox').getByRole('option', { name: /Ana/ }).click();
  await expect(page).toHaveURL(/userId=ana-1/);
});

test('error de validación tras resultados limpia filas y rango', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  await page.route('**/api/admin/audit-log**', (route) => {
    const query = new URL(route.request().url()).searchParams;
    return query.has('to')
      ? route.fulfill({
          status: 400,
          json: {
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Fecha inválida',
              details: [{ path: ['to'], message: 'Fecha inválida' }],
            },
          },
        })
      : route.fulfill({ json: result([item]) });
  });
  await page.goto('/admin/bitacora');
  const region = page.getByRole('region', { name: 'Bitácora' });
  await expect(
    region
      .locator('tr:visible, ul:visible > li')
      .filter({ hasText: 'Cambio de rol' }),
  ).toBeVisible({ timeout: 30000 });
  if ((page.viewportSize()?.width ?? 1280) < 768)
    await region.getByRole('button', { name: /Filtros/ }).click();
  const filters =
    (page.viewportSize()?.width ?? 1280) < 768
      ? page.getByRole('dialog')
      : region;
  await filters.getByLabel('Hasta').fill('2026-12-01');
  if ((page.viewportSize()?.width ?? 1280) < 768)
    await filters.getByRole('button', { name: 'Listo' }).click();
  await expect(region.getByRole('alert')).toContainText('Fecha inválida', {
    timeout: 30000,
  });
  await expect(
    region
      .locator('tr:visible, ul:visible > li')
      .filter({ hasText: 'Cambio de rol' }),
  ).toHaveCount(0);
  await expect(region.getByText(/Mostrando/)).toHaveCount(0);
});
