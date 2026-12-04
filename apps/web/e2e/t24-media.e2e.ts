import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

for (const role of ['editor', 'admin'] as const) {
  test(`${role}: biblioteca y detalle @axe`, async ({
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
    const response = await context.request.get(
      '/api/admin/media?page=1&pageSize=20&q=demo-foto-01.png',
    );
    const data = (await response.json()) as {
      items: { id: string; originalName: string | null }[];
    };
    const item = data.items.find(
      (entry) => entry.originalName === 'demo-foto-01.png',
    );
    expect(item).toBeDefined();
    await page.goto(`/admin/medios?media=${item!.id}`);
    const main = page.getByRole('main');
    await expect(
      main.getByRole('heading', { name: 'Biblioteca de medios' }),
    ).toBeVisible({ timeout: 30_000 });
    const detail = page.getByRole('dialog', { name: 'Detalle de imagen' });
    await expect(
      detail.getByText(item!.originalName ?? 'Imagen sin nombre'),
    ).toBeVisible({ timeout: 30_000 });
    await expect(detail.getByRole('heading', { name: 'Usos' })).toBeVisible();
    if (role === 'editor')
      await expect(
        detail.getByRole('button', { name: 'Eliminar' }),
      ).toHaveCount(0);
    await expectNoAxeViolations(page);
    await page.keyboard.press('Escape');
    await expect(page).not.toHaveURL(/media=/);
    if (isMobile) {
      const targets = await main
        .locator('button:not(:disabled), input, a')
        .evaluateAll((elements) =>
          elements
            .filter((element) => element.getClientRects().length > 0)
            .map((element) => {
              const rect = element.getBoundingClientRect();
              return [rect.width, rect.height];
            }),
        );
      expect(
        targets.every(
          ([width, height]) => (width ?? 0) >= 44 && (height ?? 0) >= 44,
        ),
      ).toBe(true);
    }
    await main.getByLabel('Buscar imágenes').fill('resultado imposible t24');
    await expect(
      main.getByText('No encontramos imágenes con ese texto.'),
    ).toBeVisible({ timeout: 30_000 });
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
    await context.close();
  });
}

test('error muestra identificador y permite reintento', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.route('**/api/admin/media?*', (route) =>
    route.fulfill({
      status: 500,
      headers: { 'x-request-id': 't24-error' },
      json: { error: { code: 'INTERNAL_ERROR', message: 'Error de prueba' } },
    }),
  );
  await page.goto('/admin/medios');
  await expect(page.getByRole('main').getByRole('alert')).toContainText(
    't24-error',
    { timeout: 30_000 },
  );
  await context.close();
});

test('enlace ausente muestra 404 y permite volver a la rejilla', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.route(
    '**/api/admin/media/00000000-0000-7000-8000-000000000000*',
    (route) =>
      route.fulfill({
        status: 404,
        headers: { 'x-request-id': 't24-404' },
        json: {
          error: { code: 'NOT_FOUND', message: 'No encontramos esta imagen.' },
        },
      }),
  );
  await page.goto('/admin/medios?media=00000000-0000-7000-8000-000000000000');
  const main = page.getByRole('main');
  await expect(main.getByRole('alert')).toContainText('t24-404', {
    timeout: 30_000,
  });
  await expect(main.getByRole('region', { name: 'Imágenes' })).toBeVisible();
  await main.getByLabel('Buscar imágenes').fill('búsqueda disponible');
  await expect(page).toHaveURL(/q=/);
  await context.close();
});

test('admin ve usos y no puede eliminar', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  const response = await context.request.get(
    '/api/admin/media?page=1&pageSize=20',
  );
  const data = (await response.json()) as { items: { id: string }[] };
  const id = data.items[0]!.id;
  await page.route(`**/api/admin/media/${id}/usage**`, (route) =>
    route.fulfill({
      json: [{ type: 'settings_hero', id: '1', title: 'Portada del sitio' }],
    }),
  );
  await page.goto(`/admin/medios?media=${id}`);
  const detail = page.getByRole('dialog', { name: 'Detalle de imagen' });
  await expect(
    detail.getByRole('link', { name: 'Portada del sitio' }),
  ).toHaveAttribute('href', '/admin/sitio', { timeout: 30_000 });
  await expect(detail.getByRole('button', { name: 'Eliminar' })).toBeDisabled();
  await context.close();
});

