import { test, expect } from './fixtures/test';
import { captureCspViolations } from './fixtures/csp';
import AxeBuilder from '@axe-core/playwright';

test('shell, errores y CSP sin JavaScript público @axe @csp', async ({
  page,
}) => {
  const violations = await captureCspViolations(page);
  for (const [path, status] of [
    ['/', 200],
    ['/no-existe', 404],
    ['/no-existe?__t06_no_db=1', 404],
    ['/t06-error', 500],
  ] as const) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(status);
    expect(response?.headers()['x-robots-tag']).toBe('noindex');
    expect(
      await page.locator('script:not([type="application/ld+json"])').count(),
    ).toBe(0);
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag22a', 'wcag22aa'])
          .analyze()
      ).violations,
    ).toEqual([]);
    if (status === 500) {
      await expect(
        page.getByText('Ocurrió un error. Inténtalo de nuevo más tarde.'),
      ).toBeVisible();
      await expect(page.getByText('T06 private diagnostic')).toHaveCount(0);
    }
    if (path.includes('__t06_no_db'))
      await expect(page.locator('header')).toHaveCount(0);
  }
  expect(violations).toEqual([]);
});

test('navegación móvil y metadatos', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    /\/$/,
  );
  await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveCount(1);
  for (const link of await page.locator('footer a').all()) {
    await link.scrollIntoViewIfNeeded();
    const target = await link.boundingBox();
    expect(target?.width).toBeGreaterThanOrEqual(44);
    expect(target?.height).toBeGreaterThanOrEqual(44);
  }
  const trigger = page.getByRole('button', { name: 'Menú', exact: true });
  await trigger.click();
  await expect(page.locator('#public-menu:popover-open')).toBeVisible();
  const bounds = await trigger.boundingBox();
  expect(bounds?.height).toBeGreaterThanOrEqual(44);
  await expect(
    page.locator('#public-menu').getByRole('link', { name: 'Notas' }),
  ).toBeVisible();
});

test('JSON-LD seguro y metadatos de nota', async ({ page }) => {
  const violations = await captureCspViolations(page);
  await page.goto('/t06-seo');
  const json = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  expect(JSON.parse(json ?? '')).toMatchObject({
    '@type': 'NewsArticle',
    headline: '</script><script>&\u2028\u2029',
  });
  expect(json).not.toMatch(/[<>&\u2028\u2029]/);
  await expect(
    page.locator('meta[property="og:image"]').last(),
  ).toHaveAttribute('content', 'https://example.invalid/completa.webp');
  expect(violations).toEqual([]);
});

test('tarjetas reservan imagen, conservan alt y permiten paginar', async ({
  page,
}) => {
  await page.goto('/dev/ui#t06');
  const section = page.locator('#t06');
  await section
    .getByRole('heading', { name: 'Componentes públicos' })
    .waitFor({ timeout: 30_000 });
  const images = section.locator('img');
  await expect(images).toHaveCount(2);
  await page.setViewportSize({ width: 1280, height: 900 });
  const news = section.locator('article').filter({ hasText: 'Noticias' });
  await news.first().scrollIntoViewIfNeeded();
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await expect
    .poll(() =>
      news.evaluateAll((cards) => {
        if (cards.length !== 2) return false;
        const [first, second] = cards;
        return (
          first!.getBoundingClientRect().top ===
            second!.getBoundingClientRect().top &&
          cards.every((card) =>
            Array.from(card.querySelectorAll('img')).every(
              (image) => image.complete,
            ),
          )
        );
      }),
    )
    .toBe(true);
  const headingOffset = await news.evaluateAll((cards) => {
    const headings = cards.map((card) => card.querySelector('h2'));
    if (headings.some((heading) => !heading)) return Infinity;
    return Math.abs(
      headings[0]!.getBoundingClientRect().top -
        headings[1]!.getBoundingClientRect().top,
    );
  });
  expect(headingOffset).toBeLessThanOrEqual(1);
  await expect(images.first()).toHaveAttribute(
    'alt',
    'Encuentro de la comunidad',
  );
  await expect(images.first()).toHaveAttribute('srcset', /400w.*1920w/);
  await expect(images.first()).toHaveAttribute('width', '1920');
  await expect(
    section.getByRole('link', { name: 'Siguiente' }),
  ).toHaveAttribute('href', '/notas?categoria=noticias&pagina=3');
  for (const link of await section.locator('h2 a').all()) {
    await link.scrollIntoViewIfNeeded();
    const box = await link.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }
});

test('menú sin JavaScript abre con Enter y Escape devuelve el foco', async ({
  newContext,
}) => {
  const context = await newContext({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 },
  });
  const page = await context.newPage();
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Menú', exact: true });
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#public-menu:popover-open')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#public-menu:popover-open')).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Enter');
  const close = page.getByRole('button', { name: 'Cerrar menú' });
  const closeBox = await close.boundingBox();
  expect(closeBox?.width).toBeGreaterThanOrEqual(44);
  expect(closeBox?.height).toBeGreaterThanOrEqual(44);
  await page.mouse.click(10, 790);
  await expect(page.locator('#public-menu:popover-open')).toHaveCount(0);
});
