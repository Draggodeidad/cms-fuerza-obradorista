import { test } from '@playwright/test';
import { mockTurnstile } from '../fixtures/turnstile';
import { captureShot } from '../fixtures/shots';

// screenshot: carga
// screenshot: listo
// screenshot: error
// screenshot: aviso
for (const width of [375, 1280] as const) {
  for (const state of ['carga', 'listo', 'error', 'aviso'] as const) {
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
      if (state === 'listo' || state === 'aviso')
        await section.getByText('Verificación lista.').waitFor();
      if (state === 'error') await section.getByRole('alert').waitFor();
      if (state === 'aviso')
        await section.getByRole('button', { name: 'Mostrar aviso' }).click();
      await captureShot(
        page,
        'T03',
        state,
        width,
        state === 'aviso' ? { fullPage: false } : { selector: '#t03' },
      );
    });
  }
}
