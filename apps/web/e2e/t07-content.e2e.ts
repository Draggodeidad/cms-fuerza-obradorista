import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { captureCspViolations } from './fixtures/csp';

test('fachadas esperan al clic, conservan foco y no desbordan', async ({
  page,
}) => {
  const thirdParty: string[] = [];
  const violations = await captureCspViolations(page);
  await page.route(
    /https:\/\/(?:www\.youtube-nocookie\.com|www\.facebook\.com|www\.instagram\.com|www\.tiktok\.com|platform\.twitter\.com)\//,
    async (route) => {
      thirdParty.push(route.request().url());
      if (route.request().url().includes('widgets.js')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/javascript',
          body: "window.twttr={widgets:{createTweet:async (id,target)=>{const iframe=document.createElement('iframe');iframe.title='Contenido de X';target.append(iframe);iframe.focus();return iframe}}};",
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<title>Contenido</title>',
      });
    },
  );
  await page.goto('/dev/ui');
  const section = page.locator('#t07');
  await expect(
    section.getByRole('heading', { name: 'Vista de lectura' }),
  ).toBeVisible({ timeout: 30_000 });
  expect(thirdParty).toEqual([]);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  const buttons = section.locator('.embed-facade button');
  await expect(buttons).toHaveCount(5);
  for (let i = 0; i < 5; i++) {
    const button = buttons.first();
    await button.scrollIntoViewIfNeeded();
    const figure = section.locator('.embed-facade').nth(i);
    const cardBefore = await figure.boundingBox();
    const before = await button.boundingBox();
    if (i === 3) expect(cardBefore!.width).toBeLessThanOrEqual(364);
    if ([1, 2, 4].includes(i))
      expect(cardBefore!.width).toBeLessThanOrEqual(552);
    expect(before!.height).toBeGreaterThanOrEqual(44);
    await button.focus();
    await page.keyboard.press('Enter');
    const frame = section.locator('iframe').nth(i);
    await expect(frame).toBeFocused();
    const after = await frame.boundingBox();
    const cardAfter = await figure.boundingBox();
    expect(Math.abs(cardBefore!.width - cardAfter!.width)).toBeLessThanOrEqual(
      1,
    );
    expect(after!.height).toBeGreaterThan(0);
    if (i < 4)
      expect(Math.abs(after!.height - before!.height)).toBeLessThanOrEqual(1);
  }
  expect(thirdParty).toHaveLength(5);
  expect(violations).toEqual([]);
});

test('sin JavaScript el HTML servido ofrece solo enlaces', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/dev/contenido');
  const figures = page.locator('.embed-facade');
  await expect(figures).toHaveCount(5);
  for (const figure of await figures.all()) {
    await expect(figure.locator('a')).toBeVisible();
    await expect(figure.locator('button')).toBeHidden();
    await expect(figure.locator('iframe')).toHaveCount(0);
  }
  await context.close();
});

test('la ruta SSR hidrata y activa la fachada', async ({ page }) => {
  await page.goto('/dev/contenido');
  const figure = page.locator('.embed-facade').first();
  await expect(figure.locator('button')).toBeVisible();
  await figure.locator('button').click();
  await expect(figure.locator('iframe')).toHaveCount(1);
});

test('@axe contenido de lectura', async ({ page }) => {
  await page.goto('/dev/ui');
  await page.locator('#t07 article').waitFor();
  const result = await new AxeBuilder({ page })
    .include('#t07 article')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(result.violations).toEqual([]);
});
