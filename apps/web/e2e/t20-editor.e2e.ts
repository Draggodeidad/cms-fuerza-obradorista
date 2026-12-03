import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

test('crea, edita y detecta un conflicto real @axe', async ({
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
  const page = await editor.newPage();
  page.setDefaultTimeout(10_000);
  let id = '';
  try {
    await page.goto('/admin/notas/nueva');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { name: 'Nueva nota' })).toBeVisible(
      { timeout: 30_000 },
    );
    await main
      .getByLabel('Título', { exact: true })
      .fill(`T20 ${crypto.randomUUID()}`);
    await main.getByLabel('Resumen', { exact: true }).fill('Resumen de prueba');
    await main
      .getByRole('button', { name: 'Guardar', exact: true })
      .filter({ visible: true })
      .click();
    await expect(page).toHaveURL(/\/admin\/notas\/[0-9a-f-]+$/, {
      timeout: 30_000,
    });
    id = page.url().split('/').pop()!;
    await expect(
      main.getByRole('heading', { name: 'Editar nota' }),
    ).toBeVisible({ timeout: 30_000 });
    await expectNoAxeViolations(page);
    const second = await newContext({ storageState: 'e2e/.auth/editor.json' });
    const other = await second.newPage();
    other.setDefaultTimeout(10_000);
    await other.goto(`/admin/notas/${id}`);
    await expect(
      other.getByRole('main').getByLabel('Título', { exact: true }),
    ).toBeVisible({
      timeout: 30_000,
    });
    await other
      .getByRole('main')
      .getByLabel('Resumen', { exact: true })
      .fill('Otra versión');
    await other
      .getByRole('main')
      .getByRole('button', { name: 'Guardar', exact: true })
      .filter({ visible: true })
      .click();
    await expect(other.getByText('Cambios guardados.')).toBeVisible({
      timeout: 30_000,
    });
    await main.getByLabel('Resumen', { exact: true }).fill('Mi versión');
    await main
      .getByRole('button', { name: 'Guardar', exact: true })
      .filter({ visible: true })
      .click();
    const dialog = page.getByRole('dialog', {
      name: 'Hay cambios más recientes',
    });
    await expect(dialog).toBeVisible({ timeout: 30_000 });
    await expectNoAxeViolations(page);
    await expect(
      dialog.getByRole('button', { name: 'Copiar mis cambios' }),
    ).toBeVisible();
    await dialog.getByRole('button', { name: 'Recargar' }).click();
    await expect(main.getByLabel('Resumen', { exact: true })).toHaveValue(
      'Otra versión',
      {
        timeout: 30_000,
      },
    );
    if (isMobile) {
      await main.getByRole('button', { name: 'Detalles', exact: true }).click();
      await expect(
        page.getByRole('dialog').getByLabel('Categoría'),
      ).toBeVisible();
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
      ).toBe(true);
    }
  } finally {
    if (id)
      expect(
        (await admin.request.delete(`/api/admin/posts/${id}`)).status(),
      ).toBe(204);
  }
});

test('recupera respaldo y conserva texto ante sesión expirada', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.goto('/admin/notas/nueva');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Nueva nota' })).toBeVisible({
    timeout: 30_000,
  });
  await main.getByLabel('Título', { exact: true }).fill('Respaldo T20');
  await expect
    .poll(
      () =>
        page.evaluate(() =>
          Object.keys(localStorage).some((key) => key.startsWith('fo:draft:')),
        ),
      { timeout: 10_000 },
    )
    .toBe(true);
  await page.reload();
  await expect(
    main.getByRole('button', { name: 'Recuperar la versión local' }),
  ).toBeVisible({ timeout: 30_000 });
  await main
    .getByRole('button', { name: 'Recuperar la versión local' })
    .click();
  await expect(main.getByLabel('Título', { exact: true })).toHaveValue(
    'Respaldo T20',
  );
  await page.route('**/api/admin/posts', (route) =>
    route.fulfill({
      status: 401,
      json: { error: { code: 'UNAUTHENTICATED', message: 'Sesión expirada' } },
    }),
  );
  await main
    .getByRole('button', { name: 'Guardar', exact: true })
    .filter({ visible: true })
    .click();
  await expect(
    page.getByRole('dialog', { name: 'Tu sesión expiró' }),
  ).toBeVisible({ timeout: 30_000 });
  await expectNoAxeViolations(page);
  await expect(main.getByLabel('Título', { exact: true })).toHaveValue(
    'Respaldo T20',
  );
});

test('barra de guardar y herramientas respetan el teclado móvil', async ({
  newContext,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/editor.json',
    viewport: { width: 375, height: 812 },
  });
  const page = await context.newPage();
  await page.goto('/admin/notas/nueva');
  const main = page.getByRole('main');
  const editor = main.getByRole('textbox', { name: 'Contenido' });
  await expect(editor).toBeVisible({ timeout: 30_000 });
  await editor.focus();
  await page.evaluate(() => {
    const viewport = window.visualViewport!;
    Object.defineProperty(viewport, 'height', {
      configurable: true,
      value: window.innerHeight - 200,
    });
    viewport.dispatchEvent(new Event('resize'));
  });
  const toolbar = main.getByRole('toolbar', {
    name: 'Herramientas de formato',
  });
  const save = main.locator('.save-bar');
  await expect(toolbar).toBeVisible();
  await expect
    .poll(async () => {
      const tools = await toolbar.boundingBox();
      const bar = await save.boundingBox();
      return (
        !!tools &&
        !!bar &&
        tools.y + tools.height <= bar.y + 1 &&
        bar.y + bar.height <= 613
      );
    })
    .toBe(true);
});
