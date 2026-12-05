import { test, expect } from '../fixtures/test';
import { fileURLToPath } from 'node:url';
import { captureShot } from '../fixtures/shots';

// screenshot: nota
// screenshot: sin-portada
// screenshot: titulo-largo
// screenshot: embeds
// screenshot: compartir
// screenshot: copiado
// screenshot: sin-relacionadas
// screenshot: 404
for (const width of [375, 1280] as const) {
  test(`estados-${width}`, async ({ page, newContext }) => {
    test.setTimeout(120_000);
    if (width === 375)
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'share', { value: async () => {} });
      });
    await page.route('https://i.ytimg.com/**', (route) =>
      route.fulfill({
        path: fileURLToPath(
          new URL('../../src/lib/content/demo-youtube.png', import.meta.url),
        ),
        contentType: 'image/png',
      }),
    );
    const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
    const media = (await (
      await admin.request.get('/api/admin/media?page=1&pageSize=50')
    ).json()) as { items: { id: string; altText: string }[] };
    const cover = media.items.find((item) => item.altText.trim())!;
    const slug = `t31-evidencia-${width}`;
    const title =
      'Una comunidad organizada construye acuerdos para transformar su entorno y defender los derechos de todas las personas en cada rincón del país';
    const response = await admin.request.post('/api/admin/posts', {
      data: {
        title,
        slug,
        excerpt: 'Una nota de prueba para revisar su lectura.',
        coverMediaId: cover.id,
        contentJson: {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: 'La organización comienza con la palabra.',
                },
              ],
            },
          ],
        },
      },
    });
    expect(response.status()).toBe(201);
    const { id } = (await response.json()) as { id: string };
    try {
      expect(
        (
          await admin.request.post(`/api/admin/posts/${id}/publish`, {
            data: {},
          })
        ).status(),
      ).toBe(200);
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/notas/actividad-demo-1-actualizada', {
        timeout: 30_000,
      });
      await page
        .locator('main > article > header img')
        .evaluate((img: HTMLImageElement) => img.decode());
      await expect(
        page.getByRole('button', { name: 'Copiar enlace' }),
      ).toBeEnabled();
      await expect(
        page.locator('.embed-facade button[data-provider="youtube"]'),
      ).toBeVisible();
      await page.locator('main img').evaluateAll(async (images) => {
        await Promise.all(
          images.map((img) =>
            (img as HTMLImageElement).decode().catch(() => {}),
          ),
        );
      });
      await captureShot(page, 'T31', 'nota', width);
      await captureShot(page, 'T31', 'embeds', width, {
        selector: '.reading',
      });
      const share = page.getByRole('region', { name: 'Compartir esta nota' });
      await captureShot(page, 'T31', 'compartir', width, {
        selector: 'section[aria-labelledby="share-heading"]',
      });
      await page.context().grantPermissions(['clipboard-write']);
      await share.getByRole('button', { name: 'Copiar enlace' }).click();
      await expect(share.getByRole('status')).toHaveText('Enlace copiado.');
      await captureShot(page, 'T31', 'copiado', width, {
        selector: 'section[aria-labelledby="share-heading"]',
      });
      await page.goto(`/notas/${slug}`, { timeout: 30_000 });
      await page
        .locator('main > article > header img')
        .evaluate((img: HTMLImageElement) => img.decode());
      await captureShot(page, 'T31', 'titulo-largo', width);
      const post = (await (
        await admin.request.get(`/api/admin/posts/${id}`)
      ).json()) as { updatedAt: string };
      expect(
        (
          await admin.request.patch(`/api/admin/posts/${id}`, {
            data: { updatedAt: post.updatedAt, coverMediaId: null },
          })
        ).status(),
      ).toBe(200);
      await page.goto(`/notas/${slug}`, { timeout: 30_000 });
      await captureShot(page, 'T31', 'sin-portada', width);
      await page.goto(`/notas/${slug}?__t31_no_related`, { timeout: 30_000 });
      await captureShot(page, 'T31', 'sin-relacionadas', width);
      await page.goto('/notas/inexistente-t31', { timeout: 30_000 });
      await captureShot(page, 'T31', '404', width);
    } finally {
      expect(
        (await admin.request.delete(`/api/admin/posts/${id}`)).status(),
      ).toBe(204);
    }
  });
}
