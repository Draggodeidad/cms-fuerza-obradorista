import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

test('catálogo y diálogos accesibles @axe', async ({ page }) => {
  test.setTimeout(60_000);
  const response = await page.goto('/dev/ui');
  if (process.env.FO_PREVIEW === '1') {
    expect(response?.status()).toBe(404);
    return;
  }
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole('heading', { name: 'Catálogo de interfaz' }),
  ).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText('Publicado', { exact: true })).toBeVisible();
  await expectNoAxeViolations(page);
  const trigger = page.getByRole('button', { name: 'Abrir diálogo' });
  await trigger.click();
  await expect(
    page.getByRole('dialog', { name: 'Confirmar cambios' }),
  ).toBeVisible();
  await expectNoAxeViolations(page);
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await page.getByRole('button', { name: 'Abrir hoja' }).click();
  await expect(page.getByRole('dialog', { name: 'Opciones' })).toBeVisible();
  await expectNoAxeViolations(page);
  await page.keyboard.press('Escape');
});
