import { readFile } from 'node:fs/promises';
import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';
import { captureCspViolations } from './fixtures/csp';

for (const width of [375, 1280]) {
  for (const role of ['editor', 'admin', 'admin-sin-2fa'] as const) {
    test(`${role} ${width} @axe @csp`, async ({ newContext }) => {
      const context = await newContext({
        storageState: `e2e/.auth/${role}.json`,
        viewport: { width, height: 900 },
      });
      const page = await context.newPage();
      const violations = await captureCspViolations(page);
      await page.goto(role === 'admin-sin-2fa' ? '/admin/cuenta' : '/admin');
      await expect(page.getByRole('main')).toBeVisible({ timeout: 30_000 });
      if (width === 375) {
        await page.getByRole('button', { name: 'Abrir menú' }).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        await expectNoAxeViolations(page);
        await page.keyboard.press('Escape');
        await expect(page.getByRole('dialog')).toBeHidden({ timeout: 30_000 });
        await expect(
          page.getByRole('button', { name: 'Abrir menú' }),
        ).toBeFocused();
      }
      for (const target of await page
        .locator('main a:visible, header button:visible, nav a:visible')
        .all()) {
        await expect(target).toBeVisible({ timeout: 30_000 });
        const size = await target.evaluate((element) => ({
          width: (element as HTMLElement).offsetWidth,
          height: (element as HTMLElement).offsetHeight,
        }));
        expect(size.width).toBeGreaterThanOrEqual(44);
        expect(size.height).toBeGreaterThanOrEqual(44);
      }
      if (role === 'admin-sin-2fa') {
        await expect(page.getByText(/Activa la verificación/)).toBeVisible();
        await expect(
          page
            .getByRole('navigation', { name: 'Ubicación' })
            .getByText('Inicio'),
        ).toHaveAttribute('aria-disabled', 'true');
      }
      if (role === 'editor') {
        await page.goto('/admin/usuarios');
        await expect(
          page.getByRole('heading', { name: 'Sin permiso' }),
        ).toBeVisible({ timeout: 30_000 });
      }
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
      ).toBe(true);
      await expectNoAxeViolations(page);
      expect(violations).toEqual([]);
    });
  }
  test(`anónimo ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login/, { timeout: 30_000 });
  });
}

test('hoja bloquea scroll, devuelve foco y ofrece objetivos táctiles', async ({
  newContext,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/editor.json',
    viewport: { width: 375, height: 600 },
  });
  const page = await context.newPage();
  await page.goto('/admin');
  await expect(page.getByRole('main')).toBeVisible({ timeout: 30_000 });
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('link', { name: 'Saltar al contenido' }),
  ).toBeFocused();
  const trigger = page.getByRole('button', { name: 'Abrir menú' });
  await trigger.focus();
  await page.evaluate(() => {
    const filler = document.createElement('div');
    filler.style.height = '1600px';
    document.querySelector('main')?.append(filler);
    window.scrollTo(0, 350);
  });
  const before = await page.evaluate(() => window.scrollY);
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 30_000 });
  for (const target of await dialog.locator('a, button').all()) {
    await expect(target).toBeVisible({ timeout: 30_000 });
    const size = await target.evaluate((element) => ({
      width: (element as HTMLElement).offsetWidth,
      height: (element as HTMLElement).offsetHeight,
    }));
    expect(size.width).toBeGreaterThanOrEqual(44);
    expect(size.height).toBeGreaterThanOrEqual(44);
  }
  await page.mouse.wheel(0, 500);
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

for (const failure of ['offline', 'server'] as const) {
  test(`cerrar sesión: ${failure}`, async ({ newContext }) => {
    const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
    const page = await context.newPage();
    await page.goto('/admin');
    await expect(page.getByRole('main')).toBeVisible({ timeout: 30_000 });
    await page.route('**/api/auth/sign-out', (route) =>
      failure === 'offline'
        ? route.abort()
        : route.fulfill({
            status: 500,
            json: { code: 'ERROR', message: 'error' },
          }),
    );
    await page.getByRole('button', { name: 'Mi cuenta' }).click();
    await page.getByRole('menuitem', { name: 'Cerrar sesión' }).click();
    await expect(page.getByRole('alert')).toContainText(
      failure === 'offline' ? 'No hay conexión' : 'No se pudo cerrar',
    );
    await expect(page.getByRole('main')).toBeVisible({ timeout: 30_000 });
  });
}

test('cerrar sesión muestra carga y vuelve al acceso', async ({
  newContext,
  baseURL,
}) => {
  const accounts = JSON.parse(
    await readFile('.wrangler/demo-accounts.json', 'utf8'),
  ) as Record<string, { email: string; password: string }>;
  const context = await newContext({
    extraHTTPHeaders: {
      origin: baseURL!,
      'x-captcha-response': 'XXXX.DUMMY.TOKEN.XXXX',
    },
  });
  const login = await context.request.post('/api/auth/sign-in/email', {
    data: accounts.editor,
  });
  expect(login.ok()).toBe(true);
  const page = await context.newPage();
  await page.goto('/admin');
  await expect(page.getByRole('main')).toBeVisible({ timeout: 30_000 });
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/auth/sign-out', async (route) => {
    await pending;
    await route.continue();
  });
  await page.getByRole('button', { name: 'Mi cuenta' }).click();
  await page.getByRole('menuitem', { name: 'Cerrar sesión' }).click();
  await page.getByRole('button', { name: 'Mi cuenta' }).click();
  await expect(
    page.getByRole('menuitem', { name: 'Cerrando sesión…' }),
  ).toBeDisabled();
  release();
  await expect(page).toHaveURL(/\/admin\/login/, { timeout: 30_000 });
});

test('error del panel diferente de 404 @axe', async ({ newContext }) => {
  test.skip(
    process.env.FO_PREVIEW === '1',
    'El error de prueba solo existe en desarrollo',
  );
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.goto('/admin/error-prueba');
  await expect(
    page.getByRole('heading', { name: 'Ocurrió un error' }),
  ).toBeVisible({ timeout: 30_000 });
  await expect(
    page.getByRole('link', { name: 'Volver a Inicio' }),
  ).toHaveAttribute('href', '/admin');
  await expectNoAxeViolations(page);
});

test('la acción móvil se oculta mientras el teclado reduce la ventana', async ({
  page,
}) => {
  test.skip(
    process.env.FO_PREVIEW === '1',
    'El catálogo solo existe en desarrollo',
  );
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto('/dev/ui#t05');
  const action = page
    .locator('#t05')
    .getByRole('button', { name: 'Acción principal', exact: true });
  await expect(action).toBeVisible({ timeout: 30_000 });
  await page.evaluate(() => {
    Object.defineProperty(window.visualViewport!, 'height', {
      configurable: true,
      value: window.innerHeight - 300,
    });
    window.visualViewport!.dispatchEvent(new Event('resize'));
  });
  await expect(action).toBeHidden();
});

for (const [account, destination] of [
  ['editor-temporal', '/admin/cuenta/contrasena'],
  ['admin-sin-2fa', '/admin/cuenta'],
] as const) {
  test(`vista previa respeta gate de ${account}`, async ({ newContext }) => {
    const context = await newContext({
      storageState: `e2e/.auth/${account}.json`,
    });
    const page = await context.newPage();
    await page.goto('/admin/notas/1/vista-previa');
    await expect(page).toHaveURL(new RegExp(`${destination}$`), {
      timeout: 30_000,
    });
  });
}

for (const [path, section, label] of [
  ['/admin/notas/nueva', 'Notas', 'Nueva nota'],
  ['/admin/notas/123', 'Notas', 'Editar nota'],
  ['/admin/galeria/123', 'Galería', 'Editar álbum'],
] as const) {
  test(`migas de ${label}`, async ({ newContext }) => {
    const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
    const page = await context.newPage();
    await page.goto(path);
    const nav = page.getByRole('navigation', { name: 'Ubicación' });
    await expect(nav).toBeVisible({ timeout: 30_000 });
    await expect(nav.getByRole('link', { name: 'Inicio' })).toHaveAttribute(
      'href',
      '/admin',
    );
    await expect(nav.getByRole('link', { name: section })).toHaveAttribute(
      'href',
      `/admin/${section === 'Notas' ? 'notas' : 'galeria'}`,
    );
    await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
    await expect(nav.locator('[aria-current="page"]')).toHaveText(label);
  });
}

test('404 ofrece volver a Inicio', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.goto('/admin/ruta-inexistente');
  await expect(
    page.getByRole('heading', { name: 'Página no encontrada' }),
  ).toBeVisible({ timeout: 30_000 });
  await expect(
    page.getByRole('link', { name: 'Volver a Inicio' }),
  ).toHaveAttribute('href', '/admin');
});
