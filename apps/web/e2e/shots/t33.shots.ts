import { test, expect, request } from '@playwright/test';
import { captureShot } from '../fixtures/shots';

// screenshot: rejilla
// screenshot: visor
// screenshot: sin-pie
// screenshot: una-foto
// screenshot: vacio
// screenshot: 404
for (const width of [375, 1280] as const) {
  for (const name of [
    'rejilla',
    'visor',
    'sin-pie',
    'una-foto',
    'vacio',
    '404',
  ]) {
    test(`${name}-${width}`, async ({ page, baseURL }) => {
      await page.setViewportSize({ width, height: 900 });
      let albumId: string | undefined;
      const api = await request.newContext({
        baseURL,
        storageState: 'e2e/.auth/admin.json',
        extraHTTPHeaders: { origin: baseURL! },
      });
      try {
        let url = '/galeria/album-demo-1';
        if (name === '404') url = '/galeria/t33-inexistente';
        if (name === 'una-foto' || name === 'vacio' || name === 'sin-pie') {
          const mediaResponse = await api.get(
            '/api/admin/media?page=1&pageSize=20',
          );
          expect(mediaResponse.ok()).toBeTruthy();
          const media = (await mediaResponse.json()) as {
            items: { id: string; altText: string }[];
          };
          const image = media.items.find((item) => item.altText.trim());
          expect(image).toBeTruthy();
          const slug = `t33-evidencia-${name}-${width}`;
          const created = await api.post('/api/admin/albums', {
            data: {
              title: 'Encuentro comunitario',
              slug,
              description: 'Fotos de nuestras actividades.',
            },
          });
          expect(created.ok()).toBeTruthy();
          albumId = ((await created.json()) as { id: string }).id;
          expect(
            (
              await api.post(`/api/admin/albums/${albumId}/photos`, {
                data: { mediaIds: [image!.id] },
              })
            ).ok(),
          ).toBeTruthy();
          expect(
            (
              await api.post(`/api/admin/albums/${albumId}/publish`, {
                data: {},
              })
            ).ok(),
          ).toBeTruthy();
          if (name === 'vacio')
            expect(
              (
                await api.delete(
                  `/api/admin/albums/${albumId}/photos/${image!.id}`,
                  { data: {} },
                )
              ).ok(),
            ).toBeTruthy();
          url = `/galeria/${slug}`;
        }
        await page.goto(url, { timeout: 30_000 });
        if (name === 'visor' || name === 'sin-pie' || name === 'una-foto') {
          await page.getByRole('button', { name: /Abrir foto 1 de/ }).click();
          await expect(page.getByRole('dialog')).toBeVisible();
        }
        for (const image of await page.locator('img:visible').all()) {
          await image.scrollIntoViewIfNeeded();
          await image.evaluate((element: HTMLImageElement) => element.decode());
        }
        await page.evaluate(() => window.scrollTo(0, 0));
        await captureShot(page, 'T33', name, width, {
          fullPage: !['visor', 'sin-pie', 'una-foto'].includes(name),
        });
      } finally {
        if (albumId)
          expect(
            (
              await api.delete(`/api/admin/albums/${albumId}`, { data: {} })
            ).status(),
          ).toBe(204);
        await api.dispose();
      }
    });
  }
}
