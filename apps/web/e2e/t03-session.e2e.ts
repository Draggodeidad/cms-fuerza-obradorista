import { test, expect } from './fixtures/test';
import { mockTurnstile } from './fixtures/turnstile';
import { captureCspViolations } from './fixtures/csp';
import { expectNoAxeViolations } from './fixtures/axe';

test('catálogo: verificación y avisos @csp @axe', async ({ page }) => {
  test.skip(
    process.env.FO_PREVIEW === '1',
    'El catálogo solo existe en desarrollo',
  );
  await mockTurnstile(page);
  const violations = await captureCspViolations(page);
  await page.goto('/dev/ui#t03');
  const section = page.locator('#t03');
  await expect(section.getByText('Verificación lista.')).toBeVisible({
    timeout: 25000,
  });
  await section.getByRole('button', { name: 'Reiniciar verificación' }).click();
  await expect(section.getByText('Verificación lista.')).toBeVisible({
    timeout: 25000,
  });
  await section
    .getByRole('button', { name: 'Mostrar aviso', exact: true })
    .click();
  await expect(page.getByText('Cambios guardados.')).toBeVisible();
  expect(violations).toEqual([]);
  await expectNoAxeViolations(page);
  for (const button of await section.getByRole('button').all()) {
    const box = await button.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
    expect(box?.width).toBeGreaterThanOrEqual(44);
  }
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test('sesión anónima redirige al login', async ({ page }) => {
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login\?redirectTo=/);
});

for (const [account, destination] of [
  ['editor', '/admin'],
  ['admin', '/admin'],
  ['admin-sin-2fa', '/admin/cuenta'],
  ['editor-temporal', '/admin/cuenta/contrasena'],
  ['editor-bloqueado', '/admin/login'],
] as const) {
  test(`gate: ${account}`, async ({ newContext }) => {
    const context = await newContext({
      storageState: `e2e/.auth/${account}.json`,
    });
    const page = await context.newPage();
    await page.goto('/admin');
    await expect(page).toHaveURL(
      new RegExp(`${destination.replaceAll('/', '\\/')}(?:\\?|$)`),
    );
  });
}

test('un gate relee la sesión antes de redirigir', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.goto('/admin');
  await page.getByRole('heading', { name: 'Inicio' }).waitFor();
  await page.route('**/api/auth/get-session', (route) =>
    route.fulfill({
      json: {
        user: {
          id: '1',
          name: 'Admin',
          email: 'admin@demo.invalid',
          role: 'admin',
          mustChangePassword: true,
          twoFactorEnabled: false,
        },
      },
    }),
  );
  await page.evaluate(() => window.dispatchEvent(new Event('fo:session-gate')));
  await expect(page).toHaveURL(/\/admin\/cuenta\/contrasena/);
});

test('sesión vencida vuelve al login y sesión completa sale del login', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.goto('/admin/login');
  await expect(page).toHaveURL(/\/admin$/);
  await page.getByRole('heading', { name: 'Inicio' }).waitFor();
  await context.clearCookies();
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login\?redirectTo=/);
});

test('un 403 de petición real permite reintentar y respeta el orden de gates', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.route('**/api/admin/posts**', (route) =>
    new URL(route.request().url()).searchParams.has('status')
      ? route.continue()
      : route.fulfill({ status: 500 }),
  );
  await page.goto('/admin');
  await page.getByRole('heading', { name: 'Inicio' }).waitFor();
  let reads = 0;
  await page.route('**/api/auth/get-session', (route) => {
    reads++;
    return reads === 1
      ? route.fulfill({ status: 500 })
      : route.fulfill({
          json: {
            user: {
              id: '1',
              name: 'Admin',
              email: 'admin@demo.invalid',
              role: 'admin',
              mustChangePassword: true,
              twoFactorEnabled: false,
            },
          },
        });
  });
  await page.route('**/api/admin/posts**', (route) =>
    route.fulfill({
      status: 403,
      json: { error: { code: 'PASSWORD_CHANGE_REQUIRED', message: 'Cambiar' } },
    }),
  );
  await page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: 'Notas recientes' }) })
    .getByRole('button', { name: 'Reintentar' })
    .click();
  await expect(
    page.getByText('No se pudo comprobar tu sesión. Inténtalo de nuevo.'),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/admin$/);
  await page
    .locator('[data-sonner-toast]')
    .filter({ hasText: 'No se pudo comprobar tu sesión' })
    .getByRole('button', { name: 'Reintentar' })
    .click();
  await expect(page).toHaveURL(/\/admin\/cuenta\/contrasena/);
  expect(reads).toBeGreaterThanOrEqual(2);
});

test('un 403 de 2FA relee sesión y redirige a cuenta', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.route('**/api/admin/posts**', (route) =>
    new URL(route.request().url()).searchParams.has('status')
      ? route.continue()
      : route.fulfill({ status: 500 }),
  );
  await page.goto('/admin');
  await page.getByRole('heading', { name: 'Inicio' }).waitFor();
  await page.route('**/api/auth/get-session', (route) =>
    route.fulfill({
      json: {
        user: {
          id: '1',
          name: 'Admin',
          email: 'admin@demo.invalid',
          role: 'admin',
          mustChangePassword: false,
          twoFactorEnabled: false,
        },
      },
    }),
  );
  await page.route('**/api/admin/posts**', (route) =>
    route.fulfill({
      status: 403,
      json: { error: { code: 'TWO_FACTOR_REQUIRED', message: 'Activar' } },
    }),
  );
  await page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: 'Notas recientes' }) })
    .getByRole('button', { name: 'Reintentar' })
    .click();
  await expect(page).toHaveURL(/\/admin\/cuenta$/);
});

test('navegar dentro del panel no repite la lectura de sesión', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.goto('/admin');
  await page.getByRole('heading', { name: 'Inicio' }).waitFor();
  const dataRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('__data.json')) dataRequests.push(request.url());
  });
  await page.getByRole('button', { name: 'Mi cuenta', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Mi cuenta', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/cuenta$/);
  expect(dataRequests).toHaveLength(1);
  const invalidated = new URL(dataRequests[0]!).searchParams.get(
    'x-sveltekit-invalidated',
  );
  // El tercer dígito corresponde al layout de sesión.
  expect(invalidated?.[2]).toBe('0');
});
