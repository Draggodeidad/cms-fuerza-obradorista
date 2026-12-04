import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

for (const [path, button, title] of [
  ['/admin/galeria', 'Nuevo álbum', 'Nuevo álbum'],
  ['/admin/redes', 'Agregar red', 'Agregar red'],
  ['/admin/usuarios', 'Nueva cuenta', 'Nueva cuenta'],
  ['/admin/medios', 'Subir imágenes', 'Subir imágenes'],
] as const) {
  test(`${title} @axe @teclado`, async ({ newContext, isMobile }) => {
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    await page.goto(path);
    const trigger = page.getByRole('button', { name: button, exact: true });
    await expect(trigger).toBeVisible({ timeout: 30_000 });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: title });
    await expect(dialog).toBeVisible();
    await expectNoAxeViolations(page);
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab');
      expect(
        await dialog.evaluate((element) =>
          element.contains(document.activeElement),
        ),
      ).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}
