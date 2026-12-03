import { test, expect } from './fixtures/test';
import { request } from '@playwright/test';
import { mockTurnstile } from './fixtures/turnstile';
import { expectNoAxeViolations } from './fixtures/axe';
import { readFile } from 'node:fs/promises';
import { createHmac } from 'node:crypto';

function totp(secret: string) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bits = [...secret.toUpperCase().replace(/=+$/, '')]
    .map((c) => alphabet.indexOf(c).toString(2).padStart(5, '0'))
    .join('');
  const key = Buffer.from(
    bits.match(/.{8}/g)?.map((v) => parseInt(v, 2)) ?? [],
  );
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const digest = createHmac('sha1', key).update(counter).digest();
  return String(
    (digest.readUInt32BE(digest[digest.length - 1]! & 15) & 0x7fffffff) %
      1000000,
  ).padStart(6, '0');
}

test('cuenta y validación en móvil @axe', async ({ newContext }) => {
  const context = await newContext({
    storageState: 'e2e/.auth/editor.json',
    viewport: { width: 375, height: 900 },
  });
  const page = await context.newPage();
  await mockTurnstile(page);
  await page.goto('/admin/cuenta');
  await expect(page.getByRole('heading', { name: 'Mi cuenta' })).toBeVisible({
    timeout: 30_000,
  });
  await page.getByRole('button', { name: 'Cambiar contraseña' }).click();
  await expect(page.locator('#current')).toBeFocused();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await expectNoAxeViolations(page);
  await context.close();
});

test('alta real y limpieza de 2FA', async ({ newContext }, testInfo) => {
  test.setTimeout(120_000);
  test.skip(testInfo.project.name !== 'chromium-desktop');
  const accounts = JSON.parse(
    await readFile('.wrangler/demo-accounts.json', 'utf8'),
  ) as Record<string, { email: string; password: string }>;
  const baseURL = testInfo.project.use.baseURL!;
  const cleanup = await request.newContext({
    baseURL,
    storageState: 'e2e/.auth/editor-2fa.json',
    extraHTTPHeaders: { origin: baseURL, 'cf-connecting-ip': '198.18.250.217' },
  });
  const context = await newContext({
    storageState: 'e2e/.auth/editor-2fa.json',
  });
  const page = await context.newPage();
  await mockTurnstile(page);
  let secret = '';
  try {
    const initial = await cleanup.get('/api/auth/get-session');
    expect(initial.ok()).toBe(true);
    expect((await initial.json()).user.twoFactorEnabled).toBe(false);
    await page.goto('/admin/cuenta');
    await expect(page.getByRole('heading', { name: 'Mi cuenta' })).toBeVisible({
      timeout: 30_000,
    });
    await page
      .getByRole('button', { name: 'Activar verificación en dos pasos' })
      .click();
    await page.locator('#two-password').fill(accounts['editor-2fa']!.password);
    await page.getByRole('button', { name: 'Continuar' }).click();
    const link = page.getByRole('link', {
      name: 'Abrir en la app autenticadora',
    });
    await expect(link).toBeVisible({ timeout: 30_000 });
    const uri = await link.getAttribute('href');
    secret = new URL(uri!).searchParams.get('secret')!;
    await page.getByRole('button', { name: 'Continuar' }).click();
    await page.getByLabel('Código de 6 dígitos').fill(totp(secret));
    expect(
      await page.locator('#two-code').evaluate((el: HTMLInputElement) => ({
        valid: el.validity.valid,
        length: el.value.length,
      })),
    ).toEqual({ valid: true, length: 6 });
    await page.getByRole('button', { name: 'Continuar' }).click();
    await expect(
      page.getByText('Guardé mis códigos en un lugar seguro'),
    ).toBeVisible({ timeout: 30_000 });
    const session = await page.request.get('/api/auth/get-session');
    expect((await session.json()).user.twoFactorEnabled).toBe(true);
  } finally {
    await page.goto('about:blank').catch(() => {});
    try {
      const account = accounts['editor-2fa']!;
      const login = await cleanup.post('/api/auth/sign-in/email', {
        data: { email: account.email, password: account.password },
        headers: { 'x-captcha-response': 'XXXX.DUMMY.TOKEN.XXXX' },
      });
      expect(login.ok()).toBe(true);
      const signedIn = await login.json();
      if (signedIn.twoFactorRedirect) {
        expect(secret).not.toBe('');
        const verified = await cleanup.post(
          '/api/auth/two-factor/verify-totp',
          { data: { code: totp(secret) } },
        );
        expect(verified.ok()).toBe(true);
        const disabled = await cleanup.post('/api/auth/two-factor/disable', {
          data: { password: account.password },
        });
        expect(disabled.ok()).toBe(true);
      }
      const final = await cleanup.get('/api/auth/get-session');
      expect(final.ok()).toBe(true);
      expect((await final.json()).user.twoFactorEnabled).toBe(false);
    } finally {
      await cleanup.dispose();
      await context.close();
    }
  }
});

