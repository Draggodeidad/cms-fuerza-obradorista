import { test, expect } from './fixtures/test';
import { mockTurnstile } from './fixtures/turnstile';
import { expectNoAxeViolations } from './fixtures/axe';

test('formulario obligatorio valida y conserva el espacio @axe', async ({
  newContext,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/editor-temporal.json',
    viewport: { width: 375, height: 900 },
  });
  const page = await context.newPage();
  await mockTurnstile(page);
  await page.goto('/admin/cuenta/contrasena');
  await page.getByText('Verificación lista.').waitFor();
  await page.getByRole('button', { name: 'Guardar contraseña' }).click();
  await expect(page.getByText('Completa este campo.')).toHaveCount(3);
  await expectNoAxeViolations(page);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  for (const button of await page.getByRole('button').all()) {
    const box = await button.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }
  await context.close();
});

test('contraseña actual incorrecta', async ({ newContext }) => {
  const context = await newContext({
    storageState: 'e2e/.auth/editor-temporal.json',
  });
  const page = await context.newPage();
  await mockTurnstile(page);
  await page.goto('/admin/cuenta/contrasena');
  await page.getByText('Verificación lista.').waitFor();
  await page
    .getByLabel('Contraseña actual', { exact: true })
    .fill('incorrecta');
  await page
    .getByLabel('Contraseña nueva', { exact: true })
    .fill('nueva-contraseña-segura');
  await page
    .getByLabel('Confirma la contraseña nueva', { exact: true })
    .fill('nueva-contraseña-segura');
  await page.getByRole('button', { name: 'Guardar contraseña' }).click();
  await expect(
    page.getByText('La contraseña actual no es correcta.'),
  ).toBeVisible();
  await context.close();
});

test('tras guardar consulta la sesión y dirige al admin sin 2FA a cuenta', async ({
  newContext,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/editor-temporal.json',
  });
  const page = await context.newPage();
  await mockTurnstile(page);
  await page.goto('/admin/cuenta/contrasena');
  await page.getByText('Verificación lista.').waitFor();
  await page.route('**/api/auth/change-password', (route) =>
    route.fulfill({ json: { status: true } }),
  );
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
  const destination = page.waitForRequest(
    (request) =>
      request.isNavigationRequest() &&
      new URL(request.url()).pathname === '/admin/cuenta',
  );
  await page
    .getByLabel('Contraseña actual', { exact: true })
    .fill('contraseña temporal');
  await page
    .getByLabel('Contraseña nueva', { exact: true })
    .fill('nueva-contraseña-segura');
  await page
    .getByLabel('Confirma la contraseña nueva', { exact: true })
    .fill('nueva-contraseña-segura');
  await page.getByRole('button', { name: 'Guardar contraseña' }).click();
  await destination;
  await context.close();
});
