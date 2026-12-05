import { test, expect } from './fixtures/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/dev/ui#t09');
  await expect(page.locator('#t09')).toBeVisible({ timeout: 30_000 });
});

test('botón cerrar devuelve foco en conflicto y sesión expirada @teclado', async ({
  page,
}) => {
  for (const name of ['Abrir conflicto', 'Simular sesión expirada']) {
    const trigger = page.getByRole('button', { name, exact: true });
    await trigger.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Cerrar' }).click();
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  }
});

test('recuperar sesión devuelve foco al disparador @teclado', async ({
  page,
}) => {
  await page.route('**/api/auth/get-session', (route) =>
    route.fulfill({
      json: {
        user: {
          id: 'demo',
          name: 'Demo',
          email: 'demo@example.test',
          role: 'editor',
        },
      },
    }),
  );
  const trigger = page.getByRole('button', {
    name: 'Simular sesión expirada',
    exact: true,
  });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});
