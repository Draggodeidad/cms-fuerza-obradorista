import { readFile } from 'node:fs/promises';
import { createHmac } from 'node:crypto';
import { test, expect } from './fixtures/test';
import { mockTurnstile } from './fixtures/turnstile';
import { mockApi } from './fixtures/mock-api';
import { expectNoAxeViolations } from './fixtures/axe';

async function openLogin(page: import('@playwright/test').Page) {
  await mockTurnstile(page);
  await page.goto('/admin/login');
  await expect(page.getByText('Verificación lista.')).toBeVisible({
    timeout: 25000,
  });
  await page.getByLabel('Correo electrónico').fill('prueba@example.invalid');
  await page.getByLabel('Contraseña', { exact: true }).fill('contraseña');
}

test('credenciales, reinicio de Turnstile y accesibilidad @axe', async ({
  page,
}) => {
  await openLogin(page);
  const passwordToggle = page.getByRole('button', {
    name: 'Mostrar contraseña',
  });
  await expect(passwordToggle).toHaveAttribute('aria-pressed', 'false');
  await passwordToggle.click();
  await expect(page.getByLabel('Contraseña', { exact: true })).toHaveAttribute(
    'type',
    'text',
  );
  await expect(
    page.getByRole('button', { name: 'Ocultar contraseña' }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Ocultar contraseña' }).click();
  const tokens: string[] = [];
  await page.route('**/api/auth/sign-in/email', async (route) => {
    tokens.push(route.request().headers()['x-captcha-response'] ?? '');
    await route.fulfill({
      status: 401,
      json: { code: 'INVALID_EMAIL_OR_PASSWORD' },
    });
  });
  for (let i = 0; i < 2; i++) {
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await expect(
      page.getByText('El correo o la contraseña son incorrectos.'),
    ).toBeVisible();
    await expect(page.getByText('Verificación lista.')).toBeVisible({
      timeout: 25000,
    });
  }
  expect(tokens).toHaveLength(2);
  expect(tokens.every(Boolean)).toBe(true);
  await expect(
    page.getByText('El correo o la contraseña son incorrectos.').locator('..'),
  ).toBeFocused();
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
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
});

test('límite y cuenta bloqueada', async ({ page }) => {
  await openLogin(page);
  await page.route('**/api/auth/sign-in/email', (route) =>
    route.fulfill({
      status: 429,
      headers: { 'x-retry-after': '2' },
      json: { message: 'limit' },
    }),
  );
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByText(/demasiados intentos/i).first()).toBeVisible();
  await expect(page.locator('[aria-live=polite].sr-only')).toContainText(
    'demasiados intentos',
  );
  await expect(
    page.getByRole('button', { name: 'Entrar', exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByRole('button', { name: 'Entrar', exact: true }),
  ).toBeEnabled({ timeout: 6000 });
  await expect(page.locator('[aria-live=polite].sr-only')).toHaveText(
    'Ya puedes intentar de nuevo.',
  );
  await mockApi(page, '**/api/auth/sign-in/email', {
    status: 403,
    body: { code: 'BANNED_USER' },
  });
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Cuenta bloqueada' }),
  ).toBeFocused();
});

test('desafío, código inválido, respaldo y desafío vencido', async ({
  page,
}) => {
  await openLogin(page);
  await mockApi(page, '**/api/auth/sign-in/email', {
    body: { twoFactorRedirect: true, twoFactorMethods: ['totp'] },
  });
  await page.getByRole('button', { name: 'Entrar', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('heading', { name: 'Verificación en dos pasos' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Verificación en dos pasos' }),
  ).toBeFocused();
  await page.getByLabel('Código de verificación').fill('123');
  await expect(
    page.getByRole('button', { name: 'Verificar', exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByLabel('Código de verificación'),
  ).toHaveAccessibleDescription(/automáticamente.*seis dígitos/);
  await page
    .getByRole('button', { name: 'Usar un código de respaldo' })
    .focus();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('heading', { name: 'Código de respaldo' }),
  ).toBeFocused();
  await page
    .getByRole('button', { name: 'Usar código de la aplicación' })
    .focus();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('heading', { name: 'Verificación en dos pasos' }),
  ).toBeFocused();
  await mockApi(page, '**/api/auth/two-factor/verify-totp', {
    status: 400,
    body: { code: 'INVALID_CODE' },
  });
  await page.getByLabel('Código de verificación').fill('123456');
  await expect(page.getByText('El código no es correcto.')).toBeVisible();
  await page
    .getByRole('button', { name: 'Usar un código de respaldo' })
    .click();
  await mockApi(page, '**/api/auth/two-factor/verify-backup-code', {
    status: 400,
    body: { code: 'INVALID_TWO_FACTOR_COOKIE' },
  });
  await page.getByLabel('Código de respaldo', { exact: true }).fill('respaldo');
  await page.getByRole('button', { name: 'Verificar', exact: true }).click();
  await expect(
    page.getByText('La verificación expiró. Inicia sesión de nuevo.'),
  ).toBeVisible();
  await expect(page.getByLabel('Correo electrónico')).toBeVisible();
  await expect(
    page
      .getByText('La verificación expiró. Inicia sesión de nuevo.')
      .locator('..'),
  ).toBeFocused();
});

test('cuenta real con TOTP y redirección segura', async ({ page }) => {
  const accounts = JSON.parse(
    await readFile(
      new URL('../.wrangler/demo-accounts.json', import.meta.url),
      'utf8',
    ),
  ) as Record<string, { email: string; password: string; totpSecret?: string }>;
  const account = accounts.admin!;
  await mockTurnstile(page);
  await page.goto('/admin/login?redirectTo=%2Fadmin%2Fcuenta');
  await page.getByLabel('Correo electrónico').fill(account.email);
  await page.getByLabel('Contraseña', { exact: true }).fill(account.password);
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByLabel('Código de verificación')).toBeVisible();
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bits = [...account.totpSecret!.replace(/=+$/, '').toUpperCase()]
    .map((c) => alphabet.indexOf(c).toString(2).padStart(5, '0'))
    .join('');
  const key = Buffer.from(
    bits.match(/.{8}/g)!.map((value) => parseInt(value, 2)),
  );
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const digest = createHmac('sha1', key).update(counter).digest();
  const code = String(
    (digest.readUInt32BE(digest[digest.length - 1]! & 15) & 0x7fffffff) %
      1000000,
  ).padStart(6, '0');
  await page.getByLabel('Código de verificación').fill(code);
  await expect(page).toHaveURL(/\/admin\/cuenta$/);
});

test('reintenta la sesión sin volver a consumir el código de respaldo', async ({
  page,
}) => {
  await openLogin(page);
  await mockApi(page, '**/api/auth/sign-in/email', {
    body: { twoFactorRedirect: true, twoFactorMethods: ['totp'] },
  });
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await page
    .getByRole('button', { name: 'Usar un código de respaldo' })
    .click();
  let verifications = 0;
  await page.route('**/api/auth/two-factor/verify-backup-code', (route) => {
    verifications++;
    return route.fulfill({ json: { status: true } });
  });
  let reads = 0;
  await page.route('**/api/auth/get-session', (route) => {
    reads++;
    return reads === 1
      ? route.abort()
      : route.fulfill({
          json: {
            user: {
              id: '1',
              name: 'Editor',
              email: 'editor@example.invalid',
              role: 'editor',
              twoFactorEnabled: true,
              mustChangePassword: false,
            },
          },
        });
  });
  await page.getByLabel('Código de respaldo', { exact: true }).fill('respaldo');
  await page.getByRole('button', { name: 'Verificar', exact: true }).click();
  await expect(page.getByText(/No hay conexión/)).toBeVisible();
  await page.getByRole('button', { name: 'Reintentar acceso' }).click();
  await expect(
    page.getByText('Usaste un código de respaldo. Te quedan menos códigos.'),
  ).toBeVisible();
  expect(verifications).toBe(1);
});

test('cada intento usa un token renovado', async ({ page }) => {
  await page.route(
    'https://challenges.cloudflare.com/turnstile/v0/api.js*',
    (route) =>
      route.fulfill({
        contentType: 'application/javascript',
        body: `(()=>{let opts;let n=0;window.turnstile={render(el,o){opts=o;setTimeout(()=>opts.callback('token-'+ ++n),0);return 'widget'},reset(){setTimeout(()=>opts.callback('token-'+ ++n),0)},remove(){}}})()`,
      }),
  );
  await page.goto('/admin/login');
  await expect(page.getByText('Verificación lista.')).toBeVisible({
    timeout: 25000,
  });
  await page.getByLabel('Correo electrónico').fill('prueba@example.invalid');
  await page.getByLabel('Contraseña', { exact: true }).fill('contraseña');
  const tokens: string[] = [];
  await page.route('**/api/auth/sign-in/email', (route) => {
    tokens.push(route.request().headers()['x-captcha-response'] ?? '');
    return route.fulfill({
      status: 403,
      json: { code: 'VERIFICATION_FAILED' },
    });
  });
  const button = page.getByRole('button', { name: 'Entrar', exact: true });
  for (let i = 0; i < 2; i++) {
    await button.click();
    await expect(
      page.getByText('No se pudo verificar. Inténtalo de nuevo.'),
    ).toBeVisible();
    await expect(button).toBeEnabled();
  }
  expect(tokens).toEqual(['token-1', 'token-2']);
});
