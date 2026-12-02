import { test, expect } from '@playwright/test';
import { captureShot } from '../fixtures/shots';

// screenshot: cola
// screenshot: comprimiendo
// screenshot: subiendo
// screenshot: listo
// screenshot: error-413
// screenshot: error-415
// screenshot: error-red
for (const width of [375, 1280] as const) {
  for (const state of [
    'cola',
    'comprimiendo',
    'subiendo',
    'listo',
    'error-413',
    'error-415',
    'error-red',
  ] as const) {
    test(`${state}-${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      if (state === 'cola' || state === 'comprimiendo') {
        await page.addInitScript(() => {
          const original = window.createImageBitmap;
          window.createImageBitmap = ((
            ...args: Parameters<typeof createImageBitmap>
          ) =>
            new Promise((resolve) =>
              setTimeout(() => resolve(original(...args)), 30000),
            )) as typeof createImageBitmap;
        });
      }
      await page.route('**/api/admin/media', async (route) => {
        if (state === 'subiendo')
          await new Promise((resolve) => setTimeout(resolve, 30000));
        else if (state === 'error-red') await route.abort();
        else if (state === 'error-413' || state === 'error-415')
          await route.fulfill({
            status: state === 'error-413' ? 413 : 415,
            json: {
              error: {
                code:
                  state === 'error-413'
                    ? 'PAYLOAD_TOO_LARGE'
                    : 'UNSUPPORTED_MEDIA_TYPE',
                message:
                  state === 'error-413'
                    ? 'La imagen es demasiado grande.'
                    : 'Este formato no es compatible.',
              },
            },
          });
        else await route.fulfill({ status: 201, json: { id: 'test' } });
      });
      await page.goto('/dev/ui#t10');
      const section = page.locator('#t10');
      await section
        .getByRole('button', { name: 'Seleccionar imágenes' })
        .waitFor();
      const bytes = await page.evaluate(async () => {
        const canvas = document.createElement('canvas');
        canvas.width = 100;
        canvas.height = 80;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = '#789';
        ctx.fillRect(0, 0, 100, 80);
        const blob = await new Promise<Blob>((resolve) =>
          canvas.toBlob((value) => resolve(value!), 'image/png'),
        );
        return Array.from(new Uint8Array(await blob.arrayBuffer()));
      });
      const file = {
        name: 'fotografia.png',
        mimeType: 'image/png',
        buffer: Buffer.from(bytes),
      };
      await section
        .locator('input[type=file]')
        .setInputFiles(state === 'cola' ? [file, file] : [file]);
      const text = {
        cola: 'En cola',
        comprimiendo: 'Preparando imagen',
        subiendo: 'Subiendo',
        listo: 'Lista',
        'error-413': 'La imagen es demasiado grande.',
        'error-415': 'Este formato no es compatible.',
        'error-red': 'No hay conexión.',
      }[state];
      await expect(section.getByText(text, { exact: false })).toBeVisible();
      await section.scrollIntoViewIfNeeded();
      await captureShot(page, 'T10', state, width, { selector: '#t10' });
    });
  }
}
