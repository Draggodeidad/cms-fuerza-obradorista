import { test } from '@playwright/test';
import { captureShot } from '../fixtures/shots';
// screenshot: nota-borrador
// screenshot: nota-publicada
// screenshot: nota-archivada
// screenshot: album-borrador
// screenshot: album-publicado
// screenshot: album-archivado
// screenshot: requisitos
// screenshot: direccion-error
// screenshot: direccion-valida
// screenshot: direccion-foco
for (const width of [375, 1280] as const) {
  for (const name of [
    'nota-borrador',
    'nota-publicada',
    'nota-archivada',
    'album-borrador',
    'album-publicado',
    'album-archivado',
    'requisitos',
    'direccion-error',
    'direccion-valida',
    'direccion-foco',
  ] as const) {
    test(`${name}-${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      if (name === 'requisitos')
        await page.route('**/api/demo/editorial/publish', async (route) => {
          await route.fulfill({
            status: 400,
            json: {
              error: {
                code: 'PUBLISH_REQUIREMENTS',
                message: 'Completa los requisitos',
                details: {
                  missing: [
                    { field: 'title' },
                    { field: 'contentJson.images.altText', mediaId: '2' },
                  ],
                },
              },
            },
          });
        });
      await page.goto('/dev/ui');
      await page.locator('#t14-title').waitFor({ timeout: 30_000 });
      await page.addStyleTag({
        content: '#t05 .fixed { display: none !important; }',
      });
      if (name.startsWith('album'))
        await page.locator('#t14 select').first().selectOption('album');
      if (name.includes('publicad'))
        await page.locator('#t14 select').nth(1).selectOption('published');
      if (name.includes('archivad'))
        await page.locator('#t14 select').nth(1).selectOption('archived');
      if (name === 'requisitos')
        await page
          .locator('#t14')
          .getByRole('button', { name: 'Publicar', exact: true })
          .click();
      if (name === 'direccion-error')
        await page.getByLabel('Error de dirección').check();
      if (name === 'direccion-foco') {
        await page.locator('#t14-field-contentJson-images-altText-2').focus();
        await page.keyboard.press('Tab');
      }
      await captureShot(page, 'T14', name, width, {
        selector:
          name.startsWith('direccion-') && name !== 'direccion-foco'
            ? '#t14 > section > div:last-child'
            : '#t14 > section',
      });
    });
  }
}
