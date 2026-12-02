import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

test.beforeEach(async ({ page }) => {
  await page.route('**/api/demo/editorial/**', async (route) => {
    await route.fulfill({ json: { status: 'published' } });
  });
  await page.goto('/dev/ui');
  await expect(page.locator('#t14-title')).toBeVisible({ timeout: 30_000 });
});

test('estados, requisitos y dirección @axe', async ({ page }) => {
  const area = page.locator('#t14');
  await expect(
    area.getByText('Borrador', { exact: true }).last(),
  ).toBeVisible();
  await area.getByRole('button', { name: 'Publicar', exact: true }).click();
  await expect(
    area.getByRole('button', { name: 'Retirar de publicación' }),
  ).toBeVisible();
  await area.getByRole('button', { name: 'Archivar' }).click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog.getByRole('button', { name: 'Archivar' })).toBeDisabled();
  await dialog.locator('#destructive-name').fill('Asamblea comunitaria');
  await expect(dialog.getByRole('button', { name: 'Archivar' })).toBeEnabled();
  await page.keyboard.press('Escape');
  const slug = area.getByLabel('Dirección de la nota');
  await slug.fill('Mala dirección');
  await expect(slug).toHaveAttribute('aria-invalid', 'true');
  await area.getByRole('button', { name: 'Generar del título' }).click();
  await expect(slug).toHaveValue('asamblea-comunitaria');
  await area.getByLabel('Error de dirección').check();
  await expect(area.getByText('La dirección ya está ocupada.')).toBeVisible();
  await expectNoAxeViolations(page);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  const sizes = await area
    .locator('button:visible:not(:disabled):not([role="checkbox"]), a:visible')
    .evaluateAll((items) =>
      items.map((item) => {
        item.scrollIntoView();
        const box = item.getBoundingClientRect();
        return [box.width, box.height];
      }),
    );
  expect(sizes.every(([w, h]) => (w ?? 0) >= 44 && (h ?? 0) >= 44)).toBe(true);
});

test('acciones válidas y mensajes de concurrencia', async ({ page }) => {
  const area = page.locator('#t14');
  const state = area.getByRole('combobox', { name: 'Estado' });
  await area.getByRole('combobox', { name: 'Tipo' }).selectOption('album');
  await state.selectOption('archived');
  await expect(
    area.getByText('Archivado', { exact: true }).last(),
  ).toBeVisible();
  await expect(
    area.getByRole('button', { name: 'Restaurar a borrador' }),
  ).toBeVisible();
  await expect(area.getByRole('button', { name: 'Archivar' })).toHaveCount(0);
  await state.selectOption('draft');
  await page.route('**/api/demo/editorial/publish', async (route) => {
    await route.fulfill({
      status: 409,
      json: {
        error: {
          code: 'INVALID_TRANSITION',
          message: 'El estado cambió en el servidor.',
        },
      },
    });
  });
  await area.getByRole('button', { name: 'Publicar' }).click();
  await expect(
    area.getByText('El estado cambió en el servidor.'),
  ).toBeVisible();
  await page.route('**/api/demo/editorial/publish', async (route) => {
    await route.fulfill({
      status: 409,
      json: {
        error: {
          code: 'EDIT_CONFLICT',
          message: 'Otra persona editó el álbum.',
        },
      },
    });
  });
  await area.getByRole('button', { name: 'Publicar' }).click();
  await expect(
    page.getByRole('dialog').getByText('Otra persona editó el álbum.'),
  ).toBeVisible();
});

test('requisitos del servidor llevan a cada destino y se resuelven', async ({
  page,
}) => {
  const area = page.locator('#t14');
  await expect(
    area.getByRole('status', { name: 'Antes de publicar' }),
  ).toHaveCount(0);
  await page.route('**/api/demo/editorial/publish', async (route) => {
    await route.fulfill({
      status: 400,
      json: {
        error: {
          code: 'PUBLISH_REQUIREMENTS',
          message: 'Completa los requisitos',
          details: {
            missing: [
              { field: 'title' },
              { field: 'contentJson.images.altText', mediaId: '2' },
            ],
          },
        },
      },
    });
  });
  await area.getByRole('button', { name: 'Publicar', exact: true }).click();
  await expect(
    area.getByRole('heading', { name: 'Antes de publicar' }),
  ).toBeFocused();
  await area.getByRole('link', { name: 'Agrega un título' }).click();
  await expect(area.locator('input[id="t14-field-title"]')).toBeFocused();
  await area.locator('input[id="t14-field-title"]').fill('Título');
  await area
    .getByRole('link', { name: 'Agrega texto alternativo a la imagen' })
    .click();
  await expect(
    area.locator('#t14-field-contentJson-images-altText-2'),
  ).toBeFocused();
  await area.locator('#t14-field-contentJson-images-altText-2').fill('Imagen');
  await expect(
    area.getByRole('heading', { name: 'Antes de publicar' }),
  ).toHaveCount(0);
});

test('requisitos de álbum y publicación exitosa', async ({ page }) => {
  const area = page.locator('#t14');
  await area.getByRole('combobox', { name: 'Tipo' }).selectOption('album');
  await page.route('**/api/demo/editorial/publish', async (route) => {
    await route.fulfill({
      status: 400,
      json: {
        error: {
          code: 'PUBLISH_REQUIREMENTS',
          message: 'Falta texto',
          details: { missing: [{ field: 'altText', mediaId: '3' }] },
        },
      },
    });
  });
  await area.getByRole('button', { name: 'Publicar', exact: true }).click();
  await area
    .getByRole('link', { name: 'Agrega texto alternativo a la foto' })
    .click();
  await expect(area.locator('#t14-field-altText-3')).toBeFocused();
  await page.route('**/api/demo/editorial/publish', async (route) => {
    await route.fulfill({ json: { status: 'published' } });
  });
  await area.getByRole('button', { name: 'Publicar', exact: true }).click();
  await expect(
    area.getByRole('heading', { name: 'Antes de publicar' }),
  ).toHaveCount(0);
});

for (const width of [375, 1280]) {
  test(`dirección muestra borde inválido y foco completo a ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    const slug = page.locator('#t14-slug');
    const control = slug.locator('..');
    await slug.fill('Dirección inválida');
    await expect(control).toHaveCSS('border-color', 'rgb(179, 38, 30)');
    await page.locator('#t14-field-contentJson-images-altText-2').focus();
    await page.keyboard.press('Tab');
    await expect(slug).toBeFocused();
    await expect(control).toHaveCSS('outline-color', 'rgb(31, 79, 209)');
    await expect(control).toHaveCSS('outline-width', '2px');
    await expect(control).toHaveCSS('outline-offset', '2px');
    await expect(slug).toHaveCSS('outline-style', 'none');
  });
}
