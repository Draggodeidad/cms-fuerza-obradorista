import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

test('salto, foco visible y visor con Escape @teclado @axe', async ({
  page,
}) => {
  await page.goto('/galeria/album-demo-1');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Saltar al contenido' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#contenido$/);
  const trigger = page.getByRole('button', { name: /Abrir foto 1 de/ });
  await expect(trigger).toBeEnabled();
  await trigger.focus();
  await expect(trigger).toBeFocused();
  const outline = await trigger.evaluate((element) => {
    const style = getComputedStyle(element);
    return { outline: style.outlineStyle, shadow: style.boxShadow };
  });
  expect(outline.outline !== 'none' || outline.shadow !== 'none').toBe(true);
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Visor de fotos' });
  await expect(dialog).toBeVisible();
  await expectNoAxeViolations(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('crear álbum abre y cierra el diálogo con teclado @teclado @axe', async ({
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
  await page.goto('/admin/galeria');
  const trigger = page.getByRole('button', { name: 'Nuevo álbum' });
  await expect(trigger).toBeVisible({ timeout: 30_000 });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Nuevo álbum' });
  await expect(dialog).toBeVisible();
  await expectNoAxeViolations(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

for (const path of [
  '/',
  '/notas',
  '/notas/actividad-demo-1-actualizada',
  '/galeria',
  '/galeria/album-demo-1',
  '/aviso-de-privacidad',
]) {
  test(`salto al contenido en ${path} @teclado`, async ({ page }) => {
    await page.goto(path, { timeout: 30_000 });
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Saltar al contenido' });
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#contenido$/);
    await expect(page.locator('#contenido')).toBeVisible();
  });
}

test('crear y editar una red usando solo teclado @teclado', async ({
  newContext,
  isMobile,
}) => {
  test.setTimeout(90_000);
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  const label = `T37 teclado ${crypto.randomUUID()}`;
  const editedUrl = `https://example.test/${crypto.randomUUID()}`;
  let id = '';
  async function tabTo(
    target: import('@playwright/test').Locator,
  ): Promise<void> {
    for (let count = 0; count < 100; count++) {
      if (
        await target.evaluate((element) => element === document.activeElement)
      )
        return;
      await page.keyboard.press('Tab');
    }
    throw new Error('No se alcanzó el control con Tab.');
  }
  try {
    await page.goto('/admin/redes');
    const trigger = page.getByRole('button', { name: 'Agregar red' });
    await expect(trigger).toBeVisible({ timeout: 30_000 });
    await tabTo(trigger);
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Agregar red' });
    await expect(dialog).toBeVisible();
    const url = dialog.getByLabel('URL');
    await tabTo(url);
    await page.keyboard.type('https://example.test/t37-teclado');
    const field = dialog.getByLabel('Etiqueta');
    await tabTo(field);
    await page.keyboard.type(label);
    const save = dialog.getByRole('button', { name: 'Guardar' });
    await tabTo(save);
    const response = page.waitForResponse(
      (result) =>
        result.url().endsWith('/api/admin/social-links') &&
        result.request().method() === 'POST',
    );
    await page.keyboard.press('Enter');
    const created = await response;
    expect(created.status()).toBe(201);
    ({ id } = (await created.json()) as { id: string });
    const row = page
      .getByRole('region', { name: 'Redes sociales' })
      .getByRole('listitem')
      .filter({ hasText: label });
    await expect(row).toBeVisible();
    const actions = row.getByRole('button', { name: `Acciones de ${label}` });
    await tabTo(actions);
    await page.keyboard.press('Enter');
    const editAction = page.getByRole('menuitem', { name: 'Editar' });
    await tabTo(editAction);
    await page.keyboard.press('Enter');
    const edit = page.getByRole('dialog', { name: 'Editar red' });
    const editUrl = edit.getByLabel('URL');
    await tabTo(editUrl);
    await page.keyboard.press('Control+A');
    await page.keyboard.type(editedUrl);
    const editSave = edit.getByRole('button', { name: 'Guardar' });
    await tabTo(editSave);
    await page.keyboard.press('Enter');
    await expect(edit).toBeHidden();
    await page.goto('/');
    await expect(
      page.getByRole('contentinfo').locator(`a[href="${editedUrl}"]`),
    ).toBeVisible();
  } finally {
    if (id)
      expect(
        (
          await context.request.delete(`/api/admin/social-links/${id}`)
        ).status(),
      ).toBe(204);
  }
});

test('crear y publicar una nota con teclado @teclado', async ({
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
  const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  let id = '';
  async function tabTo(
    target: import('@playwright/test').Locator,
  ): Promise<void> {
    for (let count = 0; count < 120; count++) {
      if (
        await target.evaluate((element) => element === document.activeElement)
      )
        return;
      await page.keyboard.press('Tab');
    }
    throw new Error('No se alcanzó el control con Tab.');
  }
  try {
    await page.goto('/admin/notas/nueva');
    const main = page.getByRole('main');
    const title = main.getByLabel('Título', { exact: true });
    await expect(title).toBeVisible({ timeout: 30_000 });
    await tabTo(title);
    const postTitle = `Nota T37 ${crypto.randomUUID()}`;
    await page.keyboard.type(postTitle);
    const excerpt = main.getByLabel('Resumen', { exact: true });
    await tabTo(excerpt);
    await page.keyboard.type('Resumen de prueba con teclado');
    const save = main
      .getByRole('button', { name: 'Guardar', exact: true })
      .filter({ visible: true });
    await tabTo(save);
    const response = page.waitForResponse(
      (result) =>
        result.url().endsWith('/api/admin/posts') &&
        result.request().method() === 'POST',
    );
    await page.keyboard.press('Enter');
    const created = await response;
    expect(created.status()).toBe(201);
    ({ id } = (await created.json()) as { id: string });
    await expect(page).toHaveURL(new RegExp(`/admin/notas/${id}$`));
    await expect(
      main.getByRole('heading', { name: 'Editar nota' }),
    ).toBeVisible({ timeout: 30_000 });
    if (isMobile) {
      const details = main.getByRole('button', {
        name: 'Detalles',
        exact: true,
      });
      await tabTo(details);
      await page.keyboard.press('Enter');
    }
    const panel = isMobile ? page.getByRole('dialog') : main.locator('aside');
    const choose = panel.getByRole('button', { name: 'Elegir portada' });
    await tabTo(choose);
    await page.keyboard.press('Enter');
    const picker = page.getByRole('dialog', { name: 'Elegir imágenes' });
    const search = picker.getByLabel('Buscar imágenes');
    await tabTo(search);
    await page.keyboard.type('demo-foto-01.png');
    const photo = picker.getByRole('button', { name: /^demo-foto-01\.png/ });
    await expect(photo).toBeVisible({ timeout: 30_000 });
    await tabTo(photo);
    await page.keyboard.press('Enter');
    const confirm = picker.getByRole('button', { name: 'Confirmar selección' });
    await tabTo(confirm);
    await page.keyboard.press('Enter');
    await expect(picker).toBeHidden();
    const publish = panel.getByRole('button', {
      name: 'Publicar',
      exact: true,
    });
    await tabTo(publish);
    await page.keyboard.press('Enter');
    await expect(panel.getByText('Publicada', { exact: true })).toBeVisible({
      timeout: 30_000,
    });
    const data = (await (
      await context.request.get(`/api/admin/posts/${id}`)
    ).json()) as { slug: string };
    await page.goto(`/notas/${data.slug}`);
    await expect(
      page.getByRole('heading', { level: 1, name: postTitle }),
    ).toBeVisible();
  } finally {
    if (id)
      expect(
        (await admin.request.delete(`/api/admin/posts/${id}`)).status(),
      ).toBe(204);
  }
});

test('crear y publicar un álbum con teclado @teclado', async ({
  newContext,
  isMobile,
}) => {
  test.setTimeout(90_000);
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  let id = '';
  async function tabTo(
    target: import('@playwright/test').Locator,
  ): Promise<void> {
    for (let count = 0; count < 120; count++) {
      if (
        await target.evaluate((element) => element === document.activeElement)
      )
        return;
      await page.keyboard.press('Tab');
    }
    throw new Error('No se alcanzó el control con Tab.');
  }
  try {
    await page.goto('/admin/galeria');
    const trigger = page.getByRole('button', { name: 'Nuevo álbum' });
    await expect(trigger).toBeVisible({ timeout: 30_000 });
    await tabTo(trigger);
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Nuevo álbum' });
    await expect(dialog).toBeVisible();
    const title = dialog.getByLabel('Título');
    await tabTo(title);
    const albumTitle = `Álbum T37 ${crypto.randomUUID()}`;
    await page.keyboard.type(albumTitle);
    const create = dialog.getByRole('button', { name: 'Crear álbum' });
    await tabTo(create);
    const response = page.waitForResponse(
      (result) =>
        result.url().endsWith('/api/admin/albums') &&
        result.request().method() === 'POST',
    );
    await page.keyboard.press('Enter');
    const created = await response;
    expect(created.status()).toBe(201);
    ({ id } = (await created.json()) as { id: string });
    await expect(page).toHaveURL(new RegExp(`/admin/galeria/${id}$`));
    const main = page.getByRole('main');
    const add = main.getByRole('button', {
      name: 'Agregar desde la biblioteca',
    });
    await expect(add).toBeVisible({ timeout: 30_000 });
    await tabTo(add);
    await page.keyboard.press('Enter');
    const picker = page.getByRole('dialog', { name: 'Elegir imágenes' });
    const search = picker.getByLabel('Buscar imágenes');
    await tabTo(search);
    await page.keyboard.type('demo-foto-01.png');
    const photo = picker.getByRole('button', { name: /^demo-foto-01\.png/ });
    await expect(photo).toBeVisible({ timeout: 30_000 });
    await tabTo(photo);
    await page.keyboard.press('Enter');
    const confirm = picker.getByRole('button', { name: 'Confirmar selección' });
    await tabTo(confirm);
    await page.keyboard.press('Enter');
    await expect(picker).toBeHidden();
    const publish = main.getByRole('button', { name: 'Publicar', exact: true });
    await tabTo(publish);
    await page.keyboard.press('Enter');
    await expect(
      main.getByRole('button', { name: 'Retirar de publicación' }),
    ).toBeVisible({ timeout: 30_000 });
    await page.goto('/galeria');
    await expect(page.getByRole('link', { name: albumTitle })).toBeVisible();
  } finally {
    if (id)
      expect(
        (
          await context.request.delete(`/api/admin/albums/${id}`, { data: {} })
        ).status(),
      ).toBe(204);
  }
});

test('iniciar sesión con teclado @teclado', async ({ page }) => {
  const { readFile } = await import('node:fs/promises');
  const { mockTurnstile } = await import('./fixtures/turnstile');
  const accounts = JSON.parse(
    await readFile(
      new URL('../.wrangler/demo-accounts.json', import.meta.url),
      'utf8',
    ),
  ) as Record<string, { email: string; password: string }>;
  await mockTurnstile(page);
  await page.goto('/admin/login');
  await expect(page.getByText('Verificación lista.')).toBeVisible({
    timeout: 30_000,
  });
  const email = page.getByLabel('Correo electrónico');
  for (
    let count = 0;
    count < 30 &&
    !(await email.evaluate((element) => element === document.activeElement));
    count++
  )
    await page.keyboard.press('Tab');
  await expect(email).toBeFocused();
  await page.keyboard.type(accounts.editor!.email);
  const password = page.getByLabel('Contraseña', { exact: true });
  for (
    let count = 0;
    count < 30 &&
    !(await password.evaluate((element) => element === document.activeElement));
    count++
  )
    await page.keyboard.press('Tab');
  await expect(password).toBeFocused();
  await page.keyboard.type(accounts.editor!.password);
  const submit = page.getByRole('button', { name: 'Entrar', exact: true });
  for (
    let count = 0;
    count < 30 &&
    !(await submit.evaluate((element) => element === document.activeElement));
    count++
  )
    await page.keyboard.press('Tab');
  await expect(submit).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/admin\/?$/, { timeout: 30_000 });
});
