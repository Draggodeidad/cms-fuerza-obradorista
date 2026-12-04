import { test, expect } from './fixtures/test';

const id = '01900000-0000-7000-8000-000000000001';
const photoId = '01900000-0000-7000-8000-000000000002';
const photo = {
  id: photoId,
  r2Key: 'example',
  thumbR2Key: 'example',
  url: '/media/example',
  thumbUrl: '/media/example',
  originalName: 'foto.jpg',
  mimeType: 'image/jpeg',
  sizeBytes: 10,
  width: 100,
  height: 100,
  altText: '',
  credit: null,
  uploadedBy: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  caption: '',
  sortOrder: 0,
};
const album = {
  id,
  title: 'Asamblea',
  slug: 'asamblea',
  description: '',
  status: 'published',
  cover: null,
  eventDate: null,
  location: null,
  publishedAt: null,
  createdAt: photo.createdAt,
  updatedAt: photo.updatedAt,
  coverMediaId: null,
  createdBy: null,
  updatedBy: null,
  photos: [photo],
};

test.use({ storageState: 'e2e/.auth/admin.json' });
test('requisitos del listado se consumen y la última foto publicada se protege', async ({
  page,
}) => {
  await page.route(`**/api/admin/albums/${id}*`, (route) =>
    route.fulfill({ json: album }),
  );
  await page.addInitScript(
    ({ albumId, mediaId }) => {
      sessionStorage.setItem(
        `fo:publish-missing:${albumId}`,
        JSON.stringify([{ field: 'altText', mediaId }]),
      );
    },
    { albumId: id, mediaId: photoId },
  );
  await page.goto(`/admin/galeria/${id}`);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Editar álbum' })).toBeVisible(
    { timeout: 30_000 },
  );
  await expect(
    main.getByText('Un álbum publicado debe conservar al menos una foto.'),
  ).toBeVisible();
  await expect(
    main.getByRole('button', { name: 'Quitar del álbum' }),
  ).toBeDisabled();
  await main.getByRole('link', { name: 'Texto alternativo' }).click();
  await expect(
    page.getByRole('dialog', { name: 'Editar texto alternativo y crédito' }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      (albumId) => sessionStorage.getItem(`fo:publish-missing:${albumId}`),
      id,
    ),
  ).toBeNull();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test('guarda solo los campos cambiados con la versión leída', async ({
  page,
  isMobile,
}) => {
  let body: Record<string, unknown> | undefined;
  await page.route(`**/api/admin/albums/${id}*`, async (route) => {
    if (route.request().method() === 'PATCH') {
      body = route.request().postDataJSON();
      return route.fulfill({ json: { ...album, ...body } });
    }
    return route.fulfill({ json: album });
  });
  await page.goto(`/admin/galeria/${id}`);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Editar álbum' })).toBeVisible(
    { timeout: 30_000 },
  );
  if (isMobile)
    await main.getByText('Datos del álbum', { exact: true }).click();
  await main.getByLabel('Título', { exact: true }).fill('Nueva asamblea');
  await main.getByRole('button', { name: 'Guardar', exact: true }).click();
  await expect
    .poll(() => body)
    .toEqual({ title: 'Nueva asamblea', updatedAt: album.updatedAt });
});

test('álbum real: agrega fotos, ordena, escribe pie, portada y elimina', async ({
  page,
  context,
  isMobile,
}) => {
  const created = await context.request.post('/api/admin/albums', {
    data: { title: 'Prueba editor T23' },
  });
  expect(created.ok()).toBe(true);
  const value = (await created.json()) as { id: string; updatedAt: string };
  try {
    const library = await context.request.get(
      '/api/admin/media?page=1&pageSize=20',
    );
    const media = (await library.json()) as {
      items: { id: string; altText: string; originalName: string }[];
    };
    const selected = media.items
      .filter((item) => item.altText.trim())
      .slice(0, 2);
    expect(selected).toHaveLength(2);
    const added = await context.request.post(
      `/api/admin/albums/${value.id}/photos`,
      { data: { mediaIds: selected.map((item) => item.id) } },
    );
    expect(added.ok()).toBe(true);
    await page.goto(`/admin/galeria/${value.id}`);
    const main = page.getByRole('main');
    await expect(
      main.getByRole('heading', { name: 'Editar álbum' }),
    ).toBeVisible({ timeout: 30_000 });
    const item = main.locator(`[data-item-id="${selected[0]!.id}"]`);
    await item.getByLabel('Pie de foto').fill('Pie de prueba');
    await item.getByRole('button', { name: 'Guardar pie' }).click();
    await expect(item.getByText('Guardado', { exact: true })).toBeVisible();
    await item.getByRole('button', { name: 'Usar como portada' }).click();
    await expect(item.getByText('Portada actual')).toBeVisible();
    await item.getByRole('button', { name: /Mover después/ }).click();
    await expect
      .poll(async () => {
        const response = await context.request.get(
          `/api/admin/albums/${value.id}`,
        );
        const result = (await response.json()) as { photos: { id: string }[] };
        return result.photos.map((photo) => photo.id);
      })
      .toEqual([selected[1]!.id, selected[0]!.id]);
    await item.getByRole('button', { name: 'Quitar del álbum' }).click();
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: 'Quitar del álbum' })
      .click();
    await expect(item).toHaveCount(0);
    if (isMobile)
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
      ).toBe(true);
  } finally {
    const deleted = await context.request.delete(
      `/api/admin/albums/${value.id}`,
      { data: {} },
    );
    expect(deleted.ok()).toBe(true);
  }
});

