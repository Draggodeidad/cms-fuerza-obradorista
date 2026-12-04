import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

for (const role of ['editor', 'admin'] as const) {
  test(`${role}: lista, filtros y menú @axe`, async ({
    newContext,
    isMobile,
  }) => {
    const context = await newContext({
      storageState: `e2e/.auth/${role}.json`,
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    const title = `T22 lista ${crypto.randomUUID()}`;
    const created = await context.request.post('/api/admin/albums', {
      data: { title },
    });
    const { id } = (await created.json()) as { id: string };
    const cleanup = await newContext({ storageState: 'e2e/.auth/admin.json' });
    await page.goto(`/admin/galeria?q=${encodeURIComponent(title)}`);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { name: 'Álbumes' })).toBeVisible({
      timeout: 30_000,
    });
    await expect(main.getByText(/Mostrando/)).toBeVisible({ timeout: 30_000 });
    const name = title;
    expect(name).toBeTruthy();
    await main
      .getByRole('region', { name: 'Listado de álbumes' })
      .getByRole('button', { name: `Acciones para ${name}`, exact: true })
      .click();
    const menu = page.getByRole('menu');
    await expect(menu.getByRole('menuitem', { name: 'Editar' })).toBeVisible();
    if (role === 'admin')
      await expect(
        menu.getByRole('menuitem', { name: 'Eliminar definitivamente' }),
      ).toBeVisible();
    else
      await expect(
        menu.getByRole('menuitem', { name: 'Eliminar definitivamente' }),
      ).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expectNoAxeViolations(page);
    if (isMobile) {
      const dimensions = await main
        .locator('button:not(:disabled), input, a')
        .evaluateAll((elements) =>
          elements
            .filter((el) => el.getClientRects().length > 0)
            .map((el) => {
              const r = el.getBoundingClientRect();
              return [r.width, r.height];
            }),
        );
      expect(
        dimensions.every(
          ([width, height]) => (width ?? 0) >= 44 && (height ?? 0) >= 44,
        ),
      ).toBe(true);
    }
    await main
      .getByLabel('Buscar álbumes')
      .fill('texto imposible para encontrar');
    await expect(
      main.getByText('No hay álbumes que coincidan. Prueba con otros filtros.'),
    ).toBeVisible({ timeout: 30_000 });
    await expect(page).toHaveURL(/q=/);
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
    if (isMobile)
      await expect(main.getByRole('button', { name: /Filtros/ })).toBeVisible();
    await cleanup.request.delete(`/api/admin/albums/${id}`, { data: {} });
  });
}

test('muestra error y request id', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.route('**/api/admin/albums?*', (route) =>
    route.fulfill({
      status: 500,
      headers: { 'x-request-id': 't22-error' },
      json: { error: { code: 'INTERNAL_ERROR', message: 'Error de prueba' } },
    }),
  );
  await page.goto('/admin/galeria');
  await expect(page.getByRole('main').getByRole('alert')).toContainText(
    't22-error',
    { timeout: 30_000 },
  );
});

