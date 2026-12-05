import { test, expect } from '../fixtures/test';

test('una red editada en el panel aparece en el pie @critico', async ({
  newContext,
  isMobile,
}) => {
  test.setTimeout(90_000);
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  const label = `T37 ${crypto.randomUUID()}`;
  const url = `https://example.test/${crypto.randomUUID()}`;
  const updatedUrl = `https://example.test/${crypto.randomUUID()}`;
  let id = '';
  try {
    await page.goto('/admin/redes');
    const region = page.getByRole('region', { name: 'Redes sociales' });
    await expect(region).toBeVisible({ timeout: 30_000 });
    await page.getByRole('button', { name: 'Agregar red' }).click();
    const form = page.getByRole('dialog', { name: 'Agregar red' });
    await form.getByLabel('URL').fill(url);
    await form.getByLabel('Etiqueta').fill(label);
    const created = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/admin/social-links') &&
        response.request().method() === 'POST',
    );
    await form.getByRole('button', { name: 'Guardar' }).click();
    const response = await created;
    expect(response.status()).toBe(201);
    ({ id } = (await response.json()) as { id: string });
    const row = region.getByRole('listitem').filter({ hasText: label });
    await expect(row).toBeVisible();
    await row.getByRole('button', { name: `Acciones de ${label}` }).click();
    await page.getByRole('menuitem', { name: 'Editar' }).click();
    const edit = page.getByRole('dialog', { name: 'Editar red' });
    await edit.getByLabel('URL').fill(updatedUrl);
    await edit.getByRole('button', { name: 'Guardar' }).click();
    await expect(edit).toBeHidden();
    await page.goto('/');
    await expect(
      page.getByRole('contentinfo').locator(`a[href="${updatedUrl}"]`),
    ).toHaveAttribute('href', updatedUrl);
  } finally {
    if (id)
      expect(
        (
          await context.request.delete(`/api/admin/social-links/${id}`)
        ).status(),
      ).toBe(204);
  }
});
