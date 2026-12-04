import { readFile } from 'node:fs/promises';
import { test, expect } from '../fixtures/test';

test('crea y publica un álbum con una foto @critico', async ({
  newContext,
  isMobile,
}) => {
  test.setTimeout(120_000);
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  const title = `T37 álbum ${crypto.randomUUID()}`;
  let id = '';
  let mediaId = '';
  try {
    await page.goto('/admin/galeria');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { name: 'Álbumes' })).toBeVisible({
      timeout: 30_000,
    });
    await main.getByRole('button', { name: 'Nuevo álbum' }).click();
    const dialog = page.getByRole('dialog', { name: 'Nuevo álbum' });
    await dialog.getByLabel('Título').fill(title);
    await dialog.getByRole('button', { name: 'Crear álbum' }).click();
    await expect(page).toHaveURL(/\/admin\/galeria\/[0-9a-f-]+$/, {
      timeout: 30_000,
    });
    id = page.url().split('/').pop()!;
    await expect(
      main.getByRole('heading', { name: 'Editar álbum' }),
    ).toBeVisible({ timeout: 30_000 });
    await main
      .locator('#album-photos')
      .getByRole('button', { name: 'Subir fotos', exact: true })
      .click();
    await main.locator('input[type=file]').setInputFiles({
      name: 't37.png',
      mimeType: 'image/png',
      buffer: await readFile(
        new URL('../../scripts/miniatura.png', import.meta.url),
      ),
    });
    await expect(page.getByText('Fotos agregadas al álbum.')).toBeVisible({
      timeout: 30_000,
    });
    const album = (await (
      await context.request.get(`/api/admin/albums/${id}`)
    ).json()) as { photos: { id: string }[] };
    expect(album.photos).toHaveLength(1);
    mediaId = album.photos[0]!.id;
    const item = main.locator(`[data-item-id="${mediaId}"]`);
    await item
      .getByRole('button', { name: 'Editar texto alternativo y crédito' })
      .click();
    const alt = page.getByRole('dialog', {
      name: 'Editar texto alternativo y crédito',
    });
    await alt.getByLabel('Texto alternativo').fill('Fotografía de prueba');
    await alt.getByRole('button', { name: 'Guardar' }).click();
    await expect(alt).toBeHidden();
    await main.getByRole('button', { name: 'Publicar', exact: true }).click();
    await expect(
      main.getByRole('button', { name: 'Retirar de publicación' }),
    ).toBeVisible({ timeout: 30_000 });
    await page.goto('/galeria');
    await expect(page.getByRole('link', { name: title })).toBeVisible();
  } finally {
    if (id)
      expect(
        (
          await context.request.delete(`/api/admin/albums/${id}`, { data: {} })
        ).status(),
      ).toBe(204);
    if (mediaId)
      expect(
        (
          await context.request.delete(`/api/admin/media/${mediaId}`, {
            data: {},
          })
        ).status(),
      ).toBe(204);
  }
});
