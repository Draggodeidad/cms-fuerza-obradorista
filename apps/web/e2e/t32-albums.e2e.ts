import { test, expect } from '@playwright/test';
import { expectNoAxeViolations } from './fixtures/axe';

test('listado y paginación de álbumes', async ({ page }) => {
  await page.goto('/galeria', { timeout: 30_000 });
  await expect(page.locator('main article')).toHaveCount(10);
  await page.goto('/galeria?__t32_pages', { timeout: 30_000 });
  await expect(page.locator('main article')).toHaveCount(12);
  await expect(page.locator('main article time')).toHaveCount(12);
  await expect(
    page.locator('main article').filter({ hasText: 'Encuentro' }),
  ).toHaveCount(12);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await page.goto('/galeria?pagina=2&__t32_pages', { timeout: 30_000 });
  await expect(page.locator('main article')).toHaveCount(2);
  await page.goto('/galeria?__t32_empty', { timeout: 30_000 });
  await expect(page.getByText('Aún no hay álbumes publicados.')).toBeVisible();
});

test('@estado-http páginas inválidas devuelven 404', async ({ request }) => {
  for (const query of [
    'pagina=0',
    'pagina=01',
    'pagina=-1',
    'pagina=1.5',
    'pagina=x',
    'pagina=',
    'pagina=999',
    'pagina=1&pagina=2',
  ])
    expect((await request.get(`/galeria?${query}`)).status(), query).toBe(404);
  expect((await request.get('/galeria?__t32_empty')).status()).toBe(200);
});

test('@seo metadatos en HTML del servidor', async ({ request }) => {
  const response = await request.get('/galeria?pagina=2&__t32_pages');
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain(
    `rel="canonical" href="${new URL('/galeria?pagina=2', response.url()).href}"`,
  );
  for (const fragment of [
    'property="og:title"',
    'property="og:url"',
    'name="twitter:card"',
    '"@type":"CollectionPage"',
    'rel="prev"',
  ])
    expect(html).toContain(fragment);
});

test('@axe estados del listado', async ({ page }) => {
  for (const query of ['', '?pagina=2&__t32_pages', '?__t32_empty']) {
    await page.goto(`/galeria${query}`, { timeout: 30_000 });
    await expectNoAxeViolations(page);
  }
});