test('sube una imagen real, completa requisitos y publica', async ({
  page,
  context,
}) => {
  test.setTimeout(90_000);
  const { readFile } = await import('node:fs/promises');
  const created = await context.request.post('/api/admin/albums', {
    data: { title: 'Subida T23' },
  });
  expect(created.ok()).toBe(true);
  const value = (await created.json()) as { id: string };
  let uploadedId = '';
  try {
    await page.goto(`/admin/galeria/${value.id}`);
    const main = page.getByRole('main');
    await expect(
      main.getByRole('heading', { name: 'Editar álbum' }),
    ).toBeVisible({ timeout: 30_000 });
    await main.getByRole('button', { name: 'Publicar', exact: true }).click();
    await expect(main.getByText('Antes de publicar')).toBeVisible();
    const buttons = main.getByRole('button', {
      name: 'Subir fotos',
      exact: true,
    });
    await buttons.evaluateAll((elements) =>
      (
        elements.find(
          (element) => element.getClientRects().length,
        ) as HTMLElement
      ).click(),
    );
    await main.locator('input[type=file]').setInputFiles({
      name: 't23.png',
      mimeType: 'image/png',
      buffer: await readFile(
        new URL('../scripts/miniatura.png', import.meta.url),
      ),
    });
    await expect(page.getByText('Fotos agregadas al álbum.')).toBeVisible({
      timeout: 30_000,
    });
    const detail = await context.request.get(`/api/admin/albums/${value.id}`);
    const album = (await detail.json()) as { photos: { id: string }[] };
    uploadedId = album.photos[0]!.id;
    const item = main.locator(`[data-item-id="${uploadedId}"]`);
    await item
      .getByRole('button', { name: 'Editar texto alternativo y crédito' })
      .click();
    const dialog = page.getByRole('dialog', {
      name: 'Editar texto alternativo y crédito',
    });
    await dialog.getByLabel('Texto alternativo').fill('Asamblea comunitaria');
    await dialog.getByRole('button', { name: 'Guardar' }).click();
    await expect(dialog).toBeHidden();
    await main.getByRole('button', { name: 'Publicar', exact: true }).click();
    await expect(
      main.getByRole('button', { name: 'Retirar de publicación' }),
    ).toBeVisible({ timeout: 30_000 });
  } finally {
    expect(
      (
        await context.request.delete(`/api/admin/albums/${value.id}`, {
          data: {},
        })
      ).ok(),
    ).toBe(true);
    if (uploadedId)
      expect(
        (
          await context.request.delete(`/api/admin/media/${uploadedId}`, {
            data: {},
          })
        ).ok(),
      ).toBe(true);
  }
});

