import type { Page } from '@playwright/test';
import { test, expect } from './fixtures/test';

async function measure(page: Page, action: () => Promise<void>): Promise<void> {
  const initialCount = await page.evaluate(() => {
    if (
      !('interactionCount' in performance) ||
      typeof performance.interactionCount !== 'number'
    )
      throw new Error('Chromium no expone performance.interactionCount');
    if (!PerformanceObserver.supportedEntryTypes.includes('event'))
      throw new Error('Chromium no expone Event Timing');
    const initialCount = performance.interactionCount;
    const entries: PerformanceEventTiming[] = [];
    const observer = new PerformanceObserver((list) =>
      entries.push(...(list.getEntries() as PerformanceEventTiming[])),
    );
    observer.observe({
      type: 'event',
      buffered: false,
      durationThreshold: 16,
    } as PerformanceObserverInit);
    Object.assign(window, { t37Entries: entries, t37Observer: observer });
    return initialCount;
  });
  await action();
  await expect
    .poll(() => page.evaluate(() => performance.interactionCount))
    .toBeGreaterThan(initialCount);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  const durations = await page.evaluate(() => {
    const state = window as unknown as {
      t37Entries: PerformanceEventTiming[];
      t37Observer: PerformanceObserver;
    };
    state.t37Observer.disconnect();
    return state.t37Entries
      .filter((entry) => entry.interactionId > 0)
      .map((entry) => entry.duration);
  });
  // La API omite eventos por debajo de su umbral de 16 ms.
  expect(durations.every((value) => value < 200)).toBe(true);
}

test('visor, compartir y fachada bajo CPU 4× @inp', async ({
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
  try {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.goto('/notas/actividad-demo-1-actualizada');
    const copy = page
      .getByRole('region', { name: 'Compartir esta nota' })
      .getByRole('button', { name: 'Copiar enlace' });
    await copy.scrollIntoViewIfNeeded();
    await measure(page, () => copy.click());
    const facade = page.locator(
      '.embed-facade button[data-provider="youtube"]',
    );
    await facade.scrollIntoViewIfNeeded();
    await measure(page, () => facade.click());
    await expect(page.locator('.embed-facade iframe')).toHaveCount(1);
    await page.goto('/galeria/album-demo-1');
    const trigger = page.getByRole('button', { name: /Abrir foto 1 de/ });
    await expect(trigger).toBeEnabled();
    await measure(page, () => trigger.click());
    await expect(
      page.getByRole('dialog', { name: 'Visor de fotos' }),
    ).toBeVisible();
    await measure(page, () =>
      page.getByRole('button', { name: 'Foto siguiente' }).click(),
    );
  } finally {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await cdp.detach();
  }
});
