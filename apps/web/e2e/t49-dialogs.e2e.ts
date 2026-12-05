import { test, expect } from './fixtures/test';
import type { Page, Locator } from '@playwright/test';
import { expectNoAxeViolations } from './fixtures/axe';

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

async function openDialog(
  page: Page,
  name: string,
): Promise<{ dialog: Locator; trigger: Locator }> {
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
    const trigger = picker.getByRole('button', {
      name: 'Editar texto alternativo y crédito: primera.jpg',
    });
    await trigger.click();
    return {
      dialog: page.getByRole('dialog', {
        name: 'Editar texto alternativo y crédito',
      }),
      trigger,
    };
  }
  await page.goto('/dev/ui#t09');
  await expect(page.locator('#t09')).toBeVisible({ timeout: 30_000 });
  const trigger = page.getByRole('button', {
    name: name === 'conflicto' ? 'Abrir conflicto' : 'Simular sesión expirada',
    exact: true,
  });
  await trigger.click();
  return { dialog: page.getByRole('dialog'), trigger };
}

for (const width of [375, 1280]) {
  for (const name of ['media', 'conflicto', 'sesion']) {
    test(`${name} ${width} geometría, foco y accesibilidad @axe`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 667 });
      const { dialog, trigger } = await openDialog(page, name);
      await expect(dialog).toBeVisible();
      if (name === 'media')
        await dialog.getByLabel('Texto alternativo').focus();
      await page.evaluate(() =>
        Promise.all(
          document
            .getAnimations()
            .filter((a) => a.effect?.getTiming().iterations !== Infinity)
            .map((a) => a.finished.catch(() => undefined)),
        ),
      );
      const box = await dialog.boundingBox();
      expect(box).not.toBeNull();
      if (!box) throw new Error('Diálogo sin caja');
      if (width === 375) {
        expect(Math.abs(box.width - width)).toBeLessThanOrEqual(1);
        expect(Math.abs(box.height - 667)).toBeLessThanOrEqual(1);
      } else {
        expect(box.width).toBeLessThan(width - 100);
        expect(box.height).toBeLessThan(667);
      }
      const footer = dialog.locator('[data-slot="dialog-footer"]');
      await expect(footer).toBeInViewport();
      const footerBox = await footer.boundingBox();
      expect(footerBox).not.toBeNull();
      if (!footerBox) throw new Error('Pie sin caja');
      expect(footerBox.y).toBeGreaterThanOrEqual(0);
      expect(footerBox.y + footerBox.height).toBeLessThanOrEqual(668);
      expect(
        await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
      ).toBe(true);
      await expectNoAxeViolations(page);
      for (let i = 0; i < 8; i++) {
        await page.keyboard.press('Tab');
        expect(
          await dialog.evaluate((el) => el.contains(document.activeElement)),
        ).toBe(true);
      }
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
    });
  }
}
