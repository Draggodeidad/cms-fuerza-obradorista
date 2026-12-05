import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

const item = (id: string, label: string) => ({
  id,
  platform: 'facebook',
  url: `https://example.test/${label}`,
  label,
  handle: '@ejemplo',
  visible: true,
  sortOrder: 0,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});
const a = item('019b1270-0000-7000-8000-000000000001', 'Primera');
const b = item('019b1270-0000-7000-8000-000000000002', 'Segunda');
const list = (items: unknown[], total = items.length) => ({
  items,
  total,
  page: 1,
  pageSize: 50,
});

for (const width of [375, 1280]) {
  test(`lista, diálogos y accesibilidad ${width} @axe`, async ({
    newContext,
  }) => {
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      viewport: { width, height: 900 },
    });
    const page = await context.newPage();
    await page.route('**/api/admin/social-links?**', (route) =>
      route.fulfill({ json: list([a, b]) }),
    );
    await page.goto('/admin/redes');
    const region = page.getByRole('region', { name: 'Redes sociales' });
    const row = region.getByRole('listitem').filter({ hasText: 'Primera' });
    await expect(row).toBeVisible({ timeout: 30_000 });
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
    for (const button of await row.getByRole('button').all()) {
      const box = await button.boundingBox();
      expect(box && box.width >= 44 && box.height >= 44).toBeTruthy();
    }
    await expectNoAxeViolations(page);
    await page.getByRole('button', { name: 'Agregar red' }).click();
    const form = page.getByRole('dialog', { name: 'Agregar red' });
    await expect(form).toBeVisible();
    if (width === 375) {
      await expect
        .poll(async () => {
          const box = await form.boundingBox();
          const viewport = page.viewportSize();
          return (
            box &&
            viewport &&
            Math.abs(box.width - viewport.width) < 1 &&
            Math.abs(box.height - viewport.height) < 1
          );
        })
        .toBe(true);
    }
    await form.getByRole('button', { name: 'Guardar' }).click();
    await expect(form.getByText(/Escribe una URL válida/)).toBeVisible();
    await expect(
      form.locator('#url-error svg[aria-hidden=true]'),
    ).toBeVisible();
    await expectNoAxeViolations(page);
    await page.keyboard.press('Escape');
    await row.getByRole('button', { name: 'Acciones de Primera' }).click();
    await page.getByRole('menuitem', { name: 'Eliminar' }).click();
    const confirmation = page.getByRole('alertdialog');
    await expect(confirmation).toBeVisible();
    if (width === 375) {
      await expect
        .poll(async () => {
          const box = await confirmation.boundingBox();
          const viewport = page.viewportSize();
          return (
            box &&
            viewport &&
            Math.abs(box.width - viewport.width) < 1 &&
            Math.abs(box.height - viewport.height) < 1
          );
        })
        .toBe(true);
    }
    await page
      .locator('[data-slot=dropdown-menu-content]')
      .waitFor({ state: 'detached' });
    await expectNoAxeViolations(page);
    await context.close();
  });
}

test('vacío, error, límite y permiso de editor', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  let state: 'empty' | 'error' | 'many' = 'empty';
  await page.route('**/api/admin/social-links?**', (route) =>
    state === 'error'
      ? route.fulfill({
          status: 500,
          headers: { 'x-request-id': 't25-prueba' },
          json: {
            error: { code: 'INTERNAL_ERROR', message: 'Error de prueba' },
          },
        })
      : route.fulfill({ json: state === 'many' ? list([a, b], 51) : list([]) }),
  );
  await page.goto('/admin/redes');
  const region = page.getByRole('region', { name: 'Redes sociales' });
  await expect(
    region.getByText('Aún no hay redes. Agrega la primera.'),
  ).toBeVisible({ timeout: 30_000 });
  state = 'error';
  await page.reload();
  await expect(region.getByText(/t25-prueba/)).toBeVisible({ timeout: 30_000 });
  state = 'many';
  await page.reload();
  await expect(region.getByText(/más de 50 redes/)).toBeVisible({
    timeout: 30_000,
  });
  await expect(
    region.getByRole('button', { name: 'Mover después: Primera' }),
  ).toBeDisabled();
  await context.close();
  const editor = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const editorPage = await editor.newPage();
  await editorPage.goto('/admin/redes');
  await expect(
    editorPage.getByRole('heading', { name: /permiso/i }),
  ).toBeVisible({ timeout: 30_000 });
  await editor.close();
});

