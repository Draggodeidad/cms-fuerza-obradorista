import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

async function tab(
  page: import('@playwright/test').Page,
  name: string,
  mobile: boolean,
) {
  const main = page.getByRole('main');
  if (mobile) {
    await main.getByRole('combobox', { name: 'Sección' }).click();
    await page.getByRole('option', { name, exact: false }).click();
    await expect(page.locator('[data-slot=select-content]')).toHaveCount(0);
  } else await main.getByRole('tab', { name }).click();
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
  await expect(
    main.getByText('Correo incorrecto.').locator('svg[aria-hidden="true"]'),
  ).toBeVisible();
  if (isMobile)
    await expect(main.getByRole('combobox', { name: 'Sección' })).toContainText(
      'Contacto',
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

test('recupera respaldo local de ambos textos', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const session = await context.request.get('/api/auth/get-session');
  const data = (await session.json()) as { user: { id: string } };
  const page = await context.newPage();
  await page.goto('/admin/sitio');
  await expect(
    page.getByRole('main').getByLabel('Nombre del sitio'),
  ).toBeVisible({ timeout: 30_000 });
  await page.evaluate((userId) => {
    const document = (text: string) =>
      JSON.stringify({
        type: 'doc',
        content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
      });
    localStorage.setItem(
      `fo:draft:${encodeURIComponent(userId)}:site-settings-texts`,
      JSON.stringify({
        value: {
          about: document('Respaldo de equipo'),
          privacy: document('Respaldo jurídico'),
          savedAt: Date.now() + 1000,
        },
        expiresAt: Date.now() + 60000,
      }),
    );
  }, data.user.id);
  await page.reload();
  const main = page.getByRole('main');
  await expect(
    main.getByText('Hay un respaldo local más reciente de los textos.'),
  ).toBeVisible({ timeout: 30_000 });
  await main.getByRole('button', { name: 'Recuperar', exact: true }).click();
  await tab(page, 'Quiénes somos', isMobile);
  await expect(main.getByLabel('Texto de quiénes somos')).toContainText(
    'Respaldo de equipo',
  );
  await tab(page, 'Aviso de privacidad', isMobile);
  await expect(
    main.getByLabel('Aviso de privacidad', { exact: true }),
  ).toContainText('Respaldo jurídico');
});

test('datos ausentes muestran el identificador de solicitud', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  await page.route('**/api/admin/settings', (route) =>
    route.fulfill({
      status: 404,
      headers: { 'x-request-id': 't26-ausente' },
      json: { error: { code: 'NOT_FOUND', message: 'Ausente' } },
    }),
  );
  await page.goto('/admin/sitio');
  const main = page.getByRole('main');
  await expect(
    main.getByText('No encontramos los datos del sitio.'),
  ).toBeVisible({ timeout: 30_000 });
  await expect(main.getByText(/t26-ausente/)).toBeVisible();
});

test('los editores se cargan al abrir sus pestañas y el móvil conserva objetivos táctiles', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  const requests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/admin/editor/')) requests.push(request.url());
  });
  await page.goto('/admin/sitio');
  const main = page.getByRole('main');
  await expect(main.getByLabel('Nombre del sitio')).toBeVisible({
    timeout: 30_000,
  });
  expect(requests).toHaveLength(0);
  await tab(page, 'Quiénes somos', isMobile);
  await expect(main.getByLabel('Texto de quiénes somos')).toBeVisible({
    timeout: 30_000,
  });
  expect(requests.length).toBeGreaterThan(0);
  if (isMobile) {
    const sizes = await main
      .locator('button:not(:disabled), input, select, textarea')
      .evaluateAll((nodes) =>
        nodes
          .filter((node) => node.getClientRects().length > 0)
          .map((node) => {
            const box = node.getBoundingClientRect();
            return { width: box.width, height: box.height };
          }),
      );
    expect(sizes.every((box) => box.width >= 44 && box.height >= 44)).toBe(
      true,
    );
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
  }
});

