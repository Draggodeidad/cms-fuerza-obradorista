import { test, expect } from '@playwright/test';
import { expectNoAxeViolations } from './fixtures/axe';

const path = '/galeria/album-demo-1';

test('@seo @estado-http metadatos y estados reales', async ({ request }) => {
  const response = await request.get(path);
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain('property="og:title"');
  expect(html).toContain('name="twitter:card"');
  expect(html).toContain('rel="canonical"');
  expect(html).toContain('"@type":"ImageGallery"');
  for (const slug of [
    'no-existe-t33',
    'album-demo-11',
    'album-demo-13',
    'INVALIDO',
  ])
    expect((await request.get(`/galeria/${slug}`)).status()).toBe(404);
});

test('@teclado @axe abre, navega, atrapa foco y devuelve foco', async ({
  page,
}) => {
  await page.goto(path, { timeout: 30_000 });
  await expectNoAxeViolations(page);
  const button = page.getByRole('button', { name: /Abrir foto 1 de/ });
  await expect(button).toBeEnabled();
  await button.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Visor de fotos' });
  await expect(dialog).toBeVisible();
  await expectNoAxeViolations(page);
  await page.keyboard.press('ArrowRight');
  await expect(dialog.locator('[aria-live]')).toContainText('2 de');
  await page.keyboard.press('ArrowLeft');
  await expect(dialog.locator('[aria-live]')).toContainText('1 de');
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Tab');
    expect(
      await dialog.evaluate((el) => el.contains(document.activeElement)),
    ).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(button).toBeFocused();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test('@movimiento gestos con y sin movimiento reducido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(path, { timeout: 30_000 });
  await page.getByRole('button', { name: /Abrir foto 1 de/ }).click();
  const dialog = page.getByRole('dialog');
  const target = dialog.locator('[role=presentation]');
  await target.dispatchEvent('pointerdown', {
    pointerId: 1,
    pointerType: 'touch',
    clientX: 200,
    clientY: 200,
  });
  await target.dispatchEvent('pointermove', {
    pointerId: 1,
    pointerType: 'touch',
    clientX: 50,
    clientY: 200,
  });
  await expect(dialog.locator('img')).toHaveCSS('transform', 'none');
  await target.dispatchEvent('pointerup', {
    pointerId: 1,
    pointerType: 'touch',
    clientX: 50,
    clientY: 200,
  });
  await expect(dialog.locator('[aria-live]')).toContainText('2 de');
});

test('@inp abrir y navegar mantienen latencia baja con CPU 4x', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto(path, { timeout: 30_000 });
  await page.evaluate(() => {
    (window as Window & { latencies?: number[] }).latencies = [];
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        const event = e as PerformanceEventTiming;
        if (event.interactionId)
          (window as Window & { latencies: number[] }).latencies.push(
            event.duration,
          );
      }
    }).observe({
      type: 'event',
      buffered: true,
      durationThreshold: 16,
    } as PerformanceObserverInit);
  });
  await page.getByRole('button', { name: /Abrir foto 1 de/ }).click();
  await page.getByRole('button', { name: 'Foto siguiente' }).click();
  await expect(page.getByRole('dialog').locator('[aria-live]')).toContainText(
    '2 de',
  );
  const values = await page.evaluate(
    () => (window as Window & { latencies: number[] }).latencies,
  );
  expect(Math.max(0, ...values)).toBeLessThan(200);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
});