test('crea, edita, oculta y elimina una red real', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  const unique = `t25-${Date.now()}`;
  await page.goto('/admin/redes');
  const region = page.getByRole('region', { name: 'Redes sociales' });
  await expect(region).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Agregar red' }).click();
  const form = page.getByRole('dialog', { name: 'Agregar red' });
  await form.getByLabel('URL').fill(`https://example.test/${unique}`);
  await form.getByLabel('Etiqueta').fill(unique);
  await form.getByRole('button', { name: 'Guardar' }).click();
  const row = region.getByRole('listitem').filter({ hasText: unique });
  await expect(row).toBeVisible({ timeout: 30_000 });
  await row.getByRole('switch', { name: `Visible: ${unique}` }).click();
  await expect(row.getByRole('switch')).not.toBeChecked();
  await row.getByRole('button', { name: `Acciones de ${unique}` }).click();
  await page.getByRole('menuitem', { name: 'Editar' }).click();
  const edit = page.getByRole('dialog', { name: 'Editar red' });
  await edit.getByLabel('Usuario').fill('@prueba');
  await edit.getByRole('button', { name: 'Guardar' }).click();
  await expect(row.getByText('@prueba')).toBeVisible();
  await row.getByRole('button', { name: `Acciones de ${unique}` }).click();
  await page.getByRole('menuitem', { name: 'Eliminar' }).click();
  const dialog = page.getByRole('alertdialog');
  await dialog.getByLabel(new RegExp(unique)).fill(unique);
  await dialog.getByRole('button', { name: 'Eliminar' }).click();
  await expect(row).toHaveCount(0);
  await context.close();
});

test('orden completo y recuperación de errores', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  let orderCalls = 0;
  let loaded = 0;
  await page.route('**/api/admin/social-links**', async (route) => {
    const request = route.request();
    if (request.method() === 'GET') {
      loaded++;
      return route.fulfill({ json: list([a, b]) });
    }
    if (request.method() === 'PUT') {
      orderCalls++;
      expect(request.postDataJSON().ids).toEqual([b.id, a.id]);
      if (orderCalls === 1)
        return route.fulfill({
          status: 400,
          headers: { 'x-request-id': 'orden-error' },
          json: {
            error: { code: 'VALIDATION_ERROR', message: 'orden inválido' },
          },
        });
      return route.fulfill({ json: { ids: [b.id, a.id] } });
    }
    return route.continue();
  });
  await page.goto('/admin/redes');
  const region = page.getByRole('region', { name: 'Redes sociales' });
  const row = region.getByRole('listitem').filter({ hasText: 'Segunda' });
  await expect(row).toBeVisible({ timeout: 30_000 });
  await row.getByRole('button', { name: 'Mover antes: Segunda' }).click();
  await expect(
    region.getByText(/Incluye todas las redes sociales/),
  ).toBeVisible();
  await expect.poll(() => loaded).toBeGreaterThan(1);
  await row.getByRole('button', { name: 'Mover antes: Segunda' }).click();
  await expect(page.getByText('Orden guardado.')).toBeVisible();
  await context.close();
});

test('errores de formulario, ausencia y permiso incluyen referencia', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  let response: 'fields' | 'missing' | 'forbidden' = 'fields';
  await page.route('**/api/admin/social-links**', (route) => {
    if (route.request().method() === 'GET')
      return route.fulfill({ json: list([a]) });
    const error =
      response === 'fields'
        ? {
            code: 'VALIDATION_ERROR',
            message: 'Datos inválidos',
            details: { fields: { url: 'URL de prueba inválida.' } },
          }
        : response === 'missing'
          ? { code: 'NOT_FOUND', message: 'Ausente' }
          : { code: 'FORBIDDEN', message: 'Prohibido' };
    return route.fulfill({
      status: response === 'fields' ? 400 : response === 'missing' ? 404 : 403,
      headers: { 'x-request-id': 't25-error' },
      json: { error },
    });
  });
  await page.goto('/admin/redes');
  const region = page.getByRole('region', { name: 'Redes sociales' });
  await expect(region.getByText('Primera', { exact: true })).toBeVisible({
    timeout: 30_000,
  });
  await page.getByRole('button', { name: 'Agregar red' }).click();
  const form = page.getByRole('dialog', { name: 'Agregar red' });
  await form.getByLabel('URL').fill('https://example.test/valida');
  await form.getByRole('button', { name: 'Guardar' }).click();
  await expect(form.getByText('URL de prueba inválida.')).toBeVisible();
  await expect(form.getByLabel('URL')).toBeFocused();
  await expect(form.getByText(/t25-error/)).toBeVisible();
  await page.keyboard.press('Escape');
  response = 'missing';
  const row = region.getByRole('listitem').filter({ hasText: 'Primera' });
  await row.getByRole('switch').click();
  await expect(
    region.getByText(/No encontramos esta red social/),
  ).toBeVisible();
  response = 'forbidden';
  await row.getByRole('switch').click();
  await expect(
    page.getByText(/Solo un administrador puede gestionar/),
  ).toBeVisible();
  await context.close();
});

