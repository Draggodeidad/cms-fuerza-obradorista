import { test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// screenshot: inicio
const directory = fileURLToPath(
  new URL('../../../../specs/004-frontend-mvp/evidence/T02/', import.meta.url),
);
for (const width of [375, 1280]) {
  test(`inicio-${width}`, async ({ page }) => {
    await mkdir(directory, { recursive: true });
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.screenshot({
      path: `${directory}/inicio-${width}.jpg`,
      type: 'jpeg',
      quality: 75,
      fullPage: true,
    });
  });
}