test('archiva y restaura un álbum real', async ({ newContext }, testInfo) => {
  const context = await newContext({
    storageState: 'e2e/.auth/editor.json',
    viewport: testInfo.project.name.includes('mobile')
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const title = `T22 prueba ${testInfo.project.name} ${crypto.randomUUID()}`;
  const created = await context.request.post('/api/admin/albums', {
    data: { title },
  });
  expect(created.status()).toBe(201);
  const { id } = (await created.json()) as { id: string };
  try {
    const page = await context.newPage();
    await page.goto(`/admin/galeria?q=${encodeURIComponent(title)}`);
    const main = page.getByRole('main');
    const button = main
      .getByRole('region', { name: 'Listado de álbumes' })
      .getByRole('button', {
        name: `Acciones para ${title}`,
        exact: true,
      });
    await expect(button).toBeVisible({ timeout: 30_000 });
    await button.click();
    await page
      .getByRole('menu')
      .getByRole('menuitem', { name: 'Archivar' })
      .click();
    const dialog = page.getByRole('alertdialog');
    await expectNoAxeViolations(page);
    await dialog.getByLabel(/Nombre exacto/).fill(title);
    await dialog.getByRole('button', { name: 'Archivar' }).click();
    await expect(page.getByText('Álbum archivado.')).toBeVisible({
      timeout: 30_000,
    });
    await expect(
      main.getByText('Archivado', { exact: true }).filter({ visible: true }),
    ).toBeVisible({
      timeout: 30_000,
    });
    await button.click();
    await page
      .getByRole('menu')
      .getByRole('menuitem', { name: 'Restaurar a borrador' })
      .click();
    await expect(page.getByText('Álbum restaurado como borrador.')).toBeVisible(
      {
        timeout: 30_000,
      },
    );
    await expect(
      main.getByText('Borrador', { exact: true }).filter({ visible: true }),
    ).toBeVisible({
      timeout: 30_000,
    });
  } finally {
    expect(
      (
        await admin.request.delete(`/api/admin/albums/${id}`, { data: {} })
      ).status(),
    ).toBe(204);
  }
});

test('publicación incompleta entrega requisitos al editor', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const title = `T22 requisitos ${crypto.randomUUID()}`;
  const created = await context.request.post('/api/admin/albums', {
    data: { title },
  });
  const { id } = (await created.json()) as { id: string };
  try {
    const page = await context.newPage();
    await page.route(`**/api/admin/albums/${id}/publish`, (route) =>
      route.fulfill({
        status: 400,
        json: {
          error: {
            code: 'PUBLISH_REQUIREMENTS',
            message: 'Completa los requisitos.',
            details: { missing: [{ field: 'photos' }] },
          },
        },
      }),
    );
    await page.goto(`/admin/galeria?q=${encodeURIComponent(title)}`);
    const main = page.getByRole('main');
    const button = main
      .getByRole('region', { name: 'Listado de álbumes' })
      .getByRole('button', {
        name: `Acciones para ${title}`,
        exact: true,
      });
    await expect(button).toBeVisible({ timeout: 30_000 });
    await button.click();
    await page
      .getByRole('menu')
      .getByRole('menuitem', { name: 'Publicar' })
      .click();
    await expect(page).toHaveURL(new RegExp(`/admin/galeria/${id}$`), {
      timeout: 30_000,
    });
    const requirements = page.getByRole('status').filter({
      has: page.getByRole('heading', { name: 'Antes de publicar' }),
    });
    await expect(
      requirements.getByRole('link', { name: 'Agrega al menos una foto' }),
    ).toBeVisible();
    const value = await page.evaluate(
      (id) => sessionStorage.getItem(`fo:publish-missing:${id}`),
      id,
    );
    expect(value).toBeNull();
  } finally {
    expect(
      (
        await admin.request.delete(`/api/admin/albums/${id}`, { data: {} })
      ).status(),
    ).toBe(204);
  }
});

for (const code of [
  'INVALID_TRANSITION',
  'EDIT_CONFLICT',
  'NOT_FOUND',
] as const) {
  test(`${code} avisa y recarga`, async ({ newContext }) => {
    const editor = await newContext({ storageState: 'e2e/.auth/editor.json' });
    const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
    const title = `T22 error ${crypto.randomUUID()}`;
    const created = await editor.request.post('/api/admin/albums', {
      data: { title },
    });
    const { id } = (await created.json()) as { id: string };
    try {
      const page = await editor.newPage();
      let reads = 0;
      await page.route('**/api/admin/albums?*', async (route) => {
        reads++;
        await route.continue();
      });
      await page.route(`**/api/admin/albums/${id}/publish`, (route) =>
        route.fulfill({
          status: code === 'NOT_FOUND' ? 404 : 409,
          headers: { 'x-request-id': 't22-action' },
          json: { error: { code, message: 'El álbum cambió.' } },
        }),
      );
      await page.goto(`/admin/galeria?q=${encodeURIComponent(title)}`);
      const button = page
        .getByRole('region', { name: 'Listado de álbumes' })
        .getByRole('button', { name: `Acciones para ${title}`, exact: true });
      await expect(button).toBeVisible({ timeout: 30_000 });
      await button.click();
      await page
        .getByRole('menu')
        .getByRole('menuitem', { name: 'Publicar' })
        .click();
      await expect(page.getByText(/El álbum cambió.*t22-action/)).toBeVisible({
        timeout: 30_000,
      });
      await expect.poll(() => reads).toBeGreaterThan(1);
    } finally {
      expect(
        (
          await admin.request.delete(`/api/admin/albums/${id}`, { data: {} })
        ).status(),
      ).toBe(204);
    }
  });
}

test('admin elimina un álbum creado para la prueba', async ({ newContext }) => {
  const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const title = `T22 borrar ${crypto.randomUUID()}`;
  const created = await admin.request.post('/api/admin/albums', {
    data: { title },
  });
  const { id } = (await created.json()) as { id: string };
  try {
    const page = await admin.newPage();
    await page.goto(`/admin/galeria?q=${encodeURIComponent(title)}`);
    const main = page.getByRole('main');
    const button = main
      .getByRole('region', { name: 'Listado de álbumes' })
      .getByRole('button', {
        name: `Acciones para ${title}`,
        exact: true,
      });
    await expect(button).toBeVisible({ timeout: 30_000 });
    await button.click();
    await page
      .getByRole('menu')
      .getByRole('menuitem', { name: 'Eliminar definitivamente' })
      .click();
    const dialog = page.getByRole('alertdialog');
    await expectNoAxeViolations(page);
    await dialog.getByLabel(/Nombre exacto/).fill(title);
    await dialog
      .getByRole('button', { name: 'Eliminar definitivamente' })
      .click();
    await expect(page.getByText('Álbum eliminado.')).toBeVisible({
      timeout: 30_000,
    });
    await expect(
      main.getByText('No hay álbumes que coincidan. Prueba con otros filtros.'),
    ).toBeVisible({ timeout: 30_000 });
  } finally {
    const result = await admin.request.delete(`/api/admin/albums/${id}`, {
      data: {},
    });
    expect([204, 404]).toContain(result.status());
  }
});

test('crea álbum sin portada y navega al editor @axe', async ({
  newContext,
}) => {
  const editor = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await editor.newPage();
  let body: unknown;
  let id = '';
  await page.route('**/api/admin/albums', async (route) => {
    if (route.request().method() === 'POST') {
      body = route.request().postDataJSON();
      const response = await route.fetch();
      if (response.ok()) id = ((await response.json()) as { id: string }).id;
      await route.fulfill({ response });
    } else await route.continue();
  });
  try {
    await page.goto('/admin/galeria');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { name: 'Álbumes' })).toBeVisible({
      timeout: 30_000,
    });
    await main.getByRole('button', { name: 'Nuevo álbum' }).click();
    const dialog = page.getByRole('dialog', { name: 'Nuevo álbum' });
    await expectNoAxeViolations(page);
    await dialog.getByLabel('Título').fill('  Álbum de prueba  ');
    await dialog.getByRole('button', { name: 'Crear álbum' }).click();
    await expect(page).toHaveURL(/\/admin\/galeria\/[^/]+$/, {
      timeout: 30_000,
    });
    expect(body).toEqual({ title: 'Álbum de prueba' });
  } finally {
    if (id) await admin.request.delete(`/api/admin/albums/${id}`, { data: {} });
  }
});

