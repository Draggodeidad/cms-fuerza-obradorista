import type { Locator } from '@playwright/test';
import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

async function waitForDialogRest(dialog: Locator): Promise<void> {
  await expect(dialog).toBeVisible();
  await expect
    .poll(() =>
      dialog.evaluate((element) => element.hasAttribute('data-starting-style')),
    )
    .toBe(false);
  await dialog.evaluate(async (element) => {
    const overlay = document.querySelector('[data-slot="dialog-overlay"]');
    const animations = [
      ...element.getAnimations({ subtree: true }),
      ...(overlay?.getAnimations({ subtree: true }) ?? []),
    ];
    await Promise.all(
      animations
        .filter(
          (animation) => animation.effect?.getTiming().iterations !== Infinity,
        )
        .map((animation) => animation.finished.catch(() => undefined)),
    );
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
  });
  await expect(dialog).toHaveCSS('opacity', '1');
}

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
  const choose = panel.getByRole('button', { name: 'Elegir portada' });
  await choose.click();
  const picker = page.getByRole('dialog', { name: 'Elegir imágenes' });
  await expect(picker).toBeVisible();
  await expectNoAxeViolations(page);
  await page.keyboard.press('Escape');
  await expect(picker).toBeHidden();
  await expect(choose).toBeFocused();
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

for (const [buttonName, dialogName] of [
  ['Enlace', 'Insertar enlace'],
  ['Insertar publicación', 'Insertar publicación'],
] as const) {
  test(`${dialogName} del editor @axe @teclado`, async ({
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
    await content.focus();
    const trigger = main.getByRole('button', { name: buttonName, exact: true });
    await trigger.scrollIntoViewIfNeeded();
    await trigger.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: dialogName });
    await expect(dialog).toBeVisible();
    await waitForDialogRest(dialog);
    await expectNoAxeViolations(page);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    if (isMobile) await expect(content).toBeFocused();
    else await expect(trigger).toBeFocused();
  });
}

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
  await expect(edit).toBeFocused();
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
  const leaveTrigger = page
    .getByRole('navigation', { name: 'Navegación del panel' })
    .getByRole('link', { name: 'Inicio', exact: true });
  await leaveTrigger.click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog.getByText('¿Salir sin guardar?')).toBeVisible();
  await expectNoAxeViolations(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  if (isMobile)
    await expect(
      page.getByRole('button', { name: 'Abrir menú' }),
    ).toBeFocused();
  else await expect(leaveTrigger).toBeFocused();
  await expect(name).toHaveValue('Cambio temporal T37');
});

