import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('la imagen en carga no produce violaciones de accesibilidad @axe', async ({
  page,
}) => {
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    '**/api/admin/media/019ab4d5-1234-7000-8000-000000000001',
    async (route) => {
      await pending;
      await route.fulfill({
        status: 404,
        json: { error: { code: 'NOT_FOUND', message: 'No existe' } },
      });
    },
  );
  try {
    await page.goto('/dev/ui#t12');
    const section = page.locator('#t12');
    await expect(section.getByLabel('Ejemplo')).toBeVisible({
      timeout: 30_000,
    });
    await section.getByLabel('Ejemplo').selectOption('image');
    const image = section.locator('[data-editor-media-id] img');
    await expect(image).toHaveCount(1);
    expect(
      (await new AxeBuilder({ page }).include('#t12').analyze()).violations,
    ).toEqual([]);
    await expect(image).toBeHidden();
  } finally {
    release();
  }
});
