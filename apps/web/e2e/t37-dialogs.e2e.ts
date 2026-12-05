import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

for (const [path, button, title] of [
  ['/admin/galeria', 'Nuevo álbum', 'Nuevo álbum'],
  ['/admin/redes', 'Agregar red', 'Agregar red'],
  ['/admin/usuarios', 'Nueva cuenta', 'Nueva cuenta'],
  ['/admin/medios', 'Subir imágenes', 'Subir imágenes'],
] as const) {
  test(`${title} @axe @teclado`, async ({ newContext, isMobile }) => {
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    await page.goto(path);
    const trigger = page.getByRole('button', { name: button, exact: true });
    await expect(trigger).toBeVisible({ timeout: 30_000 });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: title });
    await expect(dialog).toBeVisible();
    await expectNoAxeViolations(page);
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab');
      expect(
        await dialog.evaluate((element) =>
          element.contains(document.activeElement),
        ),
      ).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}

test('selector de portada y confirmación de sesiones @axe @teclado', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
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
  await expect(picker).toBeVisible();
  await expectNoAxeViolations(page);
  await page.keyboard.press('Escape');
  await expect(picker).toBeHidden();
  if (isMobile) await page.keyboard.press('Escape');
  await page.goto('/admin/cuenta');
  const trigger = page.getByRole('button', {
    name: 'Cerrar las demás sesiones',
  });
  await expect(trigger).toBeVisible({ timeout: 30_000 });
  await trigger.click();
  const confirm = page.getByRole('alertdialog');
  await expect(confirm).toBeVisible();
  await expectNoAxeViolations(page);
  await page.keyboard.press('Escape');
  await expect(confirm).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('detalle de imagen @axe @teclado', async ({ newContext, isMobile }) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const response = await context.request.get(
    '/api/admin/media?page=1&pageSize=20&q=demo-foto-01.png',
  );
  const data = (await response.json()) as {
    items: { id: string; originalName: string }[];
  };
  const item = data.items.find(
    (entry) => entry.originalName === 'demo-foto-01.png',
  );
  expect(item).toBeDefined();
  const page = await context.newPage();
  await page.goto(`/admin/medios?media=${item!.id}`);
  const dialog = page.getByRole('dialog', { name: 'Detalle de imagen' });
  await expect(dialog.getByText('demo-foto-01.png')).toBeVisible({
    timeout: 30_000,
  });
  await expectNoAxeViolations(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('diálogos de enlace y publicación del editor @axe @teclado', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  await page.goto('/admin/notas/nueva');
  const main = page.getByRole('main');
  const content = main.getByRole('textbox', { name: 'Contenido' });
  await expect(content).toBeVisible({ timeout: 30_000 });
  for (const [buttonName, dialogName] of [
    ['Enlace', 'Insertar enlace'],
    ['Insertar publicación', 'Insertar publicación'],
  ] as const) {
    await content.focus();
    const trigger = main.getByRole('button', { name: buttonName, exact: true });
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: dialogName });
    await expect(dialog).toBeVisible();
    await expectNoAxeViolations(page);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  }
});

test('navegación y filtros móviles @axe @teclado', async ({
  newContext,
  isMobile,
}) => {
  test.skip(!isMobile, 'Las hojas se muestran en la disposición móvil.');
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    viewport: { width: 375, height: 812 },
  });
  const page = await context.newPage();
  await page.goto('/admin');
  const menu = page.getByRole('button', { name: 'Abrir menú' });
  await expect(menu).toBeVisible({ timeout: 30_000 });
  await menu.click();
  const navigation = page.getByRole('dialog');
  await expect(navigation).toBeVisible();
  await expectNoAxeViolations(page);
  await page.keyboard.press('Escape');
  await expect(navigation).toBeHidden();
  await expect(menu).toBeFocused();
  for (const path of [
    '/admin/notas',
    '/admin/galeria',
    '/admin/usuarios',
    '/admin/bitacora',
  ]) {
    await page.goto(path);
    const trigger = page
      .getByRole('main')
      .getByRole('button', { name: /Filtros/ });
    await expect(trigger).toBeVisible({ timeout: 30_000 });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Filtros', exact: true });
    await expect(dialog).toBeVisible();
    await expectNoAxeViolations(page);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  }
});

test('edición de metadatos desde selector de portada @axe @teclado', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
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
  const search = picker.getByLabel('Buscar imágenes');
  await search.fill('demo-foto-01.png');
  const edit = picker.getByRole('button', {
    name: /Editar texto alternativo y crédito.*demo-foto-01\.png/,
  });
  await expect(edit).toBeVisible({ timeout: 30_000 });
  await edit.click();
  const dialog = page.getByRole('dialog', {
    name: 'Editar texto alternativo y crédito',
  });
  await expect(dialog).toBeVisible();
  await expectNoAxeViolations(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('confirmación de salida de datos del sitio @axe @teclado', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  await page.goto('/admin/sitio');
  const main = page.getByRole('main');
  const name = main.getByLabel('Nombre del sitio');
  await expect(name).toBeVisible({ timeout: 30_000 });
  await name.fill('Cambio temporal T37');
  if (isMobile) await page.getByRole('button', { name: 'Abrir menú' }).click();
  await page
    .getByRole('navigation', { name: 'Navegación del panel' })
    .getByRole('link', { name: 'Inicio', exact: true })
    .click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog.getByText('¿Salir sin guardar?')).toBeVisible();
  await expectNoAxeViolations(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(name).toHaveValue('Cambio temporal T37');
});
