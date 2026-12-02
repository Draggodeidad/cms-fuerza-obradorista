import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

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
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});
const first = item('primera');
test.setTimeout(60_000);
test.beforeEach(async ({ page }, testInfo) => {
  await page.route('**/api/admin/media**', async (route) => {
    const req = route.request();
    if (req.method() === 'PATCH')
      return route.fulfill({
        json: {
          ...first,
          ...req.postDataJSON(),
          staleContent: [
            { type: 'post_content', id: 'nota', title: 'Nota publicada' },
            { type: 'settings_about_content', id: '1', title: 'Quiénes somos' },
          ],
        },
      });
    const q = new URL(req.url()).searchParams.get('q');
    return route.fulfill({
      json: {
        items: q ? [] : [first, item('segunda', 'Descripción')],
        page: 1,
        pageSize: 20,
        total: q ? 0 : 2,
      },
    });
  });
  await page.route('**/api/admin/posts/rerender', (route) =>
    route.fulfill({ json: { updated: [], skipped: [{ id: 'nota' }] } }),
  );
  await page.route('**/api/admin/settings/rerender', (route) =>
    route.fulfill({ json: {} }),
  );
  const editor = testInfo.title.includes('editor ve aviso');
  await page.goto(editor ? '/dev/ui?t11-editor#t11' : '/dev/ui#t11');
  await expect(page.locator('#t11')).toBeVisible({ timeout: 30_000 });
  if (editor)
    await expect(page.locator('#t11 section')).toHaveAttribute(
      'data-role',
      'editor',
    );
  if (editor)
    await expect(page.locator('#t11 section')).toHaveAttribute(
      'data-role-ready',
      'true',
    );
});
test('portada exige alt, guarda metadatos y permite actualizar contenido @axe', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Elegir portada' }).click();
  const dialog = page.getByRole('dialog', { name: 'Elegir imágenes' });
  await dialog.getByRole('button', { name: /^primera\.jpg/ }).click();
  await dialog.getByRole('button', { name: 'Confirmar selección' }).click();
  await expect(dialog.getByText(/Agrega texto alternativo/)).toBeVisible();
  await dialog
    .getByRole('button', {
      name: 'Editar texto alternativo y crédito: primera.jpg',
    })
    .click();
  const edit = page.getByRole('dialog', {
    name: 'Editar texto alternativo y crédito',
  });
  await edit.getByLabel('Texto alternativo').fill('Una reunión');
  await edit.getByLabel('Crédito').fill('Equipo');
  await edit.getByRole('button', { name: 'Guardar' }).click();
  await expect(dialog.getByText('Contenido por actualizar')).toBeVisible();
  await dialog.getByRole('button', { name: 'Actualizar notas' }).click();
  await expect(dialog.getByText(/Omitidas: 1/)).toBeVisible();
  await dialog
    .getByRole('button', { name: 'Actualizar textos del sitio' })
    .click();
  await expectNoAxeViolations(page);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await dialog.getByRole('button', { name: 'Confirmar selección' }).click();
  await expect(page.locator('#t11')).toContainText('primera.jpg');
});
test('selección múltiple y búsqueda sin resultados', async ({ page }) => {
  await page.getByRole('button', { name: 'Elegir varias imágenes' }).click();
  const dialog = page.getByRole('dialog', { name: 'Elegir imágenes' });
  await dialog.getByRole('button', { name: /^primera\.jpg/ }).click();
  await dialog.getByRole('button', { name: /^segunda\.jpg/ }).click();
  await expect(dialog.getByText('Imágenes seleccionadas: 2')).toBeVisible();
  await dialog.getByLabel('Buscar imágenes').fill('nada');
  await expect(
    dialog.getByText('No hay resultados para esta búsqueda.'),
  ).toBeVisible();
  await dialog.getByRole('button', { name: 'Confirmar selección' }).click();
  await expect(page.locator('#t11')).toContainText('segunda.jpg');
});

