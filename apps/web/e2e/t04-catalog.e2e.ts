import { test, expect } from './fixtures/test';
import type { Locator, Page } from '@playwright/test';

async function tabTo(page: Page, target: Locator) {
  for (let i = 0; i < 250; i++) {
    if (await target.evaluate((el) => document.activeElement === el)) return;
    await page.keyboard.press('Tab');
  }
  throw new Error('No se alcanzó el control con Tab');
}
import { expectNoAxeViolations } from './fixtures/axe';

test('catálogo, teclado y accesibilidad @axe', async ({ page }) => {
  test.setTimeout(90_000);
  const response = await page.goto('/dev/ui');
  if (process.env.FO_PREVIEW === '1') {
    expect(response?.status()).toBe(404);
    return;
  }
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole('heading', { name: 'Catálogo de interfaz' }),
  ).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#t04')).toContainText('Referencia visual');
  await expect(page.getByText('Publicado', { exact: true })).toBeVisible();
  await expectNoAxeViolations(page);
  const busyButton = page.locator('button[aria-busy]:not(:disabled)');
  const widthBefore = await busyButton.evaluate(
    (el) => (el as HTMLElement).offsetWidth,
  );
  await tabTo(page, busyButton);
  await page.keyboard.press('Enter');
  await expect(busyButton).toHaveAttribute('aria-busy', 'true');
  expect(
    await busyButton.evaluate((el) => (el as HTMLElement).offsetWidth),
  ).toBe(widthBefore);
  for (const [triggerName, dialogName, role] of [
    ['Abrir diálogo', 'Confirmar cambios', 'dialog'],
    ['Abrir confirmación destructiva', 'Eliminar nota', 'alertdialog'],
    ['Abrir hoja', 'Opciones', 'dialog'],
  ] as const) {
    const trigger = page.getByRole('button', {
      name: triggerName,
      exact: true,
    });
    await tabTo(page, trigger);
    await page.keyboard.press('Enter');
    const dialog = page.getByRole(role, { name: dialogName });
    await expect(dialog).toBeVisible();
    await expectNoAxeViolations(page);
    if (role === 'alertdialog') {
      await expect(
        dialog.getByRole('button', { name: 'Eliminar', exact: true }),
      ).toBeDisabled();
      await tabTo(page, dialog.getByRole('textbox'));
      await page.keyboard.type('Asamblea en el municipio');
      await expect(
        dialog.getByRole('button', { name: 'Eliminar', exact: true }),
      ).toBeEnabled();
    }
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab');
      expect(
        await dialog.evaluate((el) => el.contains(document.activeElement)),
      ).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  }
  const longTrigger = page.getByRole('button', { name: 'Abrir diálogo largo' });
  await tabTo(page, longTrigger);
  await page.keyboard.press('Enter');
  const longDialog = page.getByRole('dialog', { name: 'Revisar información' });
  await expect(longDialog).toBeVisible();
  await longDialog.locator('.max-h-4xl').evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  await expect(
    longDialog.getByRole('heading', { name: 'Revisar información' }),
  ).toBeInViewport();
  await expect(
    longDialog.getByRole('button', { name: 'Cerrar' }).first(),
  ).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(longTrigger).toBeFocused();
  const firstTab = page.getByRole('tab', { name: 'Biblioteca' });
  await tabTo(page, firstTab);
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Subir nueva' })).toBeFocused();
  const menu = page.getByRole('button', { name: 'Abrir menú', exact: true });
  await tabTo(page, menu);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('menuitem', { name: 'Editar' })).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Archivar' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  const undersized = await page
    .locator(
      'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), a[href], [role="checkbox"], [role="switch"], [role="radio"], [role="tab"]',
    )
    .evaluateAll((elements) =>
      elements.flatMap((el) => {
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return [];
        const pseudo = getComputedStyle(el, '::after');
        const width = Math.max(rect.width, parseFloat(pseudo.width) || 0);
        const height = Math.max(rect.height, parseFloat(pseudo.height) || 0);
        return width < 44 || height < 44
          ? [
              `${el.textContent?.trim()} ${el.outerHTML.slice(0, 500)}: ${width}x${height}`,
            ]
          : [];
      }),
    );
  expect(undersized).toEqual([]);
});

test('movimiento reducido elimina el desplazamiento', async ({ page }) => {
  test.skip(process.env.FO_PREVIEW === '1', 'Solo desarrollo');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/dev/ui');
  const button = page.getByRole('button', { name: 'Mostrar movimiento' });
  await expect(button).toBeVisible({ timeout: 30_000 });
  await button.click();
  const motion = page.locator('.motion-example');
  expect(await motion.evaluate((el) => getComputedStyle(el).translate)).toBe(
    'none',
  );
});