test('detalle de bitácora y edición y eliminación de red @axe @teclado', async ({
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
  await page.route('**/api/admin/audit-log**', (route) =>
    route.fulfill({
      json: {
        items: [
          {
            id: '01900000-0000-7000-8000-000000000001',
            userId: 'user-1',
            userEmail: 'actor@example.test',
            action: 'role_change',
            entityType: 'user',
            entityId: 'user-2',
            summary: 'Cambio de rol T37',
            metadata: { from: 'editor', to: 'admin' },
            ipAddress: '192.0.2.1',
            createdAt: '2026-12-01T18:00:00.000Z',
          },
        ],
        page: 1,
        pageSize: 20,
        total: 1,
      },
    }),
  );
  await page.goto('/admin/bitacora');
  const region = page.getByRole('region', { name: 'Bitácora' });
  const row = region
    .locator('tr:visible, ul:visible > li')
    .filter({ hasText: 'Cambio de rol T37' });
  await expect(row).toBeVisible({ timeout: 30_000 });
  await row.getByRole('button', { name: 'Ver detalle' }).click();
  const audit = page.getByRole('dialog', { name: 'Detalle del registro' });
  await expect(audit).toBeVisible();
  await expectNoAxeViolations(page);
  await page.keyboard.press('Escape');
  await expect(audit).toBeHidden();
  await expect(row.getByRole('button', { name: 'Ver detalle' })).toBeFocused();
  const label = `T37 ${crypto.randomUUID()}`;
  const created = await context.request.post('/api/admin/social-links', {
    data: {
      platform: 'website',
      url: 'https://example.test/t37',
      label,
      visible: true,
    },
  });
  expect(created.status()).toBe(201);
  const { id } = (await created.json()) as { id: string };
  try {
    await page.goto('/admin/redes');
    const socialRow = page
      .getByRole('region', { name: 'Redes sociales' })
      .getByRole('listitem')
      .filter({ hasText: label });
    await expect(socialRow).toBeVisible({ timeout: 30_000 });
    for (const [action, role, name] of [
      ['Editar', 'dialog', 'Editar red'],
      ['Eliminar', 'alertdialog', ''],
    ] as const) {
      await socialRow
        .getByRole('button', { name: `Acciones de ${label}` })
        .click();
      await page.getByRole('menuitem', { name: action }).click();
      const dialog = name
        ? page.getByRole(role, { name })
        : page.getByRole(role);
      await expect(dialog).toBeVisible();
      await expectNoAxeViolations(page);
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(
        socialRow.getByRole('button', { name: `Acciones de ${label}` }),
      ).toBeFocused();
    }
  } finally {
    expect(
      (await context.request.delete(`/api/admin/social-links/${id}`)).status(),
    ).toBe(204);
  }
});

for (const focusCase of ['none', 'conflict', 'expired'] as const) {
  test(`conflicto y sesión expirada ${focusCase === 'none' ? 'conservan el texto' : `retorno de foco ${focusCase}`} @axe @teclado`, async ({
    newContext,
    isMobile,
  }) => {
    test.fixme(
      focusCase !== 'none',
      'D5/D6: los diálogos de sesión expirada y conflicto no devuelven foco al guardar',
    );
    const context = await newContext({
      storageState: 'e2e/.auth/editor.json',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
    const created = await context.request.post('/api/admin/posts', {
      data: { title: `T37 conflicto ${crypto.randomUUID()}` },
    });
    expect(created.status()).toBe(201);
    const { id } = (await created.json()) as { id: string };
    try {
      const page = await context.newPage();
      await page.goto(`/admin/notas/${id}`);
      const main = page.getByRole('main');
      const excerpt = main.getByLabel('Resumen', { exact: true });
      await expect(excerpt).toBeVisible({ timeout: 30_000 });
      await page.route(`**/api/admin/posts/${id}`, (route) =>
        route.request().method() === 'PATCH'
          ? route.fulfill({
              status: 409,
              json: {
                error: {
                  code: 'EDIT_CONFLICT',
                  message: 'Otra persona modificó este contenido.',
                },
              },
            })
          : route.continue(),
      );
      await excerpt.fill('Trabajo conservado');
      const saveConflict = main
        .getByRole('button', { name: 'Guardar', exact: true })
        .filter({ visible: true });
      await saveConflict.focus();
      await page.keyboard.press('Enter');
      const conflict = page.getByRole('dialog', {
        name: 'Hay cambios más recientes',
      });
      await expect(conflict).toBeVisible({ timeout: 30_000 });
      await expectNoAxeViolations(page);
      await page.keyboard.press('Escape');
      await expect(conflict).toBeHidden();
      if (focusCase === 'conflict') await expect(saveConflict).toBeFocused();
      await expect(excerpt).toHaveValue('Trabajo conservado');
      await page.unroute(`**/api/admin/posts/${id}`);
      await page.route(`**/api/admin/posts/${id}`, (route) =>
        route.request().method() === 'PATCH'
          ? route.fulfill({
              status: 401,
              json: {
                error: { code: 'UNAUTHENTICATED', message: 'Sesión expirada' },
              },
            })
          : route.continue(),
      );
      const saveAgain = main
        .getByRole('button', { name: 'Guardar', exact: true })
        .filter({ visible: true });
      await saveAgain.focus();
      await page.keyboard.press('Enter');
      const expired = page.getByRole('dialog', { name: 'Tu sesión expiró' });
      await expect(expired).toBeVisible({ timeout: 30_000 });
      await waitForDialogRest(expired);
      await expectNoAxeViolations(page);
      await page.keyboard.press('Escape');
      await expect(expired).toBeHidden();
      if (focusCase === 'expired') await expect(saveAgain).toBeFocused();
      await expect(excerpt).toHaveValue('Trabajo conservado');
    } finally {
      expect(
        (await admin.request.delete(`/api/admin/posts/${id}`)).status(),
      ).toBe(204);
    }
  });
}

test('confirmaciones de nota y álbum @axe @teclado', async ({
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
  const title = `T37 confirmación ${crypto.randomUUID()}`;
  const post = await context.request.post('/api/admin/posts', {
    data: { title },
  });
  expect(post.status()).toBe(201);
  const postId = ((await post.json()) as { id: string }).id;
  const album = await context.request.post('/api/admin/albums', {
    data: { title },
  });
  expect(album.status()).toBe(201);
  const albumId = ((await album.json()) as { id: string }).id;
  try {
    const page = await context.newPage();
    for (const path of ['/admin/notas', '/admin/galeria']) {
      await page.goto(`${path}?q=${encodeURIComponent(title)}`);
      const button = page
        .getByRole('main')
        .getByRole('button', { name: `Acciones para ${title}`, exact: true });
      await expect(button).toBeVisible({ timeout: 30_000 });
      for (const action of ['Archivar', 'Eliminar definitivamente']) {
        await button.click();
        await page
          .getByRole('menu')
          .getByRole('menuitem', { name: action, exact: true })
          .click();
        const dialog = page.getByRole('alertdialog');
        await expect(dialog).toBeVisible();
        await expectNoAxeViolations(page);
        await page.keyboard.press('Escape');
        await expect(dialog).toBeHidden();
        await expect(button).toBeFocused();
      }
    }
  } finally {
    expect(
      (await context.request.delete(`/api/admin/posts/${postId}`)).status(),
    ).toBe(204);
    expect(
      (
        await context.request.delete(`/api/admin/albums/${albumId}`, {
          data: {},
        })
      ).status(),
    ).toBe(204);
  }
});

test('desactivar verificación en dos pasos @axe @teclado', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/editor.json',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  await page.route('**/__data.json*', async (route) => {
    const response = await route.fetch();
    const body = (await response.json()) as {
      nodes: Array<{ data?: unknown[] }>;
    };
    for (const node of body.nodes) {
      const data = node?.data;
      if (!Array.isArray(data)) continue;
      const user = data.find(
        (value) =>
          value && typeof value === 'object' && 'twoFactorEnabled' in value,
      ) as { twoFactorEnabled: number } | undefined;
      if (user) {
        user.twoFactorEnabled = data.length;
        data.push(true);
      }
    }
    await route.fulfill({ response, json: body });
  });
  await page.goto('/admin/cuenta');
  const trigger = page.getByRole('button', { name: 'Desactivar', exact: true });
  await expect(trigger).toBeVisible({ timeout: 30_000 });
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expectNoAxeViolations(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('acciones de usuario @axe @teclado', async ({ newContext, isMobile }) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  const user = {
    id: 't37-user',
    name: 'Cuenta T37',
    email: 't37@example.test',
    role: 'editor',
    banned: false,
    twoFactorEnabled: false,
    mustChangePassword: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
  await page.route('**/api/admin/users?**', (route) =>
    route.fulfill({ json: { items: [user], page: 1, pageSize: 20, total: 1 } }),
  );
  await page.goto('/admin/usuarios');
  const row = page
    .getByRole('region', { name: 'Usuarios' })
    .locator('tr:visible, ul:visible > li')
    .filter({ hasText: user.email });
  await expect(row).toBeVisible({ timeout: 30_000 });
  for (const [action, role] of [
    ['Cambiar rol', 'alertdialog'],
    ['Bloquear', 'alertdialog'],
    ['Restablecer contraseña', 'dialog'],
  ] as const) {
    await row.getByRole('button', { name: /acciones/i }).click();
    await page.getByRole('menuitem', { name: action }).click();
    const dialog = page.getByRole(role);
    await expect(dialog).toBeVisible();
    await expectNoAxeViolations(page);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(row.getByRole('button', { name: /acciones/i })).toBeFocused();
  }
  user.banned = true;
  await page.reload();
  await expect(row).toBeVisible({ timeout: 30_000 });
  await row.getByRole('button', { name: /acciones/i }).click();
  await page.getByRole('menuitem', { name: 'Desbloquear' }).click();
  const unlock = page.getByRole('alertdialog');
  await expect(unlock).toBeVisible();
  await expectNoAxeViolations(page);
  await page.keyboard.press('Escape');
  await expect(unlock).toBeHidden();
  await expect(row.getByRole('button', { name: /acciones/i })).toBeFocused();
});

test('vista previa de nota con cambios y retiro de foto @axe @teclado', async ({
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
  const title = `T37 diálogos ${crypto.randomUUID()}`;
  const post = await context.request.post('/api/admin/posts', {
    data: { title },
  });
  expect(post.status()).toBe(201);
  const postId = ((await post.json()) as { id: string }).id;
  const album = await context.request.post('/api/admin/albums', {
    data: { title },
  });
  expect(album.status()).toBe(201);
  const albumId = ((await album.json()) as { id: string }).id;
  try {
    const mediaResponse = await context.request.get(
      '/api/admin/media?page=1&pageSize=20&q=demo-foto-01.png',
    );
    const media = (await mediaResponse.json()) as {
      items: { id: string; originalName: string }[];
    };
    const item = media.items.find(
      (entry) => entry.originalName === 'demo-foto-01.png',
    );
    expect(item).toBeDefined();
    expect(
      (
        await context.request.post(`/api/admin/albums/${albumId}/photos`, {
          data: { mediaIds: [item!.id] },
        })
      ).ok(),
    ).toBe(true);
    const page = await context.newPage();
    await page.goto(`/admin/notas/${postId}`);
    const main = page.getByRole('main');
    const excerpt = main.getByLabel('Resumen', { exact: true });
    await expect(excerpt).toBeVisible({ timeout: 30_000 });
    await excerpt.fill('Cambio local T37');
    const previewTrigger = main
      .getByRole('link', { name: 'Vista previa', exact: true })
      .filter({ visible: true });
    await previewTrigger.click();
    const preview = page.getByRole('alertdialog');
    await expect(
      preview.getByText('Guardar antes de la vista previa'),
    ).toBeVisible();
    await expectNoAxeViolations(page);
    await page.keyboard.press('Escape');
    await expect(preview).toBeHidden();
    await expect(previewTrigger).toBeFocused();
    await page.goto(`/admin/galeria/${albumId}`);
    const photo = main.locator(`[data-item-id="${item!.id}"]`);
    const remove = photo.getByRole('button', { name: 'Quitar del álbum' });
    await expect(remove).toBeVisible({ timeout: 30_000 });
    await remove.click();
    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toBeVisible();
    await expectNoAxeViolations(page);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(remove).toBeFocused();
  } finally {
    expect(
      (await context.request.delete(`/api/admin/posts/${postId}`)).status(),
    ).toBe(204);
    expect(
      (
        await context.request.delete(`/api/admin/albums/${albumId}`, {
          data: {},
        })
      ).status(),
    ).toBe(204);
  }
});
