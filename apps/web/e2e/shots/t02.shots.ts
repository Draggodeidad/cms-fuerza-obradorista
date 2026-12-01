import { test } from '@playwright/test';
import { captureShot } from '../fixtures/shots';

// screenshot: inicio
for (const width of [375, 1280] as const) {
  test(`inicio-${width}`, async ({ page }) => {
    await page.goto('/');
    await captureShot(page, 'T02', 'inicio', width);
  });
}
