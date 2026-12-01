import { test } from '@playwright/test';
import { mockTurnstile } from '../fixtures/turnstile';
import { captureShot } from '../fixtures/shots';

// screenshot: carga
// screenshot: listo
// screenshot: error
// screenshot: aviso
// screenshot: aviso-error
// screenshot: aviso-info
// screenshot: aviso-accion
for (const width of [375, 1280] as const) {
  for (const state of [
    'carga',
    'listo',
    'error',
    'aviso',
    'aviso-error',
    'aviso-info',
    'aviso-accion',
  ] as const) {
    test(`${state}-${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      if (state === 'carga')
        await page.route(
          'https://challenges.cloudflare.com/turnstile/v0/api.js*',
          () => new Promise(() => {}),
        );
      else if (state === 'error')
        await page.route(
          'https://challenges.cloudflare.com/turnstile/v0/api.js*',
          (route) => route.abort(),
        );
      else await mockTurnstile(page);
      await page.goto('/dev/ui#t03', { waitUntil: 'domcontentloaded' });
      const section = page.locator('#t03');
      await section
        .getByRole('heading', { name: 'Verificación y avisos' })
        .waitFor();
      if (state === 'listo' || state.startsWith('aviso'))
        await section.getByText('Verificación lista.').waitFor();
      if (state === 'error') await section.getByRole('alert').waitFor();
      if (state === 'aviso')
        await section
          .getByRole('button', { name: 'Mostrar aviso', exact: true })
          .click();
      const toastButtons = {
        'aviso-error': 'Mostrar error',
        'aviso-info': 'Mostrar información',
        'aviso-accion': 'Mostrar aviso con acción',
      } as const;
      if (state in toastButtons)
        await section
          .getByRole('button', {
            name: toastButtons[state as keyof typeof toastButtons],
          })
          .click();
      await captureShot(
        page,
        'T03',
        state,
        width,
        state.startsWith('aviso') ? { fullPage: false } : { selector: '#t03' },
      );
    });
  }
}

// screenshot: sesion-no-leida
for (const width of [375, 1280] as const) {
  test(`sesion-no-leida-${width}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      storageState: 'e2e/.auth/editor.json',
    });
    const page = await context.newPage();
    await page.goto('/admin');
    await page.getByRole('heading', { name: 'Panel' }).waitFor();
    await page.route('**/api/auth/get-session', (route) =>
      route.fulfill({ status: 500 }),
    );
    await page.evaluate(() =>
      window.dispatchEvent(new Event('fo:session-gate')),
    );
    await page
      .getByText('No se pudo comprobar tu sesión. Inténtalo de nuevo.')
      .waitFor();
    await captureShot(page, 'T03', 'sesion-no-leida', width, {
      fullPage: false,
    });
    await context.close();
  });
}
