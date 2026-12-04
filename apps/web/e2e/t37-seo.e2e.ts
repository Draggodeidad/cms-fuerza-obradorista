import { test, expect } from './fixtures/test';

for (const path of [
  '/',
  '/notas',
  '/notas/actividad-demo-1-actualizada',
  '/galeria',
  '/galeria/album-demo-1',
  '/aviso-de-privacidad',
]) {
  test(`metadatos de ${path} @seo`, async ({ page }) => {
    const response = await page.goto(path, { timeout: 30_000 });
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(/\S/);
    for (const selector of [
      'meta[name="description"]',
      'meta[property="og:title"]',
      'meta[property="og:description"]',
      'meta[property="og:url"]',
      'meta[name="twitter:card"]',
    ]) {
      await expect(page.locator(selector)).toHaveAttribute('content', /\S/);
    }
    const canonical = new URL(path, page.url()).href;
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      canonical,
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      'content',
      canonical,
    );
    const data = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    expect(data.length).toBeGreaterThan(0);
    for (const item of data) expect(JSON.parse(item)).toBeTruthy();
  });
}
