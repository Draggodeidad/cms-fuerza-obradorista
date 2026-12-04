import { test, expect } from '@playwright/test';
import { expectNoAxeViolations } from './fixtures/axe';

test('aviso con contenido y estado vacío', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto('/aviso-de-privacidad?__t34_text', { timeout: 30_000 });
  const main = page.locator('main');
  await expect(
    main.getByRole('heading', { name: 'Aviso de privacidad' }),
  ).toBeVisible();
  await expect(
    main.getByText('Este aviso explica cómo se protegen los datos personales.'),
  ).toBeVisible();
  await expect(main.locator('time')).toHaveAttribute('datetime', /.+/);
  await expect(
    main.getByText('Última actualización:', { exact: false }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await page.goto('/aviso-de-privacidad?__t34_empty', { timeout: 30_000 });
  await expect(
    main.getByText('El aviso de privacidad se publicará pronto.'),
  ).toBeVisible();
  await expect(main.locator('time')).toHaveCount(0);
});

test('@seo metadatos en HTML del servidor', async ({ request }) => {
  const response = await request.get('/aviso-de-privacidad');
  expect(response.status()).toBe(200);
  const html = await response.text();
  const canonical = new URL('/aviso-de-privacidad', response.url()).href;
  for (const fragment of [
    '<title>Aviso de privacidad</title>',
    `rel="canonical" href="${canonical}"`,
    'name="description"',
    'property="og:title"',
    'property="og:description"',
    `property="og:url" content="${canonical}"`,
    'name="twitter:card"',
    'name="twitter:title"',
    '"@type":"WebPage"',
  ])
    expect(html).toContain(fragment);
});

test('@axe ambos estados', async ({ page }) => {
  for (const query of ['?__t34_text', '?__t34_empty']) {
    await page.goto(`/aviso-de-privacidad${query}`, { timeout: 30_000 });
    await expectNoAxeViolations(page);
  }
});
