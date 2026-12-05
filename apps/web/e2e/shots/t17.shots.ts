import { test } from '@playwright/test';
import { mockTurnstile } from '../fixtures/turnstile';
import { captureShot } from '../fixtures/shots';

// screenshot: editor
// screenshot: admin-forzado
// screenshot: qr
// screenshot: error-codigo
// screenshot: codigos
// screenshot: desactivar
// screenshot: sesiones
for (const width of [375, 1280] as const) {
  for (const state of [
    'editor',
    'admin-forzado',
    'qr',
    'error-codigo',
    'codigos',
    'desactivar',
    'sesiones',
  ] as const) {
    test(`${state}-${width}`, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        storageState: `e2e/.auth/${state === 'admin-forzado' ? 'admin-sin-2fa' : 'editor'}.json`,
      });
      const page = await context.newPage();
      await mockTurnstile(page);
      if (state === 'desactivar')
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
                value &&
                typeof value === 'object' &&
                'twoFactorEnabled' in value,
            ) as { twoFactorEnabled: number } | undefined;
            if (user) {
              user.twoFactorEnabled = data.length;
              data.push(true);
            }
          }
          await route.fulfill({ response, json: body });
        });
      await page.route('**/api/auth/two-factor/enable', (route) =>
        route.fulfill({
          json: {
            method: 'totp',
            totpURI:
              'otpauth://totp/Fuerza:ejemplo?secret=JBSWY3DPEHPK3PXP&issuer=Fuerza',
            backupCodes: [
              'EJEMPLO-UNO',
              'EJEMPLO-DOS',
              'EJEMPLO-TRES',
              'EJEMPLO-CUATRO',
            ],
          },
        }),
      );
      await page.route('**/api/auth/two-factor/verify-totp', (route) =>
        state === 'error-codigo'
          ? route.fulfill({ status: 400, json: { code: 'INVALID_CODE' } })
          : route.fulfill({ json: { status: true } }),
      );
      await page.goto('/admin/cuenta');
      await page
        .getByRole('heading', { name: 'Mi cuenta' })
        .waitFor({ timeout: 30_000 });
      if (['qr', 'error-codigo', 'codigos'].includes(state)) {
        await page
          .getByRole('button', { name: 'Activar verificación en dos pasos' })
          .click();
        await page.locator('#two-password').fill('ejemplo');
        await page.getByRole('button', { name: 'Continuar' }).click();
        await page
          .getByRole('link', { name: 'Abrir en la app autenticadora' })
          .waitFor({ timeout: 30_000 });
        if (state !== 'qr') {
          await page.getByRole('button', { name: 'Continuar' }).click();
          await page.locator('#two-code').fill('123456');
          await page.getByRole('button', { name: 'Continuar' }).click();
          await page
            .getByText(
              state === 'codigos'
                ? 'Guardé mis códigos en un lugar seguro'
                : 'El código no es correcto. Revisa la hora de tu teléfono.',
            )
            .waitFor();
        }
      }
      if (state === 'desactivar')
        await page
          .getByRole('button', { name: 'Desactivar', exact: true })
          .click();
      if (state === 'sesiones')
        await page
          .getByRole('button', { name: 'Cerrar las demás sesiones' })
          .click();
      await captureShot(page, 'T17', state, width, { fullPage: true });
      await context.close();
    });
  }
}
