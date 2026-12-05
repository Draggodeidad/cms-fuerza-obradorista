import { test, expect } from './fixtures/test';

const routes = [
  { path: '/', type: 'PoliticalParty', title: 'Fuerza Obradorista' },
  { path: '/notas', type: 'CollectionPage' },
  { path: '/notas/actividad-demo-1-actualizada', type: 'NewsArticle' },
  { path: '/galeria', type: 'CollectionPage' },
  { path: '/galeria/album-demo-1', type: 'ImageGallery' },
  { path: '/aviso-de-privacidad', type: 'WebPage' },
] as const;

for (const route of routes) {
  test(`metadatos de ${route.path} @seo`, async ({ page, request }) => {
    const response = await page.goto(route.path, { timeout: 30_000 });
    expect(response?.status()).toBe(200);
    const heading = (await page.locator('h1').innerText()).trim();
    const title = 'title' in route ? route.title : heading;
    await expect(page).toHaveTitle(title);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      'content',
      title,
    );
    const description = await page
      .locator('meta[name="description"]')
      .getAttribute('content');
    expect(description?.trim()).toBeTruthy();
    await expect(
      page.locator('meta[property="og:description"]'),
    ).toHaveAttribute('content', description!);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      /^(summary|summary_large_image)$/,
    );
    const canonical = new URL(route.path, page.url()).href;
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      canonical,
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      'content',
      canonical,
    );
    const imageMeta = page.locator('meta[property="og:image"]');
    const image = (await imageMeta.count())
      ? await imageMeta.getAttribute('content')
      : null;
    if (await imageMeta.count()) {
      expect(image).toBeTruthy();
      if (!image) throw new Error('og:image vacío');
      expect(new URL(image).protocol).toMatch(/^https?:$/);
      expect((await request.get(image)).status()).toBe(200);
    }
    const scripts = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    const values = scripts.map(
      (item) => JSON.parse(item) as Record<string, unknown>,
    );
    const data = values.find((item) => item['@type'] === route.type);
    expect(data).toBeDefined();
    expect(data?.url).toBe(canonical);
    if (route.type === 'NewsArticle') {
      expect(heading).toBe('Encuentro vecinal en Mérida 1');
      expect(data?.headline).toBe(heading);
      expect(data?.description).toBe(description);
      expect(data?.image).toBe(image);
      expect(image).toBeTruthy();
    } else if (route.type !== 'PoliticalParty') {
      expect(data?.name).toBe(heading);
      expect(data?.description).toBe(description);
      if (route.type === 'ImageGallery' && image)
        expect(data?.image).toBe(image);
    } else {
      expect(data?.name).toBe(title);
      expect(Array.isArray(data?.sameAs)).toBe(true);
    }
  });
}
