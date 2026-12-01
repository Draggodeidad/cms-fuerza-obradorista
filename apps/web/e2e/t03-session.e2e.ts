import { test, expect } from './fixtures/test';
import { mockTurnstile } from './fixtures/turnstile';
import { captureCspViolations } from './fixtures/csp';
import { expectNoAxeViolations } from './fixtures/axe';

test('catálogo: verificación y avisos @csp @axe', async ({ page }) => {
  await mockTurnstile(page);
  const violations = await captureCspViolations(page);
  await page.goto('/dev/ui#t03');
  const section = page.locator('#t03');
  await expect(section.getByText('Verificación lista.')).toBeVisible();
  await section.getByRole('button', { name: 'Reiniciar verificación' }).click();
  await expect(section.getByText('Verificación lista.')).toBeVisible();
  await section.getByRole('button', { name: 'Mostrar aviso' }).click();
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
  await page.getByRole('heading', { name: 'Panel' }).waitFor();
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
  await page.getByRole('heading', { name: 'Panel' }).waitFor();
  await context.clearCookies();
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login\?redirectTo=/);
});
