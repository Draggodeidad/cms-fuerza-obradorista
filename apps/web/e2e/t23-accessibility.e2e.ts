import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

test.use({ storageState: 'e2e/.auth/admin.json' });
test('editor vacío es accesible y no desborda @axe', async ({
  page,
  context,
}) => {
  const created = await context.request.post('/api/admin/albums', {
    data: { title: 'Accesibilidad T23' },
  });
  expect(created.ok()).toBe(true);
  const album = (await created.json()) as { id: string };
  try {
    await page.goto(`/admin/galeria/${album.id}`);
    await expect(
      page.getByRole('main').getByRole('heading', { name: 'Editar álbum' }),
    ).toBeVisible({ timeout: 30_000 });
    await expectNoAxeViolations(page);
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
  } finally {
    expect(
      (
        await context.request.delete(`/api/admin/albums/${album.id}`, {
          data: {},
        })
      ).ok(),
    ).toBe(true);
  }
});
