import { test, expect } from '@playwright/test';
import { expectNoAxeViolations } from './fixtures/axe';

test('listado, filtros y páginas muestran resultados', async ({ page }) => {
  await page.goto('/notas', { timeout: 30_000 });
  await expect(page.locator('main article')).toHaveCount(12);
  await expect(
    page
      .getByRole('navigation', { name: 'Categorías' })
      .getByRole('link', { name: 'Todas' }),
  ).toHaveAttribute('aria-current', 'page');
  await page.goto('/notas?pagina=2', { timeout: 30_000 });
  await expect(page.locator('main article')).toHaveCount(9);
  await page.goto('/notas?categoria=noticias', { timeout: 30_000 });
  await expect(
    page
      .getByRole('navigation', { name: 'Categorías' })
      .getByRole('link', { name: 'Noticia', exact: true }),
  ).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    /\/notas\?categoria=noticias$/,
  );
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await page.goto('/notas?__t30_empty', { timeout: 30_000 });
  await expect(page.getByText('Aún no hay notas publicadas.')).toBeVisible();
  await page.goto('/notas?categoria=noticias&__t30_empty', { timeout: 30_000 });
  await expect(page.getByText('No hay notas en esta categoría.')).toBeVisible();
});

test('@estado-http parámetros inválidos y páginas fuera de rango devuelven 404', async ({
  request,
}) => {
  for (const query of [
    'pagina=0',
    'pagina=01',
    'pagina=-1',
    'pagina=1.5',
    'pagina=x',
    'pagina=',
    'pagina=999',
    'categoria=',
    'categoria=Mal',
    'categoria=inexistente',
    'categoria=noticias&categoria=comunicados',
    'pagina=1&pagina=2',
  ]) {
    expect((await request.get(`/notas?${query}`)).status(), query).toBe(404);
  }
  expect((await request.get('/notas?__t30_empty')).status()).toBe(200);
});

test('@seo metadatos y enlaces de paginación en HTML del servidor', async ({
  request,
}) => {
  const response = await request.get('/notas?pagina=2');
  expect(response.status()).toBe(200);
  const html = await response.text();
  const canonical = new URL('/notas?pagina=2', response.url()).href;
  expect(html).toContain(`rel="canonical" href="${canonical}"`);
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
  for (const query of [
    '',
    '?pagina=2',
    '?categoria=noticias',
    '?__t30_empty',
    '?categoria=noticias&__t30_empty',
  ]) {
    await page.goto(`/notas${query}`, { timeout: 30_000 });
    await expectNoAxeViolations(page);
  }
});