test('publica y retira un álbum real', async ({ newContext }) => {
  const editor = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const existing = await editor.request.get(
    '/api/admin/albums?status=published&pageSize=1',
  );
  const list = (await existing.json()) as { items: { id: string }[] };
  const detail = await editor.request.get(
    `/api/admin/albums/${list.items[0]!.id}`,
  );
  const album = (await detail.json()) as { photos: { id: string }[] };
  const title = `T22 publicar ${crypto.randomUUID()}`;
  const created = await editor.request.post('/api/admin/albums', {
    data: { title },
  });
  const { id } = (await created.json()) as { id: string };
  try {
    expect(
      (
        await editor.request.post(`/api/admin/albums/${id}/photos`, {
          data: { mediaIds: [album.photos[0]!.id] },
        })
      ).ok(),
    ).toBe(true);
    const page = await editor.newPage();
    await page.goto(`/admin/galeria?q=${encodeURIComponent(title)}`);
    const grid = page.getByRole('region', { name: 'Listado de álbumes' });
    const actions = grid.getByRole('button', {
      name: `Acciones para ${title}`,
    });
    await expect(actions).toBeVisible({ timeout: 30_000 });
    await actions.click();
    await page
      .getByRole('menu')
      .getByRole('menuitem', { name: 'Publicar' })
      .click();
    await expect(page.getByText('Álbum publicado.')).toBeVisible({
      timeout: 30_000,
    });
    await expect(grid.getByText('Publicado', { exact: true })).toBeVisible({
      timeout: 30_000,
    });
    await actions.click();
    await page
      .getByRole('menu')
      .getByRole('menuitem', { name: 'Retirar de publicación' })
      .click();
    const dialog = page.getByRole('alertdialog');
    await expectNoAxeViolations(page);
    await dialog
      .getByRole('button', { name: 'Retirar de publicación' })
      .click();
    await expect(page.getByText('Álbum devuelto a borrador.')).toBeVisible({
      timeout: 30_000,
    });
  } finally {
    await admin.request.delete(`/api/admin/albums/${id}`, { data: {} });
  }
});

