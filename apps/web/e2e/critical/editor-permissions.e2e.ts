import { test, expect } from '../fixtures/test';

test('editor no puede eliminar una nota @critico', async ({
  newContext,
  isMobile,
}, testInfo) => {
  const editor = await newContext({
    storageState: 'e2e/.auth/editor.json',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const title = `T37 permisos ${testInfo.project.name} ${crypto.randomUUID()}`;
  const created = await editor.request.post('/api/admin/posts', {
    data: { title },
  });
  expect(created.status()).toBe(201);
  const { id } = (await created.json()) as { id: string };
  try {
    const page = await editor.newPage();
    await page.goto(`/admin/notas?q=${encodeURIComponent(title)}`);
    const actions = page.getByRole('main').getByRole('button', {
      name: `Acciones para ${title}`,
      exact: true,
    });
    await expect(actions).toBeVisible({ timeout: 30_000 });
    await actions.click();
    await expect(
      page
        .getByRole('menu')
        .getByRole('menuitem', { name: 'Eliminar definitivamente' }),
    ).toHaveCount(0);
    expect(
      (await editor.request.delete(`/api/admin/posts/${id}`)).status(),
    ).toBe(403);
    expect((await admin.request.get(`/api/admin/posts/${id}`)).status()).toBe(
      200,
    );
  } finally {
    expect(
      (await admin.request.delete(`/api/admin/posts/${id}`)).status(),
    ).toBe(204);
  }
});
