import { test, expect } from '@playwright/test';
import { captureShot } from '../fixtures/shots';

// screenshot: borrador
// screenshot: publicada
// screenshot: archivada
// screenshot: sin-contenido
// screenshot: error
for (const width of [375, 1280] as const) {
  for (const name of [
    'borrador',
    'publicada',
    'archivada',
    'sin-contenido',
    'error',
  ] as const) {
    test(`${name}-${width}`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({
        baseURL,
        storageState: 'e2e/.auth/admin.json',
        viewport: { width, height: 900 },
      });
      const page = await context.newPage();
      const list = await (
        await context.request.get(
          '/api/admin/posts?status=published&pageSize=1',
        )
      ).json();
      const coverMediaId = list.items[0].cover.id;
      const response = await context.request.post('/api/admin/posts', {
        data: {
          title: 'Una nota para nuestra comunidad',
          excerpt: 'Información de la comunidad',
          coverMediaId,
          ...(name === 'sin-contenido'
            ? {}
            : {
                contentJson: {
                  type: 'doc',
                  content: [
                    {
                      type: 'paragraph',
                      content: [
                        {
                          type: 'text',
                          text: 'Compartimos las actividades y los acuerdos de nuestra comunidad.',
                        },
                      ],
                    },
                  ],
                },
              }),
        },
      });
      expect(response.status()).toBe(201);
      const post = await response.json();
      try {
        if (name === 'publicada')
          expect(
            (
              await context.request.post(
                `/api/admin/posts/${post.id}/publish`,
                { data: {} },
              )
            ).status(),
          ).toBe(200);
        if (name === 'archivada')
          expect(
            (
              await context.request.post(
                `/api/admin/posts/${post.id}/archive`,
                { data: {} },
              )
            ).status(),
          ).toBe(200);
        if (name === 'error')
          await page.route(`**/api/admin/posts/${post.id}`, (route) =>
            route.fulfill({
              status: 404,
              headers: { 'x-request-id': 't21-ejemplo' },
              json: { error: { code: 'NOT_FOUND', message: 'No existe' } },
            }),
          );
        await page.goto(`/admin/notas/${post.id}/vista-previa`, {
          timeout: 30_000,
        });
        await expect(
          page.getByRole('heading', {
            name:
              name === 'error'
                ? 'No encontramos esta nota.'
                : 'Una nota para nuestra comunidad',
          }),
        ).toBeVisible({ timeout: 30_000 });
        await page
          .locator('img')
          .evaluateAll((images) =>
            Promise.all(
              images.map((img) =>
                (img as HTMLImageElement).decode().catch(() => {}),
              ),
            ),
          );
        await captureShot(page, 'T21', name, width, { fullPage: false });
      } finally {
        await context.request.delete(`/api/admin/posts/${post.id}`);
        await context.close();
      }
    });
  }
}