test('corrige filtros y paginación inválidos', async ({
  newContext,
}, testInfo) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.goto('/admin/galeria?status=invalido&page=0&pageSize=999');
  const main = page.getByRole('main');
  await expect(page.getByText('Se quitó un filtro inválido.')).toBeVisible({
    timeout: 30_000,
  });
  await expect(page).not.toHaveURL(/status=/);
  await expect(page).toHaveURL(/page=1/);
  await expect(page).toHaveURL(/pageSize=20/);
  if (testInfo.project.name.includes('mobile'))
    await main.getByRole('button', { name: /Filtros/ }).click();
  const filters = testInfo.project.name.includes('mobile')
    ? page.getByRole('dialog', { name: 'Filtros' })
    : main;
  await filters.getByRole('combobox', { name: 'Estado' }).click();
  await page
    .getByRole('listbox')
    .getByRole('option', { name: 'Publicado', exact: true })
    .click();
  await expect(page).toHaveURL(/status=published/);
});

test('creación evita doble envío y muestra error con identificador', async ({
  newContext,
}) => {
  const editor = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await editor.newPage();
  let requests = 0;
  let release: (() => void) | undefined;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/admin/albums', async (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    requests++;
    await pending;
    await route.fulfill({
      status: 500,
      headers: { 'x-request-id': 't22-create' },
      json: { error: { code: 'INTERNAL_ERROR', message: 'No se pudo crear.' } },
    });
  });
  await page.goto('/admin/galeria');
  const main = page.getByRole('main');
  await expect(
    main.getByRole('heading', { name: 'Álbumes', exact: true }),
  ).toBeVisible({ timeout: 30_000 });
  await main.getByRole('button', { name: 'Nuevo álbum' }).click();
  const dialog = page.getByRole('dialog', { name: 'Nuevo álbum' });
  await dialog.getByLabel('Título').fill('Prueba');
  await dialog.getByRole('button', { name: 'Crear álbum' }).click();
  await expect(dialog.getByRole('button', { name: 'Creando…' })).toBeDisabled();
  expect(requests).toBe(1);
  release?.();
  await expect(dialog.getByRole('alert')).toContainText('t22-create', {
    timeout: 30_000,
  });
});

