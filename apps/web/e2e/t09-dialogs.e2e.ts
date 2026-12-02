import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

test.beforeEach(async ({ page }) => {
  await page.goto('/dev/ui');
  await expect(page.locator('#t09')).toBeVisible({ timeout: 30_000 });
});

test('confirmación destructiva exacta y teclado @axe', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Abrir eliminación' });
  await trigger.click();
  const dialog = page.getByRole('alertdialog');
  const action = dialog.getByRole('button', { name: 'Eliminar', exact: true });
  const input = dialog.getByLabel('Nombre exacto: Nota de ejemplo');
  await expect(action).toBeDisabled();
  await input.fill('nota de ejemplo');
  await expect(action).toBeDisabled();
  await input.fill('Nota de ejemplo ');
  await expect(action).toBeDisabled();
  await input.fill('Nota de ejemplo');
  await expect(action).toBeEnabled();
  await expectNoAxeViolations(page);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('recupera respaldo y protege navegación interna', async ({ page }) => {
  const field = page.getByLabel('Contenido de ejemplo');
  await field.fill('Trabajo local');
  await expect(
    page.getByRole('status').filter({ hasText: 'Tienes cambios sin guardar' }),
  ).toBeVisible();
  await page.reload();
  await expect(page.locator('#t09')).toBeVisible({ timeout: 30_000 });
  await page
    .getByRole('button', { name: 'Recuperar la versión local' })
    .click();
  await expect(field).toHaveValue('Trabajo local');
  await page.evaluate(() => {
    const a = document.createElement('a');
    a.href = '/admin/login';
    a.textContent = 'Navegar';
    document.querySelector('#t09')?.prepend(a);
  });
  await page.getByRole('link', { name: 'Navegar' }).click();
  await expect(page.getByRole('alertdialog')).toBeVisible();
});

test('sesión expirada conserva respaldo y abre login en otra pestaña', async ({
  page,
}) => {
  await page.getByLabel('Contenido de ejemplo').fill('Texto pendiente');
  await page.getByRole('button', { name: 'Simular sesión expirada' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('Tu sesión expiró')).toBeVisible();
  await expect(
    dialog.getByRole('link', { name: 'Iniciar sesión en otra pestaña' }),
  ).toHaveAttribute('target', '_blank');
  await expectNoAxeViolations(page);
});

test('recupera sesión del mismo usuario sin perder el formulario', async ({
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
  const field = page.getByLabel('Contenido de ejemplo');
  await field.fill('Cambios pendientes');
  await page.getByRole('button', { name: 'Simular sesión expirada' }).click();
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(field).toHaveValue('Cambios pendientes');
});

test('ofrece copia manual si falla el portapapeles', async ({ page }) => {
  await page.getByLabel('Contenido de ejemplo').fill('Cambios para copiar');
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('sin permiso')) },
    }),
  );
  await page.getByRole('button', { name: 'Abrir conflicto' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Copiar mis cambios' }).click();
  await expect(dialog.getByRole('textbox')).toHaveValue('Cambios para copiar');
  await expectNoAxeViolations(page);
});
