import { test, expect } from './fixtures/test';
import type { Page } from '@playwright/test';
test.setTimeout(60_000);
const item = (id: string, altText = '') => ({
  id,
  r2Key: id,
  thumbR2Key: id,
  url: '/media/demo',
  thumbUrl: '/media/demo',
  originalName: `${id}.jpg`,
  mimeType: 'image/jpeg',
  sizeBytes: 10,
  width: 100,
  height: 100,
  altText,
  credit: null,
  uploadedBy: null,
  createdAt: '2026-01-01T12:00:00.000Z',
  updatedAt: '2026-01-01T12:00:00.000Z',
});
async function setup(page: Page) {
  await page.route('**/api/admin/media**', (route) =>
    route.fulfill({
      json: {
        items: [item('primera'), item('segunda')],
        page: 1,
        pageSize: 20,
        total: 2,
      },
    }),
  );
  await page.goto('/dev/ui#t11');
  await expect(page.locator('#t11')).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Elegir varias imágenes' }).click();
  return page.getByRole('dialog', { name: 'Elegir imágenes' });
}
async function edit(page: Page, name: string, field: string, value: string) {
  const picker = page.getByRole('dialog', { name: 'Elegir imágenes' });
  await picker
    .getByRole('button', {
      name: `Editar texto alternativo y crédito de ${name}.jpg`,
    })
    .click();
  const dialog = page.getByRole('dialog', {
    name: 'Editar texto alternativo y crédito',
  });
  await dialog.getByLabel(field).fill(value);
  await dialog.getByRole('button', { name: 'Guardar' }).click();
  await expect(dialog).toBeHidden();
}
test('acumula avisos aunque se edite crédito y se cierre el selector', async ({
  page,
}) => {
  const picker = await setup(page);
  await page.route('**/api/admin/media/*', (route) => {
    const id = route.request().url().split('/').pop()!;
    const body = route.request().postDataJSON();
    return route.fulfill({
      json: {
        ...item(id),
        ...body,
        staleContent:
          id === 'primera'
            ? [{ type: 'post_content', id: 'nota', title: 'Nota pendiente' }]
            : [],
      },
    });
  });
  await edit(page, 'primera', 'Texto alternativo', 'Nueva descripción');
  await edit(page, 'segunda', 'Crédito', 'Crédito nuevo');
  await expect(picker.getByText('Nota pendiente')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#t11').getByText('Nota pendiente')).toBeVisible();
});
test('fallo en segunda tanda conserva pendientes y permite reintentar', async ({
  page,
}) => {
  const picker = await setup(page);
  const stale = Array.from({ length: 51 }, (_, i) => ({
    type: 'post_content',
    id: `id-${i}`,
    title: `Nota ${i}`,
  }));
  await page.route('**/api/admin/media/primera', (route) =>
    route.fulfill({ json: { ...item('primera', 'Alt'), staleContent: stale } }),
  );
  let calls = 0;
  await page.route('**/api/admin/posts/rerender', (route) => {
    calls++;
    const ids = route.request().postDataJSON().ids as string[];
    if (calls === 2)
      return route.fulfill({
        status: 500,
        json: {
          error: { code: 'INTERNAL_ERROR', message: 'Error de actualización' },
        },
      });
    return route.fulfill({
      json: {
        updated: ids.map((id) => ({
          id,
          updatedAt: '2026-01-01T00:00:00.000Z',
        })),
        skipped: [],
      },
    });
  });
  await edit(page, 'primera', 'Texto alternativo', 'Alt');
  await picker.getByRole('button', { name: 'Actualizar notas' }).click();
  await expect(
    picker.getByText(
      /Actualizadas: 50.*Omitidas: 0.*Sin confirmar o procesar: 1/,
    ),
  ).toBeVisible();
  await expect(picker.getByText('Error de actualización')).toBeVisible();
  await picker.getByRole('button', { name: 'Actualizar notas' }).click();
  await expect(
    picker.getByText(/Actualizadas: 1.*Sin confirmar o procesar: 0/),
  ).toBeVisible();
  expect(calls).toBe(3);
});
test('oculta la rejilla anterior durante carga y error; pestañas con flechas', async ({
  page,
}) => {
  const picker = await setup(page);
  let release!: () => void;
  const delayed = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/api/admin/media?**', async (route) => {
    await delayed;
    await route.fulfill({
      status: 500,
      json: { error: { code: 'INTERNAL_ERROR', message: 'No disponible' } },
    });
  });
  await picker.getByLabel('Buscar imágenes').fill('distinta');
  await expect(picker.getByRole('button', { name: /^primera/ })).toHaveCount(0);
  await expect(picker.getByText('Cargando imágenes…')).toBeVisible();
  release();
  await expect(picker.getByText('No disponible')).toBeVisible();
  await expect(picker.getByRole('button', { name: /^primera/ })).toHaveCount(0);
  const tab = picker.getByRole('tab', { name: 'Biblioteca' });
  await tab.focus();
  await page.keyboard.press('ArrowRight');
  await expect(picker.getByRole('tab', { name: 'Subir nueva' })).toBeFocused();
  await expect(picker.getByRole('tabpanel')).toContainText(
    'Seleccionar imágenes',
  );
});
test('nombre alternativo y Escape restauran el foco', async ({ page }) => {
  await page.route('**/api/admin/media**', (route) =>
    route.fulfill({
      json: {
        items: [{ ...item('sin'), originalName: null }],
        total: 1,
        page: 1,
        pageSize: 20,
      },
    }),
  );
  await page.goto('/dev/ui#t11');
  await expect(page.locator('#t11')).toBeVisible({ timeout: 30_000 });
  const trigger = page.getByRole('button', { name: 'Elegir varias imágenes' });
  await trigger.click();
  const picker = page.getByRole('dialog', { name: 'Elegir imágenes' });
  await expect(
    picker.getByRole('button', {
      name: /^Imagen sin nombre 1 de 1 \(subida el/,
    }),
  ).toBeVisible();
  const editButton = picker.getByRole('button', {
    name: /^Editar texto alternativo y crédito de Imagen sin nombre/,
  });
  await editButton.click();
  await page.keyboard.press('Escape');
  await expect(editButton).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});
test('PATCH 401 abre recuperación de sesión', async ({ page }) => {
  const picker = await setup(page);
  await page.route('**/api/admin/media/primera', (route) =>
    route.fulfill({
      status: 401,
      json: { error: { code: 'UNAUTHENTICATED', message: 'Sesión terminada' } },
    }),
  );
  await picker
    .getByRole('button', {
      name: 'Editar texto alternativo y crédito de primera.jpg',
    })
    .click();
  const dialog = page.getByRole('dialog', {
    name: 'Editar texto alternativo y crédito',
  });
  await dialog.getByLabel('Texto alternativo').fill('Pendiente');
  await dialog.getByRole('button', { name: 'Guardar' }).click();
  await expect(
    page.getByRole('dialog').getByText('Tu sesión expiró'),
  ).toBeVisible();
});
test('subida no confirmada avisa y no selecciona', async ({ page }) => {
  const picker = await setup(page);
  await page.route('**/api/admin/media', (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({ status: 201, json: { id: 'sin-confirmar' } })
      : route.fallback(),
  );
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
  await picker.locator('input[type=file]').setInputFiles({
    name: 'foto.png',
    mimeType: 'image/png',
    buffer: Buffer.from(bytes),
  });
  await expect(
    picker.getByText(/Algunas imágenes pudieron guardarse/),
  ).toBeVisible();
  await expect(picker.getByText('Imágenes seleccionadas: 0')).toBeVisible();
});

test('fallo de sitio no conserva el resultado anterior de notas', async ({
  page,
}) => {
  const picker = await setup(page);
  await page.route('**/api/admin/media/primera', (route) =>
    route.fulfill({
      json: {
        ...item('primera', 'Alt'),
        staleContent: [
          { type: 'post_content', id: 'nota', title: 'Nota publicada' },
          { type: 'settings_about_content', id: '1', title: 'Quiénes somos' },
        ],
      },
    }),
  );
  await page.route('**/api/admin/posts/rerender', (route) =>
    route.fulfill({ json: { updated: [], skipped: ['nota'] } }),
  );
  await page.route('**/api/admin/settings/rerender', (route) =>
    route.fulfill({
      status: 500,
      json: { error: { code: 'INTERNAL_ERROR', message: 'Falló el sitio' } },
    }),
  );
  await edit(page, 'primera', 'Texto alternativo', 'Alt');
  await picker.getByRole('button', { name: 'Actualizar notas' }).click();
  await expect(picker.getByText(/Omitidas: 1/)).toBeVisible();
  await picker
    .getByRole('button', { name: 'Actualizar textos del sitio' })
    .click();
  await expect(picker.getByText('Falló el sitio')).toBeVisible();
  await expect(picker.getByText(/Omitidas: 1/)).toHaveCount(0);
});

test('dos imágenes sin metadatos de la misma fecha tienen nombres distintos', async ({
  page,
}) => {
  await page.route('**/api/admin/media**', (route) =>
    route.fulfill({
      json: {
        items: [
          { ...item('id-primero'), originalName: null },
          { ...item('id-segundo'), originalName: null },
        ],
        total: 2,
        page: 1,
        pageSize: 20,
      },
    }),
  );
  await page.goto('/dev/ui#t11');
  await expect(page.locator('#t11')).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Elegir varias imágenes' }).click();
  const picker = page.getByRole('dialog', { name: 'Elegir imágenes' });
  for (const position of [1, 2]) {
    await expect(
      picker.getByRole('button', {
        name: new RegExp(`^Imagen sin nombre ${position} de 2`),
      }),
    ).toBeVisible();
    await expect(
      picker.getByRole('button', {
        name: new RegExp(
          `^Editar texto alternativo y crédito de Imagen sin nombre ${position} de 2`,
        ),
      }),
    ).toBeVisible();
  }
});