test('exclusiones, teclado y objetivos táctiles', async ({ page }) => {
  await page.goto('/dev/ui?t11-exclude#t11');
  await expect(page.locator('#t11')).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Elegir varias imágenes' }).click();
  const dialog = page.getByRole('dialog', { name: 'Elegir imágenes' });
  await expect(
    dialog.getByRole('button', { name: /^segunda\.jpg/ }),
  ).toBeDisabled();
  const firstButton = dialog.getByRole('button', {
    name: /^primera\.jpg/,
  });
  await firstButton.focus();
  await page.keyboard.press('Space');
  await expect(firstButton).toHaveAttribute('aria-pressed', 'true');
  const boxes = await dialog.getByRole('button').evaluateAll((buttons) =>
    buttons
      .filter((button) => !button.hasAttribute('disabled'))
      .map((button) => {
        const element = button as HTMLElement;
        return [element.offsetWidth, element.offsetHeight];
      }),
  );
  expect(boxes.every(([width, height]) => width >= 44 && height >= 44)).toBe(
    true,
  );
});

test('conflicto conserva el mensaje y recarga el medio', async ({ page }) => {
  await page.route('**/api/admin/media/primera**', (route) => {
    if (route.request().method() === 'PATCH')
      return route.fulfill({
        status: 409,
        json: {
          error: {
            code: 'EDIT_CONFLICT',
            message: 'Otra persona cambió esta imagen.',
          },
        },
      });
    return route.fulfill({ json: item('primera', 'Texto actualizado') });
  });
  await page.getByRole('button', { name: 'Elegir portada' }).click();
  const picker = page.getByRole('dialog', { name: 'Elegir imágenes' });
  await picker.getByRole('button', { name: /^primera\.jpg/ }).click();
  await picker
    .getByRole('button', {
      name: 'Editar texto alternativo y crédito: primera.jpg',
    })
    .click();
  const edit = page.getByRole('dialog', {
    name: 'Editar texto alternativo y crédito',
  });
  await edit.getByLabel('Texto alternativo').fill('Mi descripción');
  await edit.getByRole('button', { name: 'Guardar' }).click();
  await expect(
    page.getByText('Otra persona cambió esta imagen.'),
  ).toBeVisible();
  await page.getByRole('button', { name: /Recargar/ }).click();
  await picker.getByRole('button', { name: 'Confirmar selección' }).click();
  await expect(page.locator('#t11')).toContainText('primera.jpg');
});

test('la imagen subida queda seleccionada', async ({ page }) => {
  await page.route('**/api/admin/media', (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({
          status: 201,
          json: item('subida', 'Texto alternativo'),
        })
      : route.fallback(),
  );
  await page.getByRole('button', { name: 'Elegir varias imágenes' }).click();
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
  await picker.locator('input[type=file]').setInputFiles({
    name: 'imagen.png',
    mimeType: 'image/png',
    buffer: Buffer.from(bytes),
  });
  await expect(picker.getByText('Imágenes seleccionadas: 1')).toBeVisible({
    timeout: 30_000,
  });
  await picker.getByRole('button', { name: 'Confirmar selección' }).click();
  await expect(page.locator('#t11')).toContainText('subida.jpg');
});

test('editor ve aviso para solicitar actualización del sitio', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Elegir portada' }).click();
  const picker = page.getByRole('dialog', { name: 'Elegir imágenes' });
  await picker
    .getByRole('button', {
      name: 'Editar texto alternativo y crédito de primera.jpg',
      exact: true,
    })
    .first()
    .click();
  const edit = page.getByRole('dialog', {
    name: 'Editar texto alternativo y crédito',
  });
  await edit.getByLabel('Texto alternativo').fill('Nueva descripción');
  await edit.getByRole('button', { name: 'Guardar' }).click();
  await expect(
    picker.getByText(/Pide a una persona administradora/),
  ).toBeVisible();
  await expect(
    picker.getByRole('button', { name: 'Actualizar textos del sitio' }),
  ).toHaveCount(0);
});
