import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const slug = '/notas/actividad-demo-1-actualizada';
test('@seo @estado-http lectura, redirección y metadatos', async ({
  page,
  request,
}) => {
  const redirect = await request.get('/notas/actividad-demo-1', {
    maxRedirects: 0,
  });
  expect(redirect.status()).toBe(301);
  expect(redirect.headers().location).toBe(slug);
  expect((await request.get('/notas/NO-VALIDO')).status()).toBe(404);
  expect((await request.get('/notas/no-existe')).status()).toBe(404);
  expect((await request.get('/notas/actividad-demo-21')).status()).toBe(404);
  expect((await request.get('/notas/actividad-demo-26')).status()).toBe(404);
  const response = await page.goto(slug, { timeout: 30_000 });
  expect(response?.status()).toBe(200);
  const article = page.locator('main article');
  await expect(article.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(article.locator('header a')).toHaveAttribute(
    'href',
    /\/notas\?categoria=/,
  );
  const cover = article.locator('header img');
  await expect(cover).toHaveAttribute('srcset', /400w.*1920w/);
  await expect(cover).toHaveAttribute('sizes', /680px/);
  await expect(cover).toHaveAttribute('width', /\d+/);
  await expect(cover).toHaveAttribute('height', /\d+/);
  await expect(cover).toHaveAttribute('fetchpriority', 'high');
  expect(await cover.getAttribute('loading')).not.toBe('lazy');
  const html = await response!.text();
  expect(html).toContain('application/ld+json');
  expect(html).toContain('NewsArticle');
  expect(html).toContain('article:published_time');
  expect(html).toContain('property="og:type" content="article"');
  expect(html).toContain('rel="canonical"');
});

test('@axe compartir y lectura accesible', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(slug, { timeout: 30_000 });
  const share = page.getByRole('region', { name: 'Compartir esta nota' });
  await expect(share.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute(
    'href',
    /actividad-demo-1-actualizada/,
  );
  await share.getByRole('button', { name: 'Copiar enlace' }).click();
  await expect(share.getByRole('status')).toHaveText('Enlace copiado.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    slug,
  );
  const overflow = await page.evaluate(() =>
    [...document.querySelectorAll('*')]
      .filter(
        (el) =>
          el.getBoundingClientRect().right >
          document.documentElement.clientWidth + 1,
      )
      .map((el) => `${el.tagName}.${el.className}`),
  );
  expect(overflow).toEqual([]);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('@inp copiar y fachada responden bajo CPU 4×', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-write']);
  await page.route('https://www.youtube-nocookie.com/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: '<title>Video</title>',
    }),
  );
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto(slug, { timeout: 30_000 });
  const share = page.getByRole('region', { name: 'Compartir esta nota' });
  const copy = share.getByRole('button', { name: 'Copiar enlace' });
  await expect(copy).toBeEnabled();
  const facade = page.locator('.embed-facade button[data-provider="youtube"]');
  await expect(facade).toBeVisible();
  for (const target of [copy, facade]) {
    await target.scrollIntoViewIfNeeded();
    await page.evaluate(() => {
      const entries: PerformanceEventTiming[] = [];
      Object.assign(window, { t31Entries: entries });
      const observer = new PerformanceObserver((list) =>
        entries.push(...(list.getEntries() as PerformanceEventTiming[])),
      );
      observer.observe({
        type: 'event',
        buffered: false,
        durationThreshold: 16,
      } as PerformanceObserverInit);
      Object.assign(window, { t31Observer: observer });
    });
    await target.click();
    await page.waitForTimeout(300);
    const durations = await page.evaluate(() => {
      const state = window as unknown as {
        t31Entries: PerformanceEventTiming[];
        t31Observer: PerformanceObserver;
      };
      state.t31Observer.disconnect();
      return state.t31Entries
        .filter((entry) => entry.interactionId > 0)
        .map((entry) => entry.duration);
    });
    // Chromium omite duraciones inferiores a su umbral mínimo de 16 ms.
    expect(
      await page.evaluate(() =>
        PerformanceObserver.supportedEntryTypes.includes('event'),
      ),
    ).toBe(true);
    expect(durations.every((duration) => duration < 200)).toBe(true);
  }
  await expect(share.getByRole('status')).toHaveText('Enlace copiado.');
  await expect(
    page.locator('.embed-facade:has(a[href*="youtube.com"]) iframe'),
  ).toHaveCount(1);
  await cdp.detach();
});

test('compartir nativo usa la URL canónica cuando está disponible', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      value: async (data: ShareData) => {
        Object.assign(window, { sharedT31: data });
      },
    });
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(`${slug}?origen=prueba`, { timeout: 30_000 });
  await page
    .getByRole('region', { name: 'Compartir esta nota' })
    .getByRole('button', { name: 'Compartir', exact: true })
    .click();
  const shared = await page.evaluate(
    () => (window as unknown as { sharedT31: ShareData }).sharedT31,
  );
  expect(shared.url).toBe(new URL(slug, page.url()).href);
});

test('@axe página 404', async ({ page }) => {
  expect(
    (await page.goto('/notas/no-existe', { timeout: 30_000 }))?.status(),
  ).toBe(404);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('sin JavaScript conserva enlaces y oculta controles', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const response = await page.goto(slug, { timeout: 30_000 });
  const html = await response!.text();
  expect(html).not.toContain('_app/immutable/entry/start');
  const share = page.getByRole('region', { name: 'Compartir esta nota' });
  for (const name of ['WhatsApp', 'Facebook', 'X'])
    await expect(share.getByRole('link', { name, exact: true })).toBeVisible();
  await expect(share.locator('[data-copy]')).toBeHidden();
  await expect(share.locator('[data-share]')).toBeHidden();
  const youtube = page
    .locator('.embed-facade')
    .filter({ has: page.locator('button[data-provider="youtube"]') });
  await expect(youtube.locator('a')).toBeVisible();
  await expect(youtube.locator('button')).toBeHidden();
  await context.close();
});

test('@csp módulo mejora copia y fachada sin violaciones', async ({
  page,
  context,
}) => {
  const { captureCspViolations } = await import('./fixtures/csp');
  const violations = await captureCspViolations(page);
  await context.grantPermissions(['clipboard-write']);
  await page.route('https://www.youtube-nocookie.com/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: '<title>Video</title>',
    }),
  );
  const response = await page.goto(slug, { timeout: 30_000 });
  expect(await response!.text()).not.toContain('_app/immutable/entry/start');
  await page.getByRole('button', { name: 'Copiar enlace' }).click();
  await expect(page.getByRole('status')).toHaveText('Enlace copiado.');
  await page.locator('button[data-provider="youtube"]').click();
  await expect(page.locator('.embed-facade iframe')).toHaveCount(1);
  expect(violations).toEqual([]);
});