test('normaliza opcionales y evita PATCH sin cambios', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  let posts = 0,
    patches = 0;
  await page.route('**/api/admin/social-links**', (route) => {
    const request = route.request();
    if (request.method() === 'GET') return route.fulfill({ json: list([a]) });
    if (request.method() === 'POST') {
      posts++;
      expect(request.postDataJSON()).toMatchObject({
        label: null,
        handle: null,
        visible: true,
      });
      return route.fulfill({ status: 201, json: a });
    }
    patches++;
    return route.fulfill({ json: a });
  });
  await page.goto('/admin/redes');
  const region = page.getByRole('region', { name: 'Redes sociales' });
  const row = region.getByRole('listitem').filter({ hasText: 'Primera' });
  await expect(row).toBeVisible({ timeout: 30_000 });
  await row.getByRole('button', { name: 'Acciones de Primera' }).click();
  await page.getByRole('menuitem', { name: 'Editar' }).click();
  const edit = page.getByRole('dialog', { name: 'Editar red' });
  await edit.getByRole('button', { name: 'Guardar' }).click();
  await expect(edit.getByText('Indica al menos un cambio.')).toBeVisible();
  expect(patches).toBe(0);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Agregar red' }).click();
  const create = page.getByRole('dialog', { name: 'Agregar red' });
  await create.getByLabel('URL').fill('https://example.test/nueva');
  await create.getByLabel('Etiqueta').fill('   ');
  await create.getByLabel('Usuario').fill('   ');
  await create.getByRole('button', { name: 'Guardar' }).click();
  await expect.poll(() => posts).toBe(1);
  await context.close();
});

test('dos interruptores guardan independientemente con una respuesta lenta', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  let release!: () => void;
  const slow = new Promise<void>((resolve) => {
    release = resolve;
  });
  let firstStarted = false,
    secondStarted = false;
  await page.route('**/api/admin/social-links**', async (route) => {
    const req = route.request();
    if (req.method() === 'GET') return route.fulfill({ json: list([a, b]) });
    if (req.method() === 'PATCH') {
      if (req.url().endsWith(a.id)) {
        firstStarted = true;
        await slow;
        return route.fulfill({ json: { ...a, visible: false } });
      }
      secondStarted = true;
      return route.fulfill({ json: { ...b, visible: false } });
    }
    return route.continue();
  });
  await page.goto('/admin/redes');
  const region = page.getByRole('region', { name: 'Redes sociales' });
  const one = region.getByRole('listitem').filter({ hasText: 'Primera' });
  const two = region.getByRole('listitem').filter({ hasText: 'Segunda' });
  await expect(one).toBeVisible({ timeout: 30_000 });
  await one.getByRole('switch').click();
  await expect.poll(() => firstStarted).toBe(true);
  await two.getByRole('switch').click();
  await expect.poll(() => secondStarted).toBe(true);
  await expect(two.getByRole('switch')).not.toBeChecked();
  release();
  await expect(one.getByRole('switch')).not.toBeChecked();
  await context.close();
});

test('una carga anterior no pisa visibilidad confirmada', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  let releaseGet!: () => void, releasePatch!: () => void;
  const waitGet = new Promise<void>((resolve) => {
    releaseGet = resolve;
  });
  const waitPatch = new Promise<void>((resolve) => {
    releasePatch = resolve;
  });
  let gets = 0,
    patchStarted = false;
  await page.route('**/api/admin/social-links**', async (route) => {
    const req = route.request();
    if (req.method() === 'GET') {
      gets++;
      if (gets > 1) await waitGet;
      return route.fulfill({ json: list([a]) });
    }
    if (req.method() === 'PATCH') {
      patchStarted = true;
      await waitPatch;
      return route.fulfill({ json: { ...a, visible: false } });
    }
    if (req.method() === 'POST') return route.fulfill({ status: 201, json: a });
    return route.continue();
  });
  await page.goto('/admin/redes');
  const region = page.getByRole('region', { name: 'Redes sociales' });
  const row = region.getByRole('listitem').filter({ hasText: 'Primera' });
  await expect(row).toBeVisible({ timeout: 30_000 });
  await row.getByRole('switch').click();
  await expect.poll(() => patchStarted).toBe(true);
  await page.getByRole('button', { name: 'Agregar red' }).click();
  const form = page.getByRole('dialog', { name: 'Agregar red' });
  await form.getByLabel('URL').fill('https://example.test/otra');
  await form.getByRole('button', { name: 'Guardar' }).click();
  await expect.poll(() => gets).toBe(2);
  releasePatch();
  await expect(row.getByRole('switch')).not.toBeChecked();
  releaseGet();
  await expect(row.getByRole('switch')).not.toBeChecked();
  await context.close();
});
