import { test, expect } from '@playwright/test';
import { captureShot } from '../fixtures/shots';

// screenshot: una
// screenshot: lote
// screenshot: arrastrando
// screenshot: sesion-401
// screenshot: fin-lote
// screenshot: cola
// screenshot: comprimiendo
// screenshot: subiendo
// screenshot: no-confirmada
// screenshot: listo
// screenshot: error-413
// screenshot: error-415
// screenshot: error-red
for (const width of [375, 1280] as const) {
  for (const state of [
    'una',
    'lote',
    'arrastrando',
    'sesion-401',
    'fin-lote',
    'cola',
    'comprimiendo',
    'subiendo',
    'listo',
    'no-confirmada',
    'error-413',
    'error-415',
    'error-red',
  ] as const) {
    test(`${state}-${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      if (state === 'subiendo') {
        await page.addInitScript(() => {
          const send = XMLHttpRequest.prototype.send;
          XMLHttpRequest.prototype.send = function (...args) {
            setTimeout(
              () =>
                this.upload.dispatchEvent(
                  new ProgressEvent('progress', {
                    lengthComputable: true,
                    loaded: 45,
                    total: 100,
                  }),
                ),
              100,
            );
            return send.apply(this, args);
          };
        });
      }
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
        else if (state === 'sesion-401')
          await route.fulfill({ status: 401, json: {} });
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
        else
          await route.fulfill({
            status: 201,
            json:
              state === 'no-confirmada'
                ? { id: 'test' }
                : {
                    id: 'test',
                    r2Key: 'test',
                    thumbR2Key: 'thumb',
                    url: '/media/test',
                    thumbUrl: '/media/thumb',
                    originalName: 'fotografia.webp',
                    mimeType: 'image/webp',
                    sizeBytes: 10,
                    width: 100,
                    height: 80,
                    altText: '',
                    credit: null,
                    uploadedBy: null,
                    createdAt: '2026-01-01T00:00:00.000Z',
                    updatedAt: '2026-01-01T00:00:00.000Z',
                  },
          });
      });
      await page.goto(state === 'una' ? '/dev/ui?single#t10' : '/dev/ui#t10');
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
        .setInputFiles(
          ['cola', 'lote', 'fin-lote'].includes(state) ? [file, file] : [file],
        );
      if (state === 'arrastrando') {
        await section.getByRole('group').dispatchEvent('dragenter', {
          dataTransfer: await page.evaluateHandle(() => {
            const dt = new DataTransfer();
            dt.items.add(new File(['x'], 'foto.png', { type: 'image/png' }));
            return dt;
          }),
        });
      }
      const text = {
        una: 'Lista',
        lote: 'Lista',
        arrastrando: 'Lista',
        'sesion-401': 'Tu sesión terminó',
        'fin-lote': 'Lista',
        cola: 'En cola',
        comprimiendo: 'Preparando imagen',
        subiendo: 'Subiendo',
        listo: 'Lista',
        'no-confirmada': 'La imagen pudo guardarse',
        'error-413': 'La imagen es demasiado grande.',
        'error-415': 'Este formato no es compatible.',
        'error-red': 'No hay conexión.',
      }[state];
      await expect(
        section.getByText(text, { exact: false }).first(),
      ).toBeVisible();
      if (state === 'subiendo')
        await expect(section.getByText('45%')).toBeVisible();
      await section.scrollIntoViewIfNeeded();
      await captureShot(page, 'T10', state, width, { selector: '#t10' });
    });
  }
}
