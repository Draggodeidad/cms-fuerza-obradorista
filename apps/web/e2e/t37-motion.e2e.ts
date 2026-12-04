import { test, expect } from './fixtures/test';

test('visor respeta movimiento reducido @movimiento', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/galeria/album-demo-1');
  const trigger = page.getByRole('button', { name: /Abrir foto 1 de/ });
  await expect(trigger).toBeEnabled();
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Visor de fotos' });
  await expect(dialog).toBeVisible();
  const target = dialog.locator('[role=presentation]');
  await target.dispatchEvent('pointerdown', {
    pointerId: 1,
    pointerType: 'touch',
    clientX: 200,
    clientY: 200,
  });
  await target.dispatchEvent('pointermove', {
    pointerId: 1,
    pointerType: 'touch',
    clientX: 50,
    clientY: 200,
  });
  await expect(dialog.locator('img')).toHaveCSS('transform', 'none');
  await target.dispatchEvent('pointerup', {
    pointerId: 1,
    pointerType: 'touch',
    clientX: 50,
    clientY: 200,
  });
  await expect(dialog.locator('[aria-live]')).toContainText('2 de');
});

test('diálogo del panel respeta movimiento reducido @movimiento', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    reducedMotion: 'reduce',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  await page.goto('/admin/galeria');
  const trigger = page.getByRole('button', { name: 'Nuevo álbum' });
  await expect(trigger).toBeVisible({ timeout: 30_000 });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Nuevo álbum' });
  await expect(dialog).toBeVisible();
  const transitions = await dialog.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      property: style.transitionProperty,
      duration: style.transitionDuration,
      transform: style.transform,
    };
  });
  expect(transitions.transform).toBe('none');
  expect(
    transitions.duration
      .split(',')
      .every(
        (duration) =>
          parseFloat(duration) * (duration.trim().endsWith('ms') ? 1 : 1000) <=
          120,
      ),
  ).toBe(true);
});
