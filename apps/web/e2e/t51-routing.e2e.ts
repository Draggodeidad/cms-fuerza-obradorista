import { test, expect } from './fixtures/test';
import { captureCspViolations } from './fixtures/csp';

test('navega por secciones nuevas del panel sin recargar ni violar CSP', async ({
  newContext,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  const violations = await captureCspViolations(page);
  await page.goto('/admin');
  await expect(page.getByRole('main')).toBeVisible({ timeout: 30_000 });
  await page.evaluate(() => {
    document.documentElement.dataset.t51 = 'misma-pagina';
  });

  const navigation = page.getByRole('navigation', {
    name: 'Navegación del panel',
  });
  for (const [label, path, heading] of [
    ['Notas', '/admin/notas', 'Notas'],
    ['Galería', '/admin/galeria', 'Álbumes'],
    ['Imágenes', '/admin/medios', 'Biblioteca de medios'],
  ]) {
    await navigation.getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`), { timeout: 30_000 });
    await expect(
      page.getByRole('heading', { name: heading, exact: true }),
    ).toBeVisible({
      timeout: 30_000,
    });
    await expect(page.locator('html')).toHaveAttribute(
      'data-t51',
      'misma-pagina',
    );
  }
  expect(violations).toEqual([]);
  await context.close();
});
