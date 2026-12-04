import { test, expect } from '@playwright/test';
import { expectNoAxeViolations } from './fixtures/axe';

test('landing muestra secciones y excluye la destacada de recientes', async ({
  page,
}) => {
  await page.goto('/', { timeout: 30_000 });
  const featured = page.getByRole('region', { name: 'Nota destacada' });
  const recent = page.getByRole('region', { name: 'Lo más reciente' });
  await expect(featured).toBeVisible();
  const href = await featured.locator('h3 a').getAttribute('href');
  expect(await recent.locator('article').count()).toBe(5);
  expect(await recent.locator(`a[href="${href}"]`).count()).toBe(0);
  await expect(
    recent.getByRole('link', { name: 'Ver todas las notas' }),
  ).toHaveAttribute('href', /(?:\.\/|\/)notas$/);
  await expect(
    page
      .getByRole('region', { name: 'Galería' })
      .getByRole('link', { name: 'Ver galería' }),
  ).toHaveAttribute('href', /(?:\.\/|\/)galeria$/);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test('sin destacada muestra seis recientes; vacío y hero sin imagen', async ({
  page,
}) => {
  await page.goto('/?__t29_no_featured', { timeout: 30_000 });
  await expect(
    page.getByRole('region', { name: 'Nota destacada' }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('region', { name: 'Lo más reciente' }).locator('article'),
  ).toHaveCount(6);
  await page.goto('/?__t29_empty', { timeout: 30_000 });
  await expect(page.locator('main section')).toHaveCount(1);
  await page.goto('/?__t29_no_hero_image', { timeout: 30_000 });
  await expect(page.locator('main section').nth(0).locator('img')).toHaveCount(
    0,
  );
});

test('@seo HTML del servidor incluye metadatos y organización', async ({
  request,
}) => {
  const response = await request.get('/');
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain('rel="canonical"');
  expect(html).toContain('property="og:title"');
  expect(html).toContain('name="twitter:card"');
  expect(html).toContain('"@type":"PoliticalParty"');
  expect(html).toContain('"sameAs":');
  expect(html).toContain('fetchpriority="high"');
});

test('@estado-http error devuelve 500', async ({ request }) => {
  expect((await request.get('/?__t29_error')).status()).toBe(500);
});

test('@axe estados de la landing', async ({ page }) => {
  for (const query of [
    '',
    '?__t29_no_featured',
    '?__t29_empty',
    '?__t29_no_hero_image',
    '?__t29_error',
  ]) {
    await page.goto('/' + query, { timeout: 30_000 });
    await expectNoAxeViolations(page);
  }
});