test('paginación permanece agrupada y fija durante la recarga', async ({
  newContext,
}, testInfo) => {
  const mobile = testInfo.project.name.includes('mobile');
  const context = await newContext({
    storageState: 'e2e/.auth/editor.json',
    viewport: mobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  let release: (() => void) | undefined;
  const delayed = new Promise<void>((resolve) => {
    release = resolve;
  });
  let sample: Record<string, unknown> | undefined;
  await page.route('**/api/admin/albums?*', async (route) => {
    const response = await route.fetch();
    const data = (await response.json()) as {
      items: Record<string, unknown>[];
    };
    sample ??= data.items[0];
    const number = Number(
      new URL(route.request().url()).searchParams.get('page') ?? 1,
    );
    if (number === 2) await delayed;
    if (!sample) throw new Error('La semilla necesita un álbum');
    const items = Array.from({ length: 20 }, (_, i) => ({
      ...sample,
      id: `t22-${number}-${i}`,
      title: `Álbum ${number}-${i}`,
    }));
    await route.fulfill({
      response,
      json: { items, total: 40, page: number, pageSize: 20 },
    });
  });
  await page.goto('/admin/galeria');
  const main = page.getByRole('main');
  const grid = main.getByRole('region', { name: 'Listado de álbumes' });
  const next = main.getByRole('button', { name: 'Siguiente' });
  const previous = main.getByRole('button', { name: 'Anterior' });
  await expect(next).toBeEnabled({ timeout: 30_000 });
  await next.scrollIntoViewIfNeeded();
  const before = (await next.boundingBox())!;
  const previousBox = (await previous.boundingBox())!;
  expect(Math.abs(before.y - previousBox.y)).toBeLessThan(1);
  if (!mobile) {
    const range = (await main.getByText(/Mostrando/).boundingBox())!;
    expect(range.x).toBeLessThan(previousBox.x);
  }
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await next.click();
  await expect(grid).toHaveAttribute('aria-busy', 'true');
  await expect(grid.getByRole('status')).toHaveText('Actualizando álbumes…');
  await expect(next).toBeDisabled();
  await expect(main.getByText('Página 1 de 2', { exact: true })).toBeVisible();
  await expect(
    grid.getByRole('button', { name: 'Acciones para Álbum 1-0' }),
  ).toBeDisabled();
  const during = (await next.boundingBox())!;
  expect(Math.abs(before.y - during.y)).toBeLessThan(1);
  release?.();
  await expect(grid).toHaveAttribute('aria-busy', 'false', { timeout: 30_000 });
  await expect(
    grid.getByRole('button', { name: 'Acciones para Álbum 2-0' }),
  ).toBeVisible();
  const after = (await next.boundingBox())!;
  expect(Math.abs(before.y - after.y)).toBeLessThan(1);
});

test('vacío y error no muestran paginación', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  let failing = false;
  await page.route('**/api/admin/albums?*', (route) =>
    failing
      ? route.fulfill({
          status: 500,
          json: {
            error: { code: 'INTERNAL_ERROR', message: 'Error de prueba' },
          },
        })
      : route.fulfill({ json: { items: [], total: 0, page: 1, pageSize: 20 } }),
  );
  await page.goto('/admin/galeria');
  const main = page.getByRole('main');
  await expect(
    main.getByText('Aún no hay álbumes. Crea el primero.'),
  ).toBeVisible({ timeout: 30_000 });
  await expect(main.getByRole('button', { name: 'Siguiente' })).toHaveCount(0);
  await expect(main.getByText(/Mostrando/)).toHaveCount(0);
  failing = true;
  await page.goto('/admin/galeria?q=error');
  await expect(main.getByRole('alert')).toBeVisible({ timeout: 30_000 });
  await expect(main.getByRole('button', { name: 'Siguiente' })).toHaveCount(0);
  await expect(main.getByText(/Mostrando/)).toHaveCount(0);
});
