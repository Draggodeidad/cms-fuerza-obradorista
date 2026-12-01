import { test } from '@playwright/test';
import { captureShot } from '../fixtures/shots';
// screenshot: lista
// screenshot: rejilla
// screenshot: botones-movil
// screenshot: levantado
for (const width of [375, 1280] as const) {
  for (const name of [
    'lista',
    'rejilla',
    'botones-movil',
    'levantado',
  ] as const) {
    test(`${name}-${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/dev/ui');
      await page.locator('#t13-list').waitFor();
      if (name === 'levantado') {
        const handle = page.locator(
          '#t13-list [aria-label="Arrastrar: Asamblea"]',
        );
        await handle.scrollIntoViewIfNeeded();
        const box = await handle.boundingBox();
        if (!box) throw new Error('Sin coordenadas');
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.down();
        await page.mouse.move(
          box.x + box.width / 2,
          box.y + box.height / 2 + 20,
          { steps: 5 },
        );
      }
      await captureShot(page, 'T13', name, width, {
        selector: name === 'rejilla' ? '#t13-grid' : '#t13-list',
      });
    });
  }
}
