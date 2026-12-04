import { test, expect } from '@playwright/test';
import { captureShot } from '../fixtures/shots';

// screenshot: media
// screenshot: conflicto
// screenshot: sesion
const item = {
  id: 'primera',
  r2Key: 'primera',
  thumbR2Key: 'primera',
  url: '/media/demo',
  thumbUrl: '/media/demo',
  originalName: 'primera.jpg',
  mimeType: 'image/jpeg',
  sizeBytes: 10,
  width: 100,
  height: 100,
  altText: '',
  credit: null,
  uploadedBy: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};
for (const width of [375, 1280] as const) {
  for (const name of ['media', 'conflicto', 'sesion'] as const) {
    test(`${name}-${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      if (name === 'media') {
        await page.route('**/api/admin/media**', (route) =>
          route.fulfill({
            json: { items: [item], page: 1, pageSize: 20, total: 1 },
          }),
        );
        await page.goto('/dev/ui#t11');
        await expect(page.locator('#t11')).toBeVisible({ timeout: 30_000 });
        await page.getByRole('button', { name: 'Elegir portada' }).click();
        const picker = page.getByRole('dialog', { name: 'Elegir imágenes' });
        await picker.getByRole('button', { name: /^primera\.jpg/ }).click();
        await picker
          .getByRole('button', {
            name: 'Editar texto alternativo y crédito: primera.jpg',
          })
          .click();
        await expect(
          page.getByRole('dialog', {
            name: 'Editar texto alternativo y crédito',
          }),
        ).toBeVisible();
      } else {
        await page.goto('/dev/ui#t09');
        await expect(page.locator('#t09')).toBeVisible({ timeout: 30_000 });
        await page
          .getByRole('button', {
            name:
              name === 'conflicto'
                ? 'Abrir conflicto'
                : 'Simular sesión expirada',
            exact: true,
          })
          .click();
        await expect(page.getByRole('dialog')).toBeVisible();
      }
      await captureShot(page, 'T49', name, width, { fullPage: false });
    });
  }
}
