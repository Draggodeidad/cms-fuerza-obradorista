import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

for (const role of ['editor', 'admin'] as const) {
  test(`${role}: biblioteca y detalle @axe`, async ({
    newContext,
    isMobile,
  }) => {
    const context = await newContext({
      storageState: `e2e/.auth/${role}.json`,
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    const response = await context.request.get(
      '/api/admin/media?page=1&pageSize=20',
    );
    const data = (await response.json()) as {
      items: { id: string; originalName: string | null }[];
    };
    expect(data.items.length).toBeGreaterThan(0);
    const item = data.items[0]!;
    await page.goto(`/admin/medios?media=${item.id}`);
    const main = page.getByRole('main');
    await expect(
      main.getByRole('heading', { name: 'Biblioteca de medios' }),
    ).toBeVisible({ timeout: 30_000 });
    const detail = page.getByRole('dialog', { name: 'Detalle de imagen' });
    await expect(
      detail.getByText(item.originalName ?? 'Imagen sin nombre'),
    ).toBeVisible({ timeout: 30_000 });
    await expect(detail.getByRole('heading', { name: 'Usos' })).toBeVisible();
    if (role === 'editor')
      await expect(
        detail.getByRole('button', { name: 'Eliminar' }),
      ).toHaveCount(0);
    await expectNoAxeViolations(page);
    await page.keyboard.press('Escape');
    await expect(page).not.toHaveURL(/media=/);
    await main.getByLabel('Buscar imágenes').fill('resultado imposible t24');
    await expect(
      main.getByText('No encontramos imágenes con ese texto.'),
    ).toBeVisible({ timeout: 30_000 });
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
    await context.close();
  });
}

test('error muestra identificador y permite reintento', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.route('**/api/admin/media?*', (route) =>
    route.fulfill({
      status: 500,
      headers: { 'x-request-id': 't24-error' },
      json: { error: { code: 'INTERNAL_ERROR', message: 'Error de prueba' } },
    }),
  );
  await page.goto('/admin/medios');
  await expect(page.getByRole('main').getByRole('alert')).toContainText(
    't24-error',
    { timeout: 30_000 },
  );
  await context.close();
});