test('carrera al eliminar muestra los usos recibidos', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  const response = await context.request.get(
    '/api/admin/media?page=1&pageSize=20',
  );
  const data = (await response.json()) as {
    items: { id: string; originalName: string | null }[];
  };
  const item = data.items[0]!;
  await page.route(`**/api/admin/media/${item.id}/usage**`, (route) =>
    route.fulfill({ json: [] }),
  );
  await page.route(`**/api/admin/media/${item.id}**`, (route) =>
    route.request().method() === 'DELETE'
      ? route.fulfill({
          status: 409,
          headers: { 'x-request-id': 't24-carrera' },
          json: {
            error: {
              code: 'MEDIA_IN_USE',
              message: 'Esta imagen está en uso y no se puede borrar.',
              details: [
                { type: 'post_cover', id: item.id, title: 'Nota concurrente' },
              ],
            },
          },
        })
      : route.continue(),
  );
  await page.goto(`/admin/medios?media=${item.id}`);
  const detail = page.getByRole('dialog', { name: 'Detalle de imagen' });
  await expect(detail.getByText('Esta imagen no tiene usos.')).toBeVisible({
    timeout: 30_000,
  });
  await detail.getByRole('button', { name: 'Eliminar' }).click();
  const confirmation = page.getByRole('alertdialog');
  await confirmation
    .getByRole('textbox')
    .fill(item.originalName ?? 'Imagen sin nombre');
  await confirmation.getByRole('button', { name: 'Eliminar' }).click();
  await expect(
    detail.getByRole('link', { name: 'Nota concurrente' }),
  ).toBeVisible({ timeout: 30_000 });
  await expect(detail.getByRole('alert')).toContainText('t24-carrera');
  await context.close();
});

test('la miniatura abre el detalle y sincroniza la URL', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  const response = await context.request.get(
    '/api/admin/media?page=1&pageSize=20',
  );
  const data = (await response.json()) as {
    items: { id: string; originalName: string | null }[];
  };
  const item = data.items.find((entry) => entry.originalName !== null)!;
  await page.goto(`/admin/medios?q=${encodeURIComponent(item.originalName!)}`);
  const grid = page.getByRole('region', { name: 'Imágenes' });
  await grid
    .getByRole('button', {
      name: new RegExp(
        item.originalName!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      ),
    })
    .click({ timeout: 30_000 });
  await expect(
    page.getByRole('dialog', { name: 'Detalle de imagen' }),
  ).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`media=${item.id}`));
  await context.close();
});

for (const [status, code] of [
  [400, 'VALIDATION_ERROR'],
  [403, 'FORBIDDEN'],
  [500, 'INTERNAL_ERROR'],
] as const) {
  test(`error ${code} al consultar usos incluye identificador`, async ({
    newContext,
  }) => {
    const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
    const page = await context.newPage();
    const response = await context.request.get(
      '/api/admin/media?page=1&pageSize=20',
    );
    const data = (await response.json()) as { items: { id: string }[] };
    const id = data.items[0]!.id;
    await page.route(`**/api/admin/media/${id}/usage**`, (route) =>
      route.fulfill({
        status,
        headers: { 'x-request-id': `t24-${status}` },
        json: { error: { code, message: 'Error de prueba' } },
      }),
    );
    await page.goto(`/admin/medios?media=${id}`);
    const detail = page.getByRole('dialog', { name: 'Detalle de imagen' });
    await expect(detail.getByRole('alert')).toContainText(`t24-${status}`, {
      timeout: 30_000,
    });
    await context.close();
  });
}