test('dos contextos detectan conflicto sin perder los datos locales', async ({
  page,
  context,
  newContext,
  isMobile,
}) => {
  const created = await context.request.post('/api/admin/albums', {
    data: { title: 'Conflicto T23' },
  });
  expect(created.ok()).toBe(true);
  const value = (await created.json()) as { id: string; updatedAt: string };
  const other = await newContext({ storageState: 'e2e/.auth/admin.json' });
  try {
    await page.goto(`/admin/galeria/${value.id}`);
    const main = page.getByRole('main');
    await expect(
      main.getByRole('heading', { name: 'Editar álbum' }),
    ).toBeVisible({ timeout: 30_000 });
    if (isMobile)
      await main.getByText('Datos del álbum', { exact: true }).click();
    await main.getByLabel('Título', { exact: true }).fill('Cambio local');
    const changed = await other.request.patch(`/api/admin/albums/${value.id}`, {
      data: { title: 'Cambio remoto', updatedAt: value.updatedAt },
    });
    expect(changed.ok()).toBe(true);
    await main.getByRole('button', { name: 'Guardar', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(main.getByLabel('Título', { exact: true })).toHaveValue(
      'Cambio local',
    );
  } finally {
    expect(
      (
        await context.request.delete(`/api/admin/albums/${value.id}`, {
          data: {},
        })
      ).ok(),
    ).toBe(true);
  }
});

test('conflicto en foto recarga sin perder datos sin guardar', async ({
  page,
  isMobile,
}) => {
  await page.route(`**/api/admin/albums/${id}**`, (route) => {
    if (route.request().method() === 'PATCH')
      return route.fulfill({
        status: 409,
        headers: { 'x-request-id': 't23-conflicto' },
        json: {
          error: {
            code: 'EDIT_CONFLICT',
            message: 'Otra persona modificó este contenido.',
          },
        },
      });
    return route.fulfill({ json: album });
  });
  await page.goto(`/admin/galeria/${id}`);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Editar álbum' })).toBeVisible(
    { timeout: 30_000 },
  );
  if (isMobile)
    await main.getByText('Datos del álbum', { exact: true }).click();
  await main.getByLabel('Título', { exact: true }).fill('Datos pendientes');
  await main.getByRole('button', { name: 'Usar como portada' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('t23-conflicto');
  await expect(main.getByLabel('Título', { exact: true })).toHaveValue(
    'Datos pendientes',
  );
});

test('descarta una recarga de alt que responde después de guardar la portada', async ({
  page,
}) => {
  let releaseReload!: () => void;
  const delayedReload = new Promise<void>((resolve) => {
    releaseReload = resolve;
  });
  let releaseSignal!: () => void;
  const reloadStarted = new Promise<void>((resolve) => {
    releaseSignal = resolve;
  });
  let albumGets = 0;
  const freshAlbum = {
    ...album,
    updatedAt: '2026-01-02T00:00:00.000Z',
    coverMediaId: photoId,
  };
  await page.route(`**/api/admin/albums/${id}**`, async (route) => {
    if (route.request().method() === 'GET') {
      albumGets++;
      if (albumGets === 2) {
        releaseSignal();
        await delayedReload;
      }
      return route.fulfill({ json: album });
    }
    if (route.request().method() === 'PATCH')
      return route.fulfill({ json: freshAlbum });
    return route.fulfill({ json: album });
  });
  await page.route(`**/api/admin/media/${photoId}`, (route) =>
    route.fulfill({
      json: { ...photo, altText: 'Texto nuevo', staleContent: [] },
    }),
  );
  try {
    await page.goto(`/admin/galeria/${id}`);
    const main = page.getByRole('main');
    await expect(
      main.getByRole('heading', { name: 'Editar álbum' }),
    ).toBeVisible({ timeout: 30_000 });
    await main
      .locator(`[data-item-id="${photoId}"]`)
      .getByRole('button', { name: 'Editar texto alternativo y crédito' })
      .click();
    const dialog = page.getByRole('dialog', {
      name: 'Editar texto alternativo y crédito',
    });
    await dialog.getByLabel('Texto alternativo').fill('Texto nuevo');
    await dialog.getByRole('button', { name: 'Guardar', exact: true }).click();
    await reloadStarted;
    await main
      .locator(`[data-item-id="${photoId}"]`)
      .getByRole('button', { name: 'Usar como portada' })
      .click();
    await expect(
      main.getByText('Portada actual', { exact: true }),
    ).toBeVisible();
    releaseReload();
    await expect(
      main.getByText('Portada actual', { exact: true }),
    ).toBeVisible();
  } finally {
    releaseReload();
  }
});

test('carga fallida permite reintentar', async ({ page }) => {
  let attempts = 0;
  await page.route(`**/api/admin/albums/${id}*`, (route) => {
    attempts++;
    return attempts === 1
      ? route.fulfill({
          status: 500,
          headers: { 'x-request-id': 't23-carga' },
          json: {
            error: { code: 'INTERNAL_ERROR', message: 'Error al cargar.' },
          },
        })
      : route.fulfill({ json: album });
  });
  await page.goto(`/admin/galeria/${id}`);
  const main = page.getByRole('main');
  await expect(main.getByRole('alert')).toContainText('t23-carga', {
    timeout: 30_000,
  });
  await expect(
    main.getByRole('alert').locator('svg[aria-hidden="true"]'),
  ).toBeVisible();
  await main.getByRole('button', { name: 'Reintentar' }).click();
  await expect(
    main.getByRole('heading', { name: 'Fotos del álbum' }),
  ).toBeVisible();
});

test('dos retiros en cola conservan la última foto publicada', async ({
  page,
}) => {
  const secondId = '01900000-0000-7000-8000-000000000003';
  const twoPhotos = [
    photo,
    { ...photo, id: secondId, originalName: 'segunda.jpg', sortOrder: 1 },
  ];
  let deletes = 0;
  await page.route(`**/api/admin/albums/${id}**`, async (route) => {
    if (route.request().method() === 'DELETE') {
      deletes++;
      await new Promise((resolve) => setTimeout(resolve, 3000));
      return route.fulfill({ json: { ...album, photos: [twoPhotos[1]] } });
    }
    return route.fulfill({ json: { ...album, photos: twoPhotos } });
  });
  await page.goto(`/admin/galeria/${id}`);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Editar álbum' })).toBeVisible(
    { timeout: 30_000 },
  );
  await main
    .locator(`[data-item-id="${photoId}"]`)
    .getByRole('button', { name: 'Quitar del álbum' })
    .click();
  await page
    .getByRole('alertdialog')
    .getByRole('button', { name: 'Quitar del álbum' })
    .click();
  await expect(page.getByRole('alertdialog')).toBeHidden();
  await main
    .locator(`[data-item-id="${secondId}"]`)
    .getByRole('button', { name: 'Quitar del álbum' })
    .click();
  await page
    .getByRole('alertdialog')
    .getByRole('button', { name: 'Quitar del álbum' })
    .click();
  await expect(main.getByRole('alert')).toContainText(
    'Un álbum publicado debe conservar al menos una foto.',
  );
  expect(deletes).toBe(1);
});

test('ordena 24 fotos enviando todos los identificadores', async ({ page }) => {
  const many = Array.from({ length: 24 }, (_, index) => ({
    ...photo,
    id: `01900000-0000-7000-8000-${String(index + 100).padStart(12, '0')}`,
    originalName: `foto-${index + 1}.jpg`,
    altText: `Foto ${index + 1}`,
    sortOrder: index,
  }));
  let order: string[] = [];
  await page.route(`**/api/admin/albums/${id}**`, (route) => {
    if (route.request().method() === 'PATCH') {
      order = (route.request().postDataJSON() as { mediaIds: string[] })
        .mediaIds;
      return route.fulfill({
        json: {
          ...album,
          status: 'draft',
          photos: order.map((itemId, index) => ({
            ...many.find((item) => item.id === itemId)!,
            sortOrder: index,
          })),
        },
      });
    }
    return route.fulfill({ json: { ...album, status: 'draft', photos: many } });
  });
  await page.goto(`/admin/galeria/${id}`);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Editar álbum' })).toBeVisible(
    { timeout: 30_000 },
  );
  await expect(main.locator('[data-item-id]')).toHaveCount(24);
  await main
    .locator(`[data-item-id="${many[0]!.id}"]`)
    .getByRole('button', { name: /Mover después/ })
    .click();
  await expect.poll(() => order).toHaveLength(24);
  expect(order[0]).toBe(many[1]!.id);
  expect(new Set(order).size).toBe(24);
});

test('arrastre envía el orden completo', async ({ page, isMobile }) => {
  test.skip(
    isMobile,
    'El arrastre táctil se cubre con pulsación larga en el componente compartido.',
  );
  const second = {
    ...photo,
    id: '01900000-0000-7000-8000-000000000003',
    originalName: 'segunda.jpg',
    altText: 'Segunda',
    sortOrder: 1,
  };
  let order: string[] = [];
  await page.route(`**/api/admin/albums/${id}**`, (route) => {
    if (route.request().method() === 'PATCH') {
      order = (route.request().postDataJSON() as { mediaIds: string[] })
        .mediaIds;
      return route.fulfill({
        json: {
          ...album,
          status: 'draft',
          photos: order.map((itemId, index) => ({
            ...(itemId === photo.id ? photo : second),
            sortOrder: index,
          })),
        },
      });
    }
    return route.fulfill({
      json: { ...album, status: 'draft', photos: [photo, second] },
    });
  });
  await page.goto(`/admin/galeria/${id}`);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Editar álbum' })).toBeVisible(
    { timeout: 30_000 },
  );
  const list = main.locator('#album-photos [role="list"]');
  const origin = list.locator(
    `[data-item-id="${photo.id}"] [data-drag-handle]`,
  );
  const target = list.locator(`[data-item-id="${second.id}"]`);
  await origin.scrollIntoViewIfNeeded();
  const start = await origin.boundingBox();
  const end = await target.boundingBox();
  expect(start).not.toBeNull();
  expect(end).not.toBeNull();
  await page.mouse.move(
    start!.x + start!.width / 2,
    start!.y + start!.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(end!.x + end!.width * 0.8, end!.y + end!.height / 2, {
    steps: 20,
  });
  await expect(
    list.locator(
      `[data-item-id="${second.id}"] ~ [data-is-dnd-shadow-item-hint="true"]`,
    ),
  ).toHaveCount(1);
  await page.mouse.up();
  await expect.poll(() => order).toEqual([second.id, photo.id]);
});

test('errores 413 y 415 se muestran por foto con reintento', async ({
  page,
}) => {
  test.setTimeout(60_000);
  const { readFile } = await import('node:fs/promises');
  let attempts = 0;
  await page.route(`**/api/admin/albums/${id}**`, (route) =>
    route.fulfill({ json: { ...album, status: 'draft', photos: [] } }),
  );
  await page.route('**/api/admin/media', (route) => {
    attempts++;
    if (attempts > 2) return route.fulfill({ status: 201, json: photo });
    const code =
      attempts === 1 ? 'PAYLOAD_TOO_LARGE' : 'UNSUPPORTED_MEDIA_TYPE';
    return route.fulfill({
      status: attempts === 1 ? 413 : 415,
      json: {
        error: {
          code,
          message:
            attempts === 1
              ? 'Archivo demasiado grande.'
              : 'Formato no admitido.',
        },
      },
    });
  });
  await page.goto(`/admin/galeria/${id}`);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Editar álbum' })).toBeVisible(
    { timeout: 30_000 },
  );
  await main
    .getByRole('button', { name: 'Subir fotos', exact: true })
    .evaluateAll((elements) =>
      (
        elements.find(
          (element) => element.getClientRects().length,
        ) as HTMLElement
      ).click(),
    );
  const bytes = await readFile(
    new URL('../scripts/miniatura.png', import.meta.url),
  );
  await main.locator('input[type=file]').setInputFiles([
    { name: 'uno.png', mimeType: 'image/png', buffer: bytes },
    { name: 'dos.png', mimeType: 'image/png', buffer: bytes },
  ]);
  const upload = main
    .getByRole('group', { name: 'Subir imágenes' })
    .locator('..');
  await expect(upload.getByText('Archivo demasiado grande.')).toBeVisible({
    timeout: 30_000,
  });
  await expect(upload.getByText('Formato no admitido.')).toBeVisible({
    timeout: 30_000,
  });
  await expect(upload.getByRole('button', { name: 'Reintentar' })).toHaveCount(
    2,
  );
  const row = upload.getByRole('listitem').filter({ hasText: 'uno.png' });
  await row.getByRole('button', { name: 'Reintentar' }).click();
  await expect(row.getByText('Lista')).toBeVisible({ timeout: 30_000 });
});

