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
  await page.getByRole('button', { name: 'Guardar contraseña' }).focus();
  await page.keyboard.press('Enter');
  await expect(
    page.getByLabel('Contraseña actual', { exact: true }),
  ).toBeFocused();
  await expect(
    page.getByRole('alert').filter({ hasText: 'Revisa los campos señalados.' }),
  ).toBeVisible();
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

test('sesión vencida redirige al login con retorno seguro', async ({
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
    route.fulfill({ status: 401, json: {} }),
  );
  await page.getByLabel('Contraseña actual', { exact: true }).fill('temporal');
  await page
    .getByLabel('Contraseña nueva', { exact: true })
    .fill('nueva-contraseña-segura');
  await page
    .getByLabel('Confirma la contraseña nueva', { exact: true })
    .fill('nueva-contraseña-segura');
  const request = page.waitForRequest(
    (r) =>
      r.isNavigationRequest() && new URL(r.url()).pathname === '/admin/login',
  );
  await page.getByRole('button', { name: 'Guardar contraseña' }).click();
  expect(new URL((await request).url()).searchParams.get('redirectTo')).toBe(
    '/admin/cuenta/contrasena',
  );
  await context.close();
});

test('reintenta la sesión sin repetir el cambio', async ({ newContext }) => {
  const context = await newContext({
    storageState: 'e2e/.auth/editor-temporal.json',
  });
  const page = await context.newPage();
  await mockTurnstile(page);
  await page.goto('/admin/cuenta/contrasena');
  await page.getByText('Verificación lista.').waitFor();
  let mutations = 0;
  await page.route('**/api/auth/change-password', (route) => {
    mutations++;
    return route.fulfill({ json: { status: true } });
  });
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
              mustChangePassword: false,
              twoFactorEnabled: false,
            },
          },
        });
  });
  await page.getByLabel('Contraseña actual', { exact: true }).fill('temporal');
  await page
    .getByLabel('Contraseña nueva', { exact: true })
    .fill('nueva-contraseña-segura');
  await page
    .getByLabel('Confirma la contraseña nueva', { exact: true })
    .fill('nueva-contraseña-segura');
  await page.getByRole('button', { name: 'Guardar contraseña' }).click();
  await expect(page.getByText(/La contraseña ya cambió/)).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Guardar contraseña' }),
  ).toHaveCount(0);
  const destination = page.waitForRequest(
    (r) =>
      r.isNavigationRequest() && new URL(r.url()).pathname === '/admin/cuenta',
  );
  await page
    .getByRole('button', { name: 'Reintentar lectura de sesión' })
    .click();
  await destination;
  expect(mutations).toBe(1);
  await context.close();
});
