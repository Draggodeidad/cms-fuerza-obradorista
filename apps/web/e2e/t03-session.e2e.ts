import { test, expect } from './fixtures/test';
import { mockTurnstile } from './fixtures/turnstile';
import { captureCspViolations } from './fixtures/csp';

test('catálogo: verificación y avisos @csp', async ({ page }) => {
  await mockTurnstile(page);
  const violations = await captureCspViolations(page);
  await page.goto('/dev/ui#t03');
  const section = page.locator('#t03');
  await expect(section.getByText('Verificación lista.')).toBeVisible();
  await section.getByRole('button', { name: 'Mostrar aviso' }).click();
  await expect(page.getByText('Cambios guardados.')).toBeVisible();
  expect(violations).toEqual([]);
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