test('agrega desde biblioteca con la API real sin duplicar medios', async ({
  page,
  context,
}) => {
  const created = await context.request.post('/api/admin/albums', {
    data: { title: 'Biblioteca T23' },
  });
  expect(created.ok()).toBe(true);
  const createdAlbum = (await created.json()) as { id: string };
  try {
    const libraryResponse = await context.request.get(
      '/api/admin/media?page=1&pageSize=20',
    );
    expect(libraryResponse.ok()).toBe(true);
    const library = (await libraryResponse.json()) as {
      items: { id: string; altText: string }[];
    };
    const media = library.items.find((item) => item.altText.trim());
    expect(media).toBeDefined();
    const added = await context.request.post(
      `/api/admin/albums/${createdAlbum.id}/photos`,
      { data: { mediaIds: [media!.id] } },
    );
    expect(added.ok()).toBe(true);
    await page.goto(`/admin/galeria/${createdAlbum.id}`);
    const main = page.getByRole('main');
    await expect(
      main.getByRole('heading', { name: 'Editar álbum' }),
    ).toBeVisible({ timeout: 30_000 });
    await main
      .getByRole('button', { name: 'Agregar desde la biblioteca' })
      .click();
    const picker = page.getByRole('dialog', { name: 'Elegir imágenes' });
    await expect(
      picker.getByRole('button', {
        name: new RegExp(`${media!.originalName}.*Ya agregada`),
      }),
    ).toBeDisabled();
    await picker.getByRole('button', { name: 'Cancelar' }).click();
  } finally {
    expect(
      (
        await context.request.delete(`/api/admin/albums/${createdAlbum.id}`, {
          data: {},
        })
      ).ok(),
    ).toBe(true);
  }
});
