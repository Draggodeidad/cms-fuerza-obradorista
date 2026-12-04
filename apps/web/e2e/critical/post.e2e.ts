import { readFile } from 'node:fs/promises';
import { test, expect } from '../fixtures/test';
import { mockTurnstile } from '../fixtures/turnstile';

test('inicia sesión, crea y publica una nota con portada @critico', async ({
  page,
  newContext,
  isMobile,
}) => {
  test.setTimeout(120_000);
  const accounts = JSON.parse(
    await readFile(
      new URL('../../.wrangler/demo-accounts.json', import.meta.url),
      'utf8',
    ),
  ) as Record<string, { email: string; password: string }>;
  const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
  let id = '';
  try {
    await mockTurnstile(page);
    await page.goto('/admin/login');
    await expect(page.getByText('Verificación lista.')).toBeVisible({
      timeout: 30_000,
    });
    await page.getByLabel('Correo electrónico').fill(accounts.editor!.email);
    await page
      .getByLabel('Contraseña', { exact: true })
      .fill(accounts.editor!.password);
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await expect(page).toHaveURL(/\/admin(?:\/)?$/, { timeout: 30_000 });
    const response = await page.request.get(
      '/api/admin/media?page=1&pageSize=50',
    );
    const library = (await response.json()) as {
      items: { altText: string; originalName: string }[];
    };
    const cover = library.items.find((item) => item.altText.trim());
    expect(cover).toBeDefined();
    const title = `T37 nota ${crypto.randomUUID()}`;
    await page.goto('/admin/notas/nueva');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { name: 'Nueva nota' })).toBeVisible(
      { timeout: 30_000 },
    );
    await main.getByLabel('Título', { exact: true }).fill(title);
    await main
      .getByLabel('Resumen', { exact: true })
      .fill('Resumen de una prueba de publicación.');
    if (isMobile)
      await main.getByRole('button', { name: 'Detalles', exact: true }).click();
    const panel = isMobile ? page.getByRole('dialog') : main.locator('aside');
    await panel.getByRole('button', { name: 'Elegir portada' }).click();
    const picker = page.getByRole('dialog', { name: 'Elegir imágenes' });
    await picker
      .getByRole('button', {
        name: new RegExp(
          `^${cover!.originalName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`,
        ),
      })
      .click();
    await picker.getByRole('button', { name: 'Confirmar selección' }).click();
    if (isMobile) await page.keyboard.press('Escape');
    await main
      .getByRole('button', { name: 'Guardar', exact: true })
      .filter({ visible: true })
      .click();
    await expect(page).toHaveURL(/\/admin\/notas\/[0-9a-f-]+$/, {
      timeout: 30_000,
    });
    id = page.url().split('/').pop()!;
    if (isMobile)
      await main.getByRole('button', { name: 'Detalles', exact: true }).click();
    await panel.getByRole('button', { name: 'Publicar', exact: true }).click();
    await expect(panel.getByText('Publicada', { exact: true })).toBeVisible({
      timeout: 30_000,
    });
    const detail = (await (
      await page.request.get(`/api/admin/posts/${id}`)
    ).json()) as { slug: string };
    await page.goto(`/notas/${detail.slug}`);
    await expect(
      page.getByRole('heading', { level: 1, name: title }),
    ).toBeVisible();
    await page.goto('/');
    await expect(page.getByRole('link', { name: title })).toBeVisible();
  } finally {
    if (id)
      expect(
        (await admin.request.delete(`/api/admin/posts/${id}`)).status(),
      ).toBe(204);
  }
});