test('alta simulada muestra error, códigos y exige guardarlos', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await mockTurnstile(page);
  const foreign: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (
      !req.isNavigationRequest() &&
      url.protocol.startsWith('http') &&
      url.origin !== new URL(page.url()).origin &&
      !url.hostname.endsWith('cloudflare.com')
    )
      foreign.push(url.origin);
  });
  let enableAttempts = 0;
  await page.route('**/api/auth/two-factor/enable', (route) =>
    ++enableAttempts === 1
      ? route.fulfill({ status: 400, json: { code: 'INVALID_PASSWORD' } })
      : route.fulfill({
          json: {
            method: 'totp',
            totpURI:
              'otpauth://totp/Fuerza:ejemplo?secret=JBSWY3DPEHPK3PXP&issuer=Fuerza',
            backupCodes: ['falso-uno', 'falso-dos'],
          },
        }),
  );
  let attempt = 0;
  await page.route('**/api/auth/two-factor/verify-totp', (route) =>
    ++attempt === 1
      ? route.fulfill({ status: 400, json: { code: 'INVALID_CODE' } })
      : route.fulfill({ json: { status: true } }),
  );
  await page.goto('/admin/cuenta');
  await expect(page.getByRole('heading', { name: 'Mi cuenta' })).toBeVisible({
    timeout: 30_000,
  });
  await page
    .getByRole('button', { name: 'Activar verificación en dos pasos' })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Confirma tu contraseña' }),
  ).toBeFocused();
  await page.locator('#two-password').fill('ejemplo');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.locator('#two-password')).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  await expect(page.locator('#two-password')).toHaveAccessibleDescription(
    'La contraseña actual no es correcta.',
  );
  await expect(page.locator('#two-password')).toBeFocused();
  await page.locator('#two-password').fill('ejemplo');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(
    page.getByRole('img', { name: 'Configura tu aplicación autenticadora' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.locator('#two-code').fill('123456');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'El código no es correcto.' }),
  ).toBeVisible();
  await expect(page.locator('#two-code')).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  await expect(page.locator('#two-code')).toHaveAccessibleDescription(
    'El código no es correcto. Revisa la hora de tu teléfono.',
  );
  await expect(page.locator('#two-code')).toBeFocused();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByText('falso-uno')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Terminar' })).toBeDisabled();
  await page.getByLabel('Guardé mis códigos en un lugar seguro').check();
  await expect(page.getByRole('button', { name: 'Terminar' })).toBeEnabled();
  expect(foreign).toEqual([]);
  await expectNoAxeViolations(page);
  await context.close();
});

