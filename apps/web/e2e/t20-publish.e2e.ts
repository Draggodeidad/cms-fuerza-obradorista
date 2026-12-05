import { test, expect } from './fixtures/test';

test('guarda antes de publicar y atiende requisitos', async ({
  newContext,
  isMobile,
}) => {
  test.setTimeout(90_000);
  const editor = await newContext({
    storageState: 'e2e/.auth/editor.json',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const mediaResponse = await editor.request.get(
    '/api/admin/media?page=1&pageSize=50',
  );
  const media = (await mediaResponse.json()) as {
    items: { id: string; altText: string }[];
  };
  const cover = media.items.find((item) => item.altText.trim());
  expect(cover).toBeTruthy();
  const created = await editor.request.post('/api/admin/posts', {
    data: {
      title: 'T20 publicar',
      excerpt: 'Resumen original',
      coverMediaId: cover!.id,
    },
  });
  expect(created.status()).toBe(201);
  const { id } = (await created.json()) as { id: string };
  try {
    const page = await editor.newPage();
    await page.goto(`/admin/notas/${id}`);
    const main = page.getByRole('main');
    await expect(main.getByLabel('Resumen', { exact: true })).toBeVisible({
      timeout: 30_000,
    });
    await main
      .getByLabel('Resumen', { exact: true })
      .fill('Resumen modificado antes de publicar');
    if (isMobile)
      await main.getByRole('button', { name: 'Detalles', exact: true }).click();
    const panel = isMobile ? page.getByRole('dialog') : main.locator('aside');
    await panel.getByRole('button', { name: 'Publicar', exact: true }).click();
    await expect(panel.getByText('Publicada', { exact: true })).toBeVisible({
      timeout: 30_000,
    });
    const result = await editor.request.get(`/api/admin/posts/${id}`);
    expect(await result.json()).toMatchObject({
      status: 'published',
      excerpt: 'Resumen modificado antes de publicar',
    });
  } finally {
    expect(
      (await admin.request.delete(`/api/admin/posts/${id}`)).status(),
    ).toBe(204);
  }
});

test('muestra requisitos y errores de dirección e imágenes', async ({
  newContext,
  isMobile,
}) => {
  test.setTimeout(90_000);
  const editor = await newContext({
    storageState: 'e2e/.auth/editor.json',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const created = await editor.request.post('/api/admin/posts', {
    data: { title: 'T20 requisitos' },
  });
  const { id } = (await created.json()) as { id: string };
  try {
    const page = await editor.newPage();
    await page.goto(`/admin/notas/${id}`);
    const main = page.getByRole('main');
    await expect(main.getByLabel('Título', { exact: true })).toBeVisible({
      timeout: 30_000,
    });
    await page.route(`**/api/admin/posts/${id}/publish`, (route) =>
      route.fulfill({
        status: 400,
        json: {
          error: {
            code: 'PUBLISH_REQUIREMENTS',
            message: 'Faltan requisitos',
            details: {
              missing: [{ field: 'title' }, { field: 'coverMediaId' }],
            },
          },
        },
      }),
    );
    if (isMobile)
      await main.getByRole('button', { name: 'Detalles', exact: true }).click();
    const panel = isMobile ? page.getByRole('dialog') : main.locator('aside');
    await panel.getByRole('button', { name: 'Publicar', exact: true }).click();
    if (isMobile) await page.keyboard.press('Escape');
    await expect(main.getByText('Antes de publicar')).toBeVisible({
      timeout: 30_000,
    });
    await page.route(`**/api/admin/posts/${id}`, (route) =>
      route.request().method() === 'PATCH'
        ? route.fulfill({
            status: 409,
            json: {
              error: {
                code: 'SLUG_TAKEN',
                message: 'Esta dirección ya está en uso.',
              },
            },
          })
        : route.continue(),
    );
    await main.getByLabel('Resumen', { exact: true }).fill('Cambio');
    await main
      .getByRole('button', { name: 'Guardar', exact: true })
      .filter({ visible: true })
      .click();
    await expect(panel.getByText('Esta dirección ya está en uso.')).toBeVisible(
      { timeout: 30_000 },
    );
  } finally {
    expect(
      (await admin.request.delete(`/api/admin/posts/${id}`)).status(),
    ).toBe(204);
  }
});

test('informa errores de carga y de subida 413 y 415', async ({
  newContext,
  isMobile,
}) => {
  test.setTimeout(90_000);
  const context = await newContext({
    storageState: 'e2e/.auth/editor.json',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  await page.route(
    '**/api/admin/posts/01900000-0000-7000-8000-000000000001',
    (route) =>
      route.fulfill({
        status: 500,
        json: {
          error: {
            code: 'INTERNAL_ERROR',
            message: 'No se pudo cargar la nota.',
          },
        },
      }),
  );
  await page.goto('/admin/notas/01900000-0000-7000-8000-000000000001');
  await expect(page.getByRole('main').getByRole('alert')).toContainText(
    'No se pudo cargar la nota.',
    { timeout: 30_000 },
  );
  await page.goto('/admin/notas/nueva');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Nueva nota' })).toBeVisible({
    timeout: 30_000,
  });
  if (isMobile)
    await main.getByRole('button', { name: 'Detalles', exact: true }).click();
  const panel = isMobile ? page.getByRole('dialog') : main.locator('aside');
  await panel.getByRole('button', { name: 'Elegir portada' }).click();
  const picker = page.getByRole('dialog', { name: 'Elegir imágenes' });
  await picker.getByRole('tab', { name: 'Subir nueva' }).click();
  const bytes = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 20;
    canvas.height = 20;
    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((value) => resolve(value!), 'image/png'),
    );
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });
  for (const status of [413, 415]) {
    await page.route('**/api/admin/media', (route) =>
      route.request().method() === 'POST'
        ? route.fulfill({
            status,
            json: {
              error: {
                code:
                  status === 413
                    ? 'PAYLOAD_TOO_LARGE'
                    : 'UNSUPPORTED_MEDIA_TYPE',
                message: `Error de subida ${status}`,
              },
            },
          })
        : route.fallback(),
    );
    await picker.locator('input[type=file]').setInputFiles({
      name: `error-${status}.png`,
      mimeType: 'image/png',
      buffer: Buffer.from(bytes),
    });
    await expect(picker.getByText(`Error de subida ${status}`)).toBeVisible({
      timeout: 30_000,
    });
    await page.unroute('**/api/admin/media');
  }
});

test('resalta una imagen del cuerpo que ya no existe', async ({
  newContext,
}) => {
  const editor = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const created = await editor.request.post('/api/admin/posts', {
    data: { title: 'T20 imagen ausente' },
  });
  const detail = (await created.json()) as { id: string } & Record<
    string,
    unknown
  >;
  const id = detail.id;
  const mediaId = '01900000-0000-7000-8000-000000000099';
  try {
    const page = await editor.newPage();
    await page.route(`**/api/admin/media/${mediaId}`, (route) =>
      route.fulfill({
        status: 404,
        json: { error: { code: 'NOT_FOUND', message: 'Imagen ausente' } },
      }),
    );
    await page.route(`**/api/admin/posts/${id}`, (route) =>
      route.request().method() === 'GET'
        ? route.fulfill({
            json: {
              ...detail,
              contentJson: {
                type: 'doc',
                content: [{ type: 'image', attrs: { mediaId } }],
              },
            },
          })
        : route.fulfill({
            status: 400,
            json: {
              error: {
                code: 'VALIDATION_ERROR',
                message: 'Una o más imágenes ya no existen en la biblioteca.',
                details: { mediaIds: [mediaId] },
              },
            },
          }),
    );
    await page.goto(`/admin/notas/${id}`);
    const main = page.getByRole('main');
    await expect(main.getByLabel('Título', { exact: true })).toBeVisible({
      timeout: 30_000,
    });
    await expect(
      main.locator(`[data-editor-media-id="${mediaId}"]`),
    ).toBeVisible({ timeout: 30_000 });
    await main.getByLabel('Resumen', { exact: true }).fill('Cambio');
    await main
      .getByRole('button', { name: 'Guardar', exact: true })
      .filter({ visible: true })
      .click();
    await expect(
      main.locator(`[data-editor-media-id="${mediaId}"]`),
    ).toHaveClass(/post-missing-media/, { timeout: 30_000 });
  } finally {
    expect(
      (await admin.request.delete(`/api/admin/posts/${id}`)).status(),
    ).toBe(204);
  }
});