test('imagen inexistente marca el selector correspondiente', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const settings = await context.request.get('/api/admin/settings');
  const original = (await settings.json()) as { hero: { mediaId: string } };
  const page = await context.newPage();
  await page.route('**/api/admin/settings', async (route) => {
    if (route.request().method() !== 'PUT') return route.continue();
    await route.fulfill({
      status: 400,
      json: {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Imagen inexistente.',
          details: { mediaIds: [original.hero.mediaId] },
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
  const image = main.locator('[id="settings-hero.mediaId"]');
  await expect(image.getByRole('button', { name: 'Cambiar' })).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await expect(
    image.getByText(
      'Algunas imágenes ya no están disponibles. Selecciónalas de nuevo.',
    ),
  ).toBeVisible();
});

test('advierte antes de abandonar cambios internos', async ({ newContext }) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  await page.goto('/admin/sitio');
  const main = page.getByRole('main');
  await expect(main.getByLabel('Nombre del sitio')).toBeVisible({
    timeout: 30_000,
  });
  await main.getByLabel('Nombre del sitio').fill('Cambio pendiente');
  await page
    .getByRole('navigation', { name: 'Navegación del panel' })
    .getByRole('link', { name: 'Inicio', exact: true })
    .click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog.getByText('¿Salir sin guardar?')).toBeVisible();
  await page.setViewportSize({ width: 375, height: 812 });
  await expect.poll(async () => (await dialog.boundingBox())?.width).toBe(375);
  await dialog.getByRole('button', { name: 'Cancelar' }).click();
  await expect(main.getByLabel('Nombre del sitio')).toHaveValue(
    'Cambio pendiente',
  );
});

test('valida enlaces y correo antes de enviar', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  let writes = 0;
  await page.route('**/api/admin/settings', async (route) => {
    if (route.request().method() === 'PUT') writes++;
    await route.continue();
  });
  await page.goto('/admin/sitio');
  const main = page.getByRole('main');
  await expect(main.getByLabel('Dirección del botón')).toBeVisible({
    timeout: 30_000,
  });
  await main.getByLabel('Dirección del botón').fill('//ejemplo');
  await tab(page, 'Contacto', isMobile);
  await main.getByLabel('Correo electrónico').fill('correo incorrecto');
  await main.getByLabel('Enlace al mapa').fill('http://ejemplo.test');
  await main.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(
    main.getByText(
      'Usa una URL https:// o una ruta que empiece por /, sin //.',
    ),
  ).toBeVisible();
  await expect(main.getByLabel('Dirección del botón')).toBeFocused();
  expect(writes).toBe(0);
  await tab(page, 'Contacto', isMobile);
  await expect(
    main.getByText('Escribe un correo electrónico válido.'),
  ).toBeVisible();
  await expect(main.getByText('Usa una URL https:// válida.')).toBeVisible();
});

test('durante el PUT el formulario permanece bloqueado', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/admin/settings', async (route) => {
    if (route.request().method() !== 'PUT') return route.continue();
    await gate;
    const response = await context.request.get('/api/admin/settings');
    await route.fulfill({ json: await response.json() });
  });
  await page.goto('/admin/sitio');
  const main = page.getByRole('main');
  await expect(main.getByLabel('Nombre del sitio')).toBeVisible({
    timeout: 30_000,
  });
  await main.getByLabel('Nombre del sitio').fill('Antes de guardar');
  await main.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(main.locator('form[aria-busy="true"]')).toHaveAttribute(
    'inert',
    '',
  );
  await expect(main.getByText('Guardando cambios…')).toBeVisible();
  release();
  await expect(page.getByText('Datos del sitio actualizados.')).toBeVisible();
});

for (const status of [200, 409] as const) {
  test(`respuesta tardía ${status} conserva edición de otra categoría`, async ({
    newContext,
    isMobile,
  }) => {
    const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
    const page = await context.newPage();
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const original = await context.request.get('/api/admin/categories');
    const rows = (await original.json()) as {
      id: string;
      slug: string;
      name: string;
      updatedAt: string;
    }[];
    const first = rows.find((row) => row.slug === 'noticias')!;
    await page.route('**/api/admin/categories/*', async (route) => {
      await gate;
      if (status === 200)
        await route.fulfill({ json: { ...first, name: 'Nombre anterior' } });
      else
        await route.fulfill({
          status: 409,
          json: { error: { code: 'EDIT_CONFLICT', message: 'Conflicto.' } },
        });
    });
    await page.goto('/admin/sitio');
    const main = page.getByRole('main');
    await expect(main.getByLabel('Nombre del sitio')).toBeVisible({
      timeout: 30_000,
    });
    await tab(page, 'Categorías', isMobile);
    const region = main.getByRole('region', { name: 'Categorías' });
    const firstRow = region
      .getByRole('listitem')
      .filter({ hasText: 'noticias' });
    const secondRow = region
      .getByRole('listitem')
      .filter({ hasText: 'comunicados' });
    await firstRow.getByRole('button', { name: 'Editar' }).click();
    await firstRow.getByLabel('Nombre').fill('Nombre anterior');
    await firstRow.getByRole('button', { name: 'Guardar' }).click();
    await firstRow.getByLabel('Nombre').press('Escape');
    await secondRow.getByRole('button', { name: 'Editar' }).click();
    await secondRow.getByLabel('Nombre').fill('Segunda edición');
    release();
    await expect(
      page.getByText(
        status === 200
          ? 'Categoría renombrada.'
          : 'Otra persona cambió esta categoría. Se actualizó la fila.',
      ),
    ).toBeVisible();
    await expect(secondRow.getByLabel('Nombre')).toHaveValue('Segunda edición');
  });
}

test('identificador e icono en errores del servidor', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  await page.route('**/api/admin/settings', async (route) => {
    if (route.request().method() !== 'PUT') return route.continue();
    await route.fulfill({
      status: 500,
      headers: { 'x-request-id': 't26-guardado' },
      json: { error: { code: 'INTERNAL_ERROR', message: 'Error al guardar.' } },
    });
  });
  await page.route('**/api/admin/categories/*', (route) =>
    route.fulfill({
      status: 500,
      headers: { 'x-request-id': 't26-fila' },
      json: {
        error: { code: 'INTERNAL_ERROR', message: 'Error de categoría.' },
      },
    }),
  );
  await page.goto('/admin/sitio');
  const main = page.getByRole('main');
  await expect(main.getByLabel('Nombre del sitio')).toBeVisible({
    timeout: 30_000,
  });
  await main.getByLabel('Nombre del sitio').fill('Nuevo');
  await main.getByRole('button', { name: 'Guardar cambios' }).click();
  const alert = main.getByRole('alert');
  await expect(alert).toContainText('t26-guardado');
  await expect(alert.locator('svg[aria-hidden="true"]')).toBeVisible();
  await tab(page, 'Categorías', isMobile);
  const row = main.getByRole('listitem').filter({ hasText: 'noticias' });
  await row.getByRole('button', { name: 'Editar' }).click();
  await row.getByLabel('Nombre').fill('Nuevo');
  await row.getByRole('button', { name: 'Guardar' }).click();
  await expect(row.getByRole('alert')).toContainText('t26-fila');
  await expect(
    row.getByRole('alert').locator('svg[aria-hidden="true"]'),
  ).toBeVisible();
});
