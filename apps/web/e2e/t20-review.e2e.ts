import { test, expect } from './fixtures/test';

for (const action of ['archive', 'unpublish', 'restore'] as const) {
  test(`conserva título al cambiar estado: ${action}`, async ({
    newContext,
    isMobile,
  }) => {
    const editor = await newContext({
      storageState: 'e2e/.auth/editor.json',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
    const media = (await (
      await editor.request.get('/api/admin/media?page=1&pageSize=50')
    ).json()) as { items: { id: string; altText: string }[] };
    const cover = media.items.find((item) => item.altText.trim())!;
    const created = await editor.request.post('/api/admin/posts', {
      data: {
        title: 'T20 transición',
        excerpt: 'Resumen',
        coverMediaId: cover.id,
      },
    });
    const { id } = (await created.json()) as { id: string };
    try {
      if (action === 'unpublish')
        expect(
          (
            await editor.request.post(`/api/admin/posts/${id}/publish`, {
              data: {},
            })
          ).status(),
        ).toBe(200);
      if (action === 'restore')
        expect(
          (
            await editor.request.post(`/api/admin/posts/${id}/archive`, {
              data: {},
            })
          ).status(),
        ).toBe(200);
      const page = await editor.newPage();
      await page.goto(`/admin/notas/${id}`);
      const main = page.getByRole('main');
      const title = main.getByLabel('Título', { exact: true });
      await expect(title).toBeVisible({ timeout: 30_000 });
      const updated = `T20 cambiado ${action}`;
      await title.fill(updated);
      if (isMobile)
        await main
          .getByRole('button', { name: 'Detalles', exact: true })
          .click();
      const panel = isMobile
        ? page.getByRole('dialog', { name: 'Detalles' })
        : main.locator('aside');
      const name =
        action === 'archive'
          ? 'Archivar'
          : action === 'unpublish'
            ? 'Retirar de publicación'
            : 'Restaurar a borrador';
      await panel.getByRole('button', { name, exact: true }).click();
      if (action === 'archive') {
        const confirmation = page.getByRole('alertdialog');
        await confirmation.getByLabel(/Nombre exacto/).fill(updated);
        await confirmation.getByRole('button', { name }).click();
      } else if (action === 'unpublish')
        await page
          .getByRole('alertdialog')
          .getByRole('button', { name })
          .click();
      await expect(
        panel.getByText(action === 'archive' ? 'Archivada' : 'Borrador', {
          exact: true,
        }),
      ).toBeVisible({ timeout: 30_000 });
      if (isMobile) await page.keyboard.press('Escape');
      await expect(title).toHaveValue(updated);
      expect(
        await (await editor.request.get(`/api/admin/posts/${id}`)).json(),
      ).toMatchObject({ title: updated });
    } finally {
      expect(
        (await admin.request.delete(`/api/admin/posts/${id}`)).status(),
      ).toBe(204);
    }
  });
}

for (const kind of ['category-path', 'category-fields', 'cover'] as const) {
  test(`enfoca y muestra error ${kind}`, async ({ newContext, isMobile }) => {
    const editor = await newContext({
      storageState: 'e2e/.auth/editor.json',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
    const media = (await (
      await editor.request.get('/api/admin/media?page=1&pageSize=50')
    ).json()) as { items: { id: string; altText: string }[] };
    const cover = media.items.find((item) => item.altText.trim())!;
    const { id } = (await (
      await editor.request.post('/api/admin/posts', {
        data: { title: 'T20 error', coverMediaId: cover.id },
      })
    ).json()) as { id: string };
    try {
      const page = await editor.newPage();
      await page.route(`**/api/admin/posts/${id}`, (route) =>
        route.request().method() === 'PATCH'
          ? route.fulfill({
              status: 400,
              json: {
                error: {
                  code: 'VALIDATION_ERROR',
                  message: 'Revisa los datos.',
                  details:
                    kind === 'cover'
                      ? { mediaIds: [cover.id] }
                      : kind === 'category-path'
                        ? [
                            {
                              path: ['categoryId'],
                              message: 'Selecciona una categoría existente.',
                            },
                          ]
                        : { fields: ['categoryId'] },
                },
              },
            })
          : route.continue(),
      );
      await page.goto(`/admin/notas/${id}`);
      const main = page.getByRole('main');
      const title = main.getByLabel('Título', { exact: true });
      await expect(title).toBeVisible({ timeout: 30_000 });
      await title.fill('T20 error modificado');
      await main
        .getByRole('button', { name: 'Guardar', exact: true })
        .filter({ visible: true })
        .click();
      const panel = isMobile
        ? page.getByRole('dialog', { name: 'Detalles' })
        : main.locator('aside');
      const control =
        kind === 'cover'
          ? panel.getByRole('button', { name: 'Cambiar portada' })
          : panel.getByRole('combobox', { name: 'Categoría' });
      await expect(control).toBeFocused({ timeout: 30_000 });
      await expect(control).toHaveAttribute('aria-invalid', 'true');
      if (kind === 'cover')
        await expect(
          panel.getByText(
            'Esta imagen ya no existe en la biblioteca. Elige otra.',
          ),
        ).toBeVisible();
    } finally {
      expect(
        (await admin.request.delete(`/api/admin/posts/${id}`)).status(),
      ).toBe(204);
    }
  });
}

test('al archivar con cambios muestra un solo aviso de éxito', async ({
  newContext,
  isMobile,
}) => {
  const editor = await newContext({
    storageState: 'e2e/.auth/editor.json',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const created = await editor.request.post('/api/admin/posts', {
    data: { title: 'T20 aviso' },
  });
  const { id } = (await created.json()) as { id: string };
  try {
    const page = await editor.newPage();
    await page.goto(`/admin/notas/${id}`);
    const main = page.getByRole('main');
    const title = main.getByLabel('Título', { exact: true });
    await expect(title).toBeVisible({ timeout: 30_000 });
    await title.fill('T20 aviso editado');
    if (isMobile)
      await main.getByRole('button', { name: 'Detalles', exact: true }).click();
    const panel = isMobile
      ? page.getByRole('dialog', { name: 'Detalles' })
      : main.locator('aside');
    await panel.getByRole('button', { name: 'Archivar', exact: true }).click();
    const confirm = page.getByRole('alertdialog');
    await confirm.getByLabel(/Nombre exacto/).fill('T20 aviso editado');
    await confirm.getByRole('button', { name: 'Archivar' }).click();
    const toasts = page
      .getByRole('region', { name: /Notificaciones/ })
      .locator('[data-sonner-toast]');
    await expect(toasts).toHaveCount(1, { timeout: 30_000 });
    await expect(toasts).toContainText('Nota archivada.');
    await expect(panel.getByText('Archivada', { exact: true })).toBeVisible({
      timeout: 30_000,
    });
    await expect(toasts).toHaveCount(1);
  } finally {
    expect(
      (await admin.request.delete(`/api/admin/posts/${id}`)).status(),
    ).toBe(204);
  }
});

test('tras fallar transición conserva versión guardada y permite otro guardado', async ({
  newContext,
  isMobile,
}) => {
  const editor = await newContext({
    storageState: 'e2e/.auth/editor.json',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const created = await editor.request.post('/api/admin/posts', {
    data: { title: 'T20 fallo transición' },
  });
  const { id } = (await created.json()) as { id: string };
  try {
    expect(
      (
        await editor.request.post(`/api/admin/posts/${id}/archive`, {
          data: {},
        })
      ).status(),
    ).toBe(200);
    const page = await editor.newPage();
    await page.route(`**/api/admin/posts/${id}/restore`, (route) =>
      route.fulfill({
        status: 500,
        json: {
          error: {
            code: 'INTERNAL_ERROR',
            message: 'No se pudo restaurar la nota.',
          },
        },
      }),
    );
    await page.goto(`/admin/notas/${id}`);
    const main = page.getByRole('main');
    const title = main.getByLabel('Título', { exact: true });
    await expect(title).toBeVisible({ timeout: 30_000 });
    await title.fill('T20 guardado previo');
    if (isMobile)
      await main.getByRole('button', { name: 'Detalles', exact: true }).click();
    const panel = isMobile
      ? page.getByRole('dialog', { name: 'Detalles' })
      : main.locator('aside');
    await panel
      .getByRole('button', { name: 'Restaurar a borrador', exact: true })
      .click();
    await expect(panel.getByText('No se pudo restaurar la nota.')).toBeVisible({
      timeout: 30_000,
    });
    await expect(
      main.getByText('Guardando…').filter({ visible: true }),
    ).toHaveCount(0);
    expect(
      await (await editor.request.get(`/api/admin/posts/${id}`)).json(),
    ).toMatchObject({ title: 'T20 guardado previo', status: 'archived' });
    if (isMobile) await page.keyboard.press('Escape');
    await expect(title).toHaveValue('T20 guardado previo');
    await title.fill('T20 segunda edición');
    await main
      .getByRole('button', { name: 'Guardar', exact: true })
      .filter({ visible: true })
      .click();
    await expect(
      page
        .getByRole('region', { name: /Notificaciones/ })
        .getByText('Cambios guardados.'),
    ).toBeVisible({ timeout: 30_000 });
    expect(
      await (await editor.request.get(`/api/admin/posts/${id}`)).json(),
    ).toMatchObject({ title: 'T20 segunda edición' });
    await expect(
      page.getByRole('dialog', { name: 'Hay cambios más recientes' }),
    ).toHaveCount(0);
  } finally {
    expect(
      (await admin.request.delete(`/api/admin/posts/${id}`)).status(),
    ).toBe(204);
  }
});
