import type { Page } from '@playwright/test';
import { test, expect } from './fixtures/test';
import { mockTurnstile } from './fixtures/turnstile';

async function expectSettled(page: Page): Promise<void> {
  await expect
    .poll(
      () =>
        page.evaluate(
          () =>
            document
              .getAnimations()
              .filter(
                (animation) =>
                  animation.playState === 'running' &&
                  animation.effect?.getTiming().iterations !== Infinity,
              ).length,
        ),
      { timeout: 5000 },
    )
    .toBe(0);
  expect(await page.locator('[data-starting-style]').count()).toBe(0);
}
const publicRoutes = [
  '/',
  '/notas',
  '/notas/actividad-demo-1-actualizada',
  '/galeria',
  '/galeria/album-demo-1',
  '/aviso-de-privacidad',
  '/ruta-inexistente-t37',
  '/?__t29_error',
];
const adminRoutes = [
  '/admin',
  '/admin/notas',
  '/admin/notas/nueva',
  '/admin/galeria',
  '/admin/medios',
  '/admin/redes',
  '/admin/sitio',
  '/admin/usuarios',
  '/admin/bitacora',
  '/admin/cuenta',
  '/admin/ruta-inexistente-t37',
  '/admin/error-prueba',
];
for (const path of publicRoutes) {
  test(`reposo público ${path} @movimiento`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path, { timeout: 30_000 });
    await expect(page.getByRole('main')).toBeVisible();
    await expectSettled(page);
    if (path === '/galeria/album-demo-1') {
      const trigger = page.getByRole('button', { name: /Abrir foto 1 de/ });
      await expect(trigger).toBeEnabled();
      await trigger.click();
      await expect(
        page.getByRole('dialog', { name: 'Visor de fotos' }),
      ).toBeVisible();
      await expectSettled(page);
    }
  });
}
const openers: Record<string, string> = {
  '/admin/galeria': 'Nuevo álbum',
  '/admin/medios': 'Subir imágenes',
  '/admin/redes': 'Agregar red',
  '/admin/usuarios': 'Nueva cuenta',
  '/admin/cuenta': 'Cerrar las demás sesiones',
};
for (const path of adminRoutes) {
  test(`reposo panel ${path} @movimiento`, async ({ newContext, isMobile }) => {
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      reducedMotion: 'reduce',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    await mockTurnstile(page);
    await page.goto(path, { timeout: 30_000 });
    await expect(page.getByRole('main')).toBeVisible({ timeout: 30_000 });
    await page.waitForLoadState('networkidle');
    await expectSettled(page);
    const opener = openers[path];
    if (opener) {
      const trigger = page.getByRole('button', { name: opener, exact: true });
      await expect(trigger).toBeVisible({ timeout: 30_000 });
      await trigger.click();
      await expect(
        page.getByRole(path === '/admin/cuenta' ? 'alertdialog' : 'dialog'),
      ).toBeVisible();
      await expectSettled(page);
    } else if (path === '/admin/notas/nueva') {
      if (isMobile)
        await page
          .getByRole('button', { name: 'Detalles', exact: true })
          .click();
      else await page.getByRole('button', { name: 'Elegir portada' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await expectSettled(page);
    }
  });
}
for (const [path, state] of [
  ['/admin/login', undefined],
  ['/admin/cuenta/contrasena', 'e2e/.auth/editor-temporal.json'],
] as const) {
  test(`reposo acceso ${path} @movimiento`, async ({
    newContext,
    isMobile,
  }) => {
    const context = await newContext({
      ...(state ? { storageState: state } : {}),
      reducedMotion: 'reduce',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    await mockTurnstile(page);
    await page.goto(path, { timeout: 30_000 });
    await expect(page.getByText('Verificación lista.')).toBeVisible({
      timeout: 30_000,
    });
    await expectSettled(page);
  });
}

test('reposo de rutas dinámicas del panel @movimiento', async ({
  newContext,
  isMobile,
}) => {
  test.setTimeout(120_000);
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    reducedMotion: 'reduce',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const post = await context.request.post('/api/admin/posts', {
    data: { title: `T37 movimiento ${crypto.randomUUID()}` },
  });
  expect(post.status()).toBe(201);
  const postId = ((await post.json()) as { id: string }).id;
  const album = await context.request.post('/api/admin/albums', {
    data: { title: `T37 movimiento ${crypto.randomUUID()}` },
  });
  expect(album.status()).toBe(201);
  const albumId = ((await album.json()) as { id: string }).id;
  try {
    const page = await context.newPage();
    for (const path of [
      `/admin/notas/${postId}`,
      `/admin/notas/${postId}/vista-previa`,
      `/admin/galeria/${albumId}`,
    ]) {
      await page.goto(path, { timeout: 30_000 });
      await expect(page.getByRole('main')).toBeVisible({ timeout: 30_000 });
      await page.waitForLoadState('networkidle');
      await expectSettled(page);
      if (path === `/admin/notas/${postId}`) {
        if (isMobile)
          await page
            .getByRole('button', { name: 'Detalles', exact: true })
            .click();
        else await page.getByRole('button', { name: 'Elegir portada' }).click();
      } else if (path === `/admin/galeria/${albumId}`) {
        await page
          .getByRole('main')
          .getByRole('button', { name: 'Agregar desde la biblioteca' })
          .click();
      } else continue;
      await expect(page.getByRole('dialog')).toBeVisible();
      await expectSettled(page);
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

test('primeros diálogos de listados, sitio y bitácora con movimiento reducido @movimiento', async ({
  newContext,
  isMobile,
}) => {
  test.setTimeout(120_000);
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    reducedMotion: 'reduce',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const title = `T37 movimiento ${crypto.randomUUID()}`;
  const created = await context.request.post('/api/admin/posts', {
    data: { title },
  });
  expect(created.status()).toBe(201);
  const id = ((await created.json()) as { id: string }).id;
  try {
    const page = await context.newPage();
    await page.goto(`/admin/notas?q=${encodeURIComponent(title)}`);
    const action = page.getByRole('button', {
      name: `Acciones para ${title}`,
      exact: true,
    });
    await expect(action).toBeVisible({ timeout: 30_000 });
    await action.click();
    await page.getByRole('menuitem', { name: 'Archivar', exact: true }).click();
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await expectSettled(page);
    await page.keyboard.press('Escape');
    await page.goto('/admin/sitio');
    const name = page.getByRole('main').getByLabel('Nombre del sitio');
    await expect(name).toBeVisible({ timeout: 30_000 });
    await name.fill('Cambio temporal T37');
    if (isMobile)
      await page.getByRole('button', { name: 'Abrir menú' }).click();
    await page
      .getByRole('navigation', { name: 'Navegación del panel' })
      .getByRole('link', { name: 'Inicio', exact: true })
      .click();
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await expectSettled(page);
    await page.keyboard.press('Escape');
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
              summary: 'Movimiento T37',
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
    const row = page
      .getByRole('region', { name: 'Bitácora' })
      .locator('tr:visible, ul:visible > li')
      .filter({ hasText: 'Movimiento T37' });
    await expect(row).toBeVisible({ timeout: 30_000 });
    await row.getByRole('button', { name: 'Ver detalle' }).click();
    await expect(
      page.getByRole('dialog', { name: 'Detalle del registro' }),
    ).toBeVisible();
    await expectSettled(page);
  } finally {
    expect(
      (await context.request.delete(`/api/admin/posts/${id}`)).status(),
    ).toBe(204);
  }
});