test('límite de intentos y confirmación de cierre', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await mockTurnstile(page);
  let enableAttempts = 0;
  await page.route('**/api/auth/two-factor/enable', (route) =>
    ++enableAttempts === 1
      ? route.fulfill({ status: 400, json: { code: 'INVALID_PASSWORD' } })
      : route.fulfill({
          status: 429,
          headers: { 'x-retry-after': '4' },
          json: { code: 'TOO_MANY_ATTEMPTS' },
        }),
  );
  await page.route('**/api/auth/revoke-other-sessions', (route) =>
    route.fulfill({ json: { status: true } }),
  );
  await page.goto('/admin/cuenta');
  await expect(page.getByRole('heading', { name: 'Mi cuenta' })).toBeVisible({
    timeout: 30_000,
  });
  await page
    .getByRole('button', { name: 'Activar verificación en dos pasos' })
    .click();
  await page.locator('#two-password').fill('ejemplo');
  await page.getByRole('button', { name: 'Continuar' }).click();
  const enrollment = page
    .locator('section')
    .filter({ has: page.locator('#two-password') });
  await expect(enrollment.getByRole('alert')).toBeVisible();
  await enrollment.locator('#two-password').fill('ejemplo');
  await enrollment.getByRole('button', { name: 'Continuar' }).click();
  await expect(enrollment.getByRole('alert')).toHaveCount(0);
  await expect(enrollment.locator('#two-password')).not.toHaveAttribute(
    'aria-invalid',
    'true',
  );
  await expect(
    enrollment.getByRole('status').filter({ hasText: 'Demasiados intentos.' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continuar' })).toBeDisabled();
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await page.getByRole('button', { name: 'Cerrar las demás sesiones' }).click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toBeVisible();
  await expectNoAxeViolations(page);
  await dialog
    .getByRole('button', { name: 'Cerrar las demás sesiones' })
    .click();
  await expect(page.getByText('Cerramos tus otras sesiones.')).toBeVisible();
  await context.close();
});

test('admin sin 2FA ve el flujo abierto y no puede desactivarlo', async ({
  newContext,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin-sin-2fa.json',
  });
  const page = await context.newPage();
  await mockTurnstile(page);
  await page.goto('/admin/cuenta');
  await expect(
    page.getByRole('heading', { name: 'Confirma tu contraseña' }),
  ).toBeVisible({ timeout: 30_000 });
  await expect(
    page.getByText('Activa la verificación en dos pasos', { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Desactivar', exact: true }),
  ).toHaveCount(0);
  await expectNoAxeViolations(page);
  await context.close();
});

test('editor desactiva 2FA con contraseña', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await mockTurnstile(page);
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
  let submitted = false;
  let disableAttempts = 0;
  await page.route('**/api/auth/two-factor/disable', async (route) => {
    submitted = route.request().postDataJSON().password === 'ejemplo';
    await route.fulfill(
      ++disableAttempts === 1
        ? { status: 400, json: { code: 'INVALID_PASSWORD' } }
        : disableAttempts === 2
          ? {
              status: 429,
              headers: { 'x-retry-after': '1' },
              json: { code: 'TOO_MANY_ATTEMPTS' },
            }
          : { json: { status: true } },
    );
  });
  await page.goto('/admin/cuenta');
  await expect(page.getByRole('heading', { name: 'Mi cuenta' })).toBeVisible({
    timeout: 30_000,
  });
  await page.getByRole('button', { name: 'Desactivar', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expectNoAxeViolations(page);
  await dialog.getByLabel('Contraseña actual').fill('ejemplo');
  await dialog.getByRole('button', { name: 'Desactivar' }).click();
  await expect(dialog.getByLabel('Contraseña actual')).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  await expect(
    dialog.getByLabel('Contraseña actual'),
  ).toHaveAccessibleDescription('La contraseña actual no es correcta.');
  await expect(dialog.getByLabel('Contraseña actual')).toBeFocused();
  await dialog.getByLabel('Contraseña actual').fill('ejemplo');
  await dialog.getByRole('button', { name: 'Desactivar' }).click();
  await expect(dialog.getByRole('alert')).toHaveCount(0);
  await expect(dialog.getByLabel('Contraseña actual')).not.toHaveAttribute(
    'aria-invalid',
    'true',
  );
  await expect(
    dialog.getByRole('status').filter({ hasText: 'Demasiados intentos.' }),
  ).toBeVisible();
  await expect(
    dialog.getByRole('button', { name: 'Desactivar' }),
  ).toBeEnabled();
  await dialog.getByLabel('Contraseña actual').fill('ejemplo');
  await dialog.getByRole('button', { name: 'Desactivar' }).click();
  await expect(
    page.getByText('Verificación en dos pasos desactivada.'),
  ).toBeVisible();
  expect(submitted).toBe(true);
  await page.unrouteAll({ behavior: 'wait' });
  await context.close();
});

test('cambio de contraseña respeta la casilla de sesiones', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await mockTurnstile(page);
  let revoke: boolean | undefined;
  await page.route('**/api/auth/change-password', async (route) => {
    revoke = route.request().postDataJSON().revokeOtherSessions;
    await route.fulfill({ json: { status: true } });
  });
  await page.goto('/admin/cuenta');
  await expect(page.getByRole('heading', { name: 'Mi cuenta' })).toBeVisible({
    timeout: 30_000,
  });
  await page.locator('#current').fill('ejemplo');
  await page.locator('#next').fill('frase segura de ejemplo');
  await page.locator('#confirm').fill('frase segura de ejemplo');
  await page.getByLabel('Cerrar las demás sesiones').uncheck();
  await page.getByRole('button', { name: 'Cambiar contraseña' }).click();
  await expect(page.getByText('Contraseña actualizada.')).toBeVisible();
  expect(revoke).toBe(false);
  await context.close();
});
