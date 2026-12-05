import { test } from '@playwright/test';
import { mockTurnstile } from '../fixtures/turnstile';
import { captureShot } from '../fixtures/shots';

// screenshot: inicial
// screenshot: cargando
// screenshot: credenciales-invalidas
// screenshot: turnstile-fallido
// screenshot: limite
// screenshot: foco-totp
// screenshot: totp
// screenshot: codigo-invalido
// screenshot: respaldo
// screenshot: desafio-vencido
// screenshot: bloqueada
const names = [
  'inicial',
  'cargando',
  'credenciales-invalidas',
  'turnstile-fallido',
  'limite',
  'totp',
  'foco-totp',
  'codigo-invalido',
  'respaldo',
  'desafio-vencido',
  'bloqueada',
] as const;
for (const width of [375, 1280] as const) {
  for (const name of names) {
    test(`${name}-${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await mockTurnstile(page);
      await page.goto('/admin/login');
      await page.getByText('Verificación lista.').waitFor();
      if (name !== 'inicial') {
        await page
          .getByLabel('Correo electrónico')
          .fill('editor@example.invalid');
        await page.getByLabel('Contraseña', { exact: true }).fill('contraseña');
        await page.route('**/api/auth/sign-in/email', async (route) => {
          if (name === 'cargando') {
            await new Promise((resolve) => setTimeout(resolve, 5000));
            return route.abort();
          }
          if (name === 'limite')
            return route.fulfill({
              status: 429,
              headers: { 'x-retry-after': '60' },
              json: { message: 'limit' },
            });
          const codes: Record<string, string> = {
            'credenciales-invalidas': 'INVALID_EMAIL_OR_PASSWORD',
            'turnstile-fallido': 'VERIFICATION_FAILED',
            bloqueada: 'BANNED_USER',
          };
          const code = codes[name];
          return code
            ? route.fulfill({ status: 403, json: { code } })
            : route.fulfill({
                json: { twoFactorRedirect: true, twoFactorMethods: ['totp'] },
              });
        });
        if (name === 'foco-totp') {
          await page
            .getByRole('button', { name: 'Entrar', exact: true })
            .focus();
          await page.keyboard.press('Enter');
        } else {
          await page
            .getByRole('button', { name: 'Entrar', exact: true })
            .click();
        }
        if (name === 'cargando')
          await page.getByRole('button', { name: 'Entrando…' }).waitFor();
        else if (name === 'credenciales-invalidas')
          await page
            .getByText('El correo o la contraseña son incorrectos.')
            .waitFor();
        else if (name === 'turnstile-fallido')
          await page
            .getByText('No se pudo verificar. Inténtalo de nuevo.')
            .waitFor();
        else if (name === 'limite')
          await page
            .getByRole('paragraph')
            .filter({ hasText: /demasiados intentos/i })
            .waitFor();
        else if (name === 'bloqueada')
          await page
            .getByRole('heading', { name: 'Cuenta bloqueada' })
            .waitFor();
        else {
          await page.getByLabel('Código de verificación').waitFor();
          if (name === 'respaldo' || name === 'desafio-vencido')
            await page
              .getByRole('button', { name: 'Usar un código de respaldo' })
              .click();
          if (name === 'codigo-invalido') {
            await page.route('**/api/auth/two-factor/verify-totp', (route) =>
              route.fulfill({ status: 400, json: { code: 'INVALID_CODE' } }),
            );
            await page.getByLabel('Código de verificación').fill('123456');
            await page.getByText('El código no es correcto.').waitFor();
          }
          if (name === 'desafio-vencido') {
            await page.route(
              '**/api/auth/two-factor/verify-backup-code',
              (route) =>
                route.fulfill({
                  status: 400,
                  json: { code: 'INVALID_TWO_FACTOR_COOKIE' },
                }),
            );
            await page
              .getByLabel('Código de respaldo', { exact: true })
              .fill('respaldo');
            await page
              .getByRole('button', { name: 'Verificar', exact: true })
              .click();
            await page
              .getByText('La verificación expiró. Inicia sesión de nuevo.')
              .waitFor();
          }
        }
      }
      await captureShot(page, 'T15', name, width);
    });
  }
}
