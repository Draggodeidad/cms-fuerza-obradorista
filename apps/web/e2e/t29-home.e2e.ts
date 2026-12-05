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

test('rejilla de cinco y seis llena la última fila en escritorio', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const query of ['', '?__t29_no_featured']) {
    await page.goto('/' + query, { timeout: 30_000 });
    const result = await page
      .getByRole('region', { name: 'Lo más reciente' })
      .locator('article')
      .evaluateAll((items) => {
        const boxes = items.map((item) => item.getBoundingClientRect());
        const right = Math.max(...boxes.map((box) => box.right));
        const bottom = Math.max(...boxes.map((box) => box.top));
        const final = boxes.filter((box) => Math.abs(box.top - bottom) < 1);
        const rows = boxes.map((box) => ({
          top: box.top,
          height:
            items[boxes.indexOf(box)]!.querySelector(
              'img',
            )?.getBoundingClientRect().height ?? 0,
        }));
        return {
          rows,
          right,
          lastRight: Math.max(...final.map((box) => box.right)),
          count: boxes.length,
        };
      });
    expect(result.count).toBe(query ? 6 : 5);
    expect(Math.abs(result.right - result.lastRight)).toBeLessThan(1);
    for (const row of result.rows) {
      const peers = result.rows.filter(
        (other) => Math.abs(other.top - row.top) < 1,
      );
      expect(peers.length).toBeGreaterThan(1);
      expect(
        Math.max(...peers.map((item) => item.height)) -
          Math.min(...peers.map((item) => item.height)),
      ).toBeLessThan(1);
    }
  }
});

test('redes largas no desbordan y conservan separación', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto('/?__t29_long_social', { timeout: 30_000 });
  const region = page.getByRole('region', { name: 'Redes sociales' });
  const link = region.getByRole('link', { name: /L{200}/ });
  await expect(link).toContainText(`${'L'.repeat(200)} · ${'H'.repeat(200)}`);
  expect(
    await link.evaluate((el) => el.getBoundingClientRect().height),
  ).toBeGreaterThanOrEqual(44);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test('@axe hero contrasta sobre imagen blanca', async ({ page }) => {
  await page.route('**/media/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'image/png',
      body: Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAQAAAAEAQAAAACBiqPTAAAAIGNIUk0AAHomAACAhAAA+gAAAIDoAAB1MAAA6mAAADqYAAAXcJy6UTwAAAACYktHRAAB3YoTpAAAAAd0SU1FB+oMBAUwAgYafSYAAAAldEVYdGRhdGU6Y3JlYXRlADIwMjYtMTItMDRUMDU6NDg6MDIrMDA6MDCSMdwOAAAAJXRFWHRkYXRlOm1vZGlmeQAyMDI2LTEyLTA0VDA1OjQ4OjAyKzAwOjAw42xksgAAACh0RVh0ZGF0ZTp0aW1lc3RhbXAAMjAyNi0xMi0wNFQwNTo0ODowMiswMDowMLR5RW0AAAAMSURBVAjXY/jAAIYADwgDwV5b48EAAAAASUVORK5CYII=',
        'base64',
      ),
    }),
  );
  await page.goto('/', { timeout: 30_000 });
  await page
    .getByRole('region', { name: 'Encuentros y actividades' })
    .locator('img')
    .evaluate((img: HTMLImageElement) => img.decode());
  await expectNoAxeViolations(page);
});
