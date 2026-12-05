import { test, expect } from './fixtures/test';
import AxeBuilder from '@axe-core/playwright';

test('@seo @estado-http JSON-LD hostil, sin portada y sin relacionadas', async ({
  page,
  newContext,
}, testInfo) => {
  const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const media = (await (
    await admin.request.get('/api/admin/media?page=1&pageSize=50')
  ).json()) as { items: { id: string; altText: string }[] };
  const cover = media.items.find((item) => item.altText.trim())!;
  const slug = `t31-hostil-${testInfo.project.name}`;
  const title = `Título </script><script>alert(1)</script> ${'A'.repeat(120)}`;
  const response = await admin.request.post('/api/admin/posts', {
    data: {
      title,
      slug,
      excerpt: 'Resumen seguro de la nota',
      coverMediaId: cover.id,
      contentJson: {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Contenido de prueba.' }],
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
        await admin.request.post(`/api/admin/posts/${id}/publish`, { data: {} })
      ).status(),
    ).toBe(200);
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
    const result = await page.goto(`/notas/${slug}?__t31_no_related`, {
      timeout: 30_000,
    });
    expect(result?.status()).toBe(200);
    const html = await result!.text();
    expect(html).not.toContain('</script><script>alert(1)</script>');
    const json = await page
      .locator('script[type="application/ld+json"]')
      .textContent();
    expect(JSON.parse(json!).headline).toBe(title);
    await expect(page.locator('main > article > header img')).toHaveCount(0);
    await expect(
      page.getByRole('heading', { name: 'Notas relacionadas' }),
    ).toHaveCount(0);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
  } finally {
    expect(
      (await admin.request.delete(`/api/admin/posts/${id}`)).status(),
    ).toBe(204);
  }
});
