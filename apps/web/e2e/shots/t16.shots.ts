import { test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.describe.configure({ mode: 'serial' });
import { mockTurnstile } from '../fixtures/turnstile';
import { captureShot } from '../fixtures/shots';

// screenshot: inicial
// screenshot: errores
// screenshot: actual-incorrecta
// screenshot: sesion-fallida
// screenshot: exito
for (const width of [375, 1280] as const) {
  for (const state of [
    'inicial',
    'errores',
    'actual-incorrecta',
    'sesion-fallida',
  ] as const) {
    test(`${state}-${width}`, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        storageState: 'e2e/.auth/editor-temporal.json',
      });
      const page = await context.newPage();
      await mockTurnstile(page);
      await page.goto('/admin/cuenta/contrasena');
      await page.getByText('Verificación lista.').waitFor();
      if (state !== 'inicial') {
        if (state !== 'errores') {
          await page
            .getByLabel('Contraseña actual', { exact: true })
            .fill('incorrecta');
          await page
            .getByLabel('Contraseña nueva', { exact: true })
            .fill('nueva-contraseña-segura');
          await page
            .getByLabel('Confirma la contraseña nueva', { exact: true })
            .fill('nueva-contraseña-segura');
        }
        if (state === 'sesion-fallida') {
          await page.route('**/api/auth/change-password', (route) =>
            route.fulfill({ json: { status: true } }),
          );
          await page.route('**/api/auth/get-session', (route) =>
            route.fulfill({ status: 500 }),
          );
        }
        await page.getByRole('button', { name: 'Guardar contraseña' }).click();
        if (state === 'sesion-fallida')
          await page.getByText(/La contraseña ya cambió/).waitFor();
        if (state === 'errores')
          await page.getByText('Completa este campo.').first().waitFor();
        if (state === 'actual-incorrecta')
          await page
            .getByText('La contraseña actual no es correcta.')
            .waitFor();
      }
      await captureShot(page, 'T16', state, width, { fullPage: true });
      await context.close();
    });
  }
}

test('exito real en ambas anchuras', async ({ browser }) => {
  const accounts = JSON.parse(
    await readFile('.wrangler/demo-accounts.json', 'utf8'),
  ) as Record<string, { password: string }>;
  const context = await browser.newContext({
    storageState: 'e2e/.auth/editor-temporal.json',
    extraHTTPHeaders: { 'cf-connecting-ip': '198.18.16.201' },
  });
  const page = await context.newPage();
  await mockTurnstile(page);
  await page.goto('/admin/cuenta/contrasena');
  await page.getByText('Verificación lista.').waitFor();
  await page
    .getByLabel('Contraseña actual', { exact: true })
    .fill(accounts['editor-temporal']!.password);
  await page
    .getByLabel('Contraseña nueva', { exact: true })
    .fill('nueva-contraseña-segura');
  await page
    .getByLabel('Confirma la contraseña nueva', { exact: true })
    .fill('nueva-contraseña-segura');
  await page.getByRole('button', { name: 'Guardar contraseña' }).click();
  await page.waitForURL('**/admin');
  await page.getByRole('heading', { name: 'Panel' }).waitFor();
  for (const width of [375, 1280] as const)
    await captureShot(page, 'T16', 'exito', width);
  await context.close();
});