test('la hoja de detalle ocupa todo el ancho móvil', async ({ newContext }) => {
  const context = await newContext({
    storageState: 'e2e/.auth/editor.json',
    viewport: { width: 375, height: 812 },
  });
  const page = await context.newPage();
  const response = await context.request.get(
    '/api/admin/media?page=1&pageSize=20',
  );
  const data = (await response.json()) as { items: { id: string }[] };
  await page.goto(`/admin/medios?media=${data.items[0]!.id}`);
  const detail = page.getByRole('dialog', { name: 'Detalle de imagen' });
  await expect(detail.getByRole('heading', { name: 'Usos' })).toBeVisible({
    timeout: 30_000,
  });
  await expect
    .poll(async () => {
      const bounds = await detail.boundingBox();
      return [Math.round(bounds?.x ?? -1), Math.round(bounds?.width ?? 0)];
    })
    .toEqual([0, 375]);
  await context.close();
});

test('una consulta de usos tardía no abre confirmación para otra imagen', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  const response = await context.request.get(
    '/api/admin/media?page=1&pageSize=20',
  );
  const data = (await response.json()) as {
    items: { id: string; originalName: string | null }[];
  };
  const a = data.items[0]!;
  const b = data.items.find((item) => item.id !== a.id && item.originalName)!;
  let count = 0;
  let release!: () => void;
  let started!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const received = new Promise<void>((resolve) => {
    started = resolve;
  });
  await page.route(`**/api/admin/media/${a.id}/usage**`, async (route) => {
    count++;
    if (count === 2) {
      started();
      await pending;
    }
    await route.fulfill({ json: [] }).catch(() => {});
  });
  await page.goto(`/admin/medios?media=${a.id}`);
  const detail = page.getByRole('dialog', { name: 'Detalle de imagen' });
  await expect(detail.getByText('Esta imagen no tiene usos.')).toBeVisible({
    timeout: 30_000,
  });
  await detail.getByRole('button', { name: 'Eliminar' }).click();
  await received;
  await page.keyboard.press('Escape');
  await expect(page).not.toHaveURL(/media=/);
  const grid = page.getByRole('region', { name: 'Imágenes' });
  await grid
    .getByRole('button', {
      name: new RegExp(b.originalName!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
    })
    .click();
  await expect(detail.getByText(b.originalName!)).toBeVisible({
    timeout: 30_000,
  });
  const oldResponse = page.waitForResponse((response) =>
    response.url().includes(`/media/${a.id}/usage`),
  );
  release();
  await oldResponse;
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => requestAnimationFrame(() => resolve())),
  );
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(page).toHaveURL(new RegExp(`media=${b.id}`));
  await context.close();
});

test('el aviso 404 tardío no desplaza el buscador', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  let release!: () => void;
  let started!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const received = new Promise<void>((resolve) => {
    started = resolve;
  });
  await page.route(
    '**/api/admin/media/00000000-0000-7000-8000-000000000000*',
    async (route) => {
      started();
      await pending;
      await route.fulfill({
        status: 404,
        json: {
          error: { code: 'NOT_FOUND', message: 'No encontramos esta imagen.' },
        },
      });
    },
  );
  await page.goto('/admin/medios?media=00000000-0000-7000-8000-000000000000');
  await received;
  const search = page.getByRole('main').getByLabel('Buscar imágenes');
  const before = await search.evaluate(
    (element) => element.getBoundingClientRect().top,
  );
  release();
  await expect(page.getByRole('main').getByRole('alert')).toBeVisible({
    timeout: 30_000,
  });
  const after = await search.evaluate(
    (element) => element.getBoundingClientRect().top,
  );
  expect(after).toBe(before);
  await context.close();
});

test('una eliminación tardía no cierra otro detalle', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  const response = await context.request.get(
    '/api/admin/media?page=1&pageSize=20',
  );
  const data = (await response.json()) as {
    items: { id: string; originalName: string | null }[];
  };
  const a = data.items[0]!;
  const b = data.items.find((item) => item.id !== a.id && item.originalName)!;
  let release!: () => void;
  let started!: () => void;
  let finished!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const received = new Promise<void>((resolve) => {
    started = resolve;
  });
  const completed = new Promise<void>((resolve) => {
    finished = resolve;
  });
  await page.route(`**/api/admin/media/${a.id}/usage**`, (route) =>
    route.fulfill({ json: [] }),
  );
  await page.route(`**/api/admin/media/${a.id}**`, async (route) => {
    if (route.request().method() !== 'DELETE') return route.continue();
    started();
    await pending;
    await route.fulfill({ status: 204, body: '' });
    finished();
  });
  await page.goto(`/admin/medios?media=${a.id}`);
  const detail = page.getByRole('dialog', { name: 'Detalle de imagen' });
  await expect(detail.getByText('Esta imagen no tiene usos.')).toBeVisible({
    timeout: 30_000,
  });
  await detail.getByRole('button', { name: 'Eliminar' }).click();
  const confirmation = page.getByRole('alertdialog');
  await confirmation
    .getByRole('textbox')
    .fill(a.originalName ?? 'Imagen sin nombre');
  await confirmation.getByRole('button', { name: 'Eliminar' }).click();
  await received;
  await expect(confirmation).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page).not.toHaveURL(/media=/);
  await page
    .getByRole('region', { name: 'Imágenes' })
    .getByRole('button', {
      name: new RegExp(b.originalName!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
    })
    .click();
  await expect(detail.getByText(b.originalName!)).toBeVisible({
    timeout: 30_000,
  });
  release();
  await completed;
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => requestAnimationFrame(() => resolve())),
  );
  await expect(page).toHaveURL(new RegExp(`media=${b.id}`));
  await expect(detail.getByText(b.originalName!)).toBeVisible();
  await context.close();
});

test('subida y confirmación destructiva ocupan el viewport móvil', async ({
  newContext,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    viewport: { width: 375, height: 812 },
  });
  const page = await context.newPage();
  const response = await context.request.get(
    '/api/admin/media?page=1&pageSize=20',
  );
  const data = (await response.json()) as { items: { id: string }[] };
  const id = data.items[0]!.id;
  await page.route(`**/api/admin/media/${id}/usage**`, (route) =>
    route.fulfill({ json: [] }),
  );
  await page.goto('/admin/medios');
  const main = page.getByRole('main');
  await expect(
    main.getByRole('heading', { name: 'Biblioteca de medios' }),
  ).toBeVisible({ timeout: 30_000 });
  await main.getByRole('button', { name: 'Subir imágenes' }).click();
  const upload = page.getByRole('dialog', { name: 'Subir imágenes' });
  await expect
    .poll(async () => {
      const rect = await upload.boundingBox();
      return [
        Math.round(rect?.x ?? -1),
        Math.round(rect?.y ?? -1),
        Math.round(rect?.width ?? 0),
        Math.round(rect?.height ?? 0),
      ];
    })
    .toEqual([0, 0, 375, 812]);
  await page.keyboard.press('Escape');
  await page.goto(`/admin/medios?media=${id}`);
  const detail = page.getByRole('dialog', { name: 'Detalle de imagen' });
  await expect(detail.getByText('Esta imagen no tiene usos.')).toBeVisible({
    timeout: 30_000,
  });
  await detail.getByRole('button', { name: 'Eliminar' }).click();
  const confirm = page.getByRole('alertdialog');
  await expect
    .poll(async () => {
      const rect = await confirm.boundingBox();
      return [
        Math.round(rect?.x ?? -1),
        Math.round(rect?.y ?? -1),
        Math.round(rect?.width ?? 0),
        Math.round(rect?.height ?? 0),
      ];
    })
    .toEqual([0, 0, 375, 812]);
  await context.close();
});
