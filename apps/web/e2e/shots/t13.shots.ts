import { test } from '@playwright/test';
import { captureShot } from '../fixtures/shots';
// screenshot: lista
// screenshot: rejilla
// screenshot: botones-movil
// screenshot: levantado
// screenshot: levantado-rejilla
// screenshot: guardando
// screenshot: error
for (const width of [375, 1280] as const) {
  for (const name of [
    'lista',
    'rejilla',
    'botones-movil',
    'levantado',
    'levantado-rejilla',
    'guardando',
    'error',
  ] as const) {
    test(`${name}-${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/dev/ui');
      const grid = name === 'rejilla' || name === 'levantado-rejilla';
      const area = page.locator(grid ? '#t13-grid' : '#t13-list');
      await area.waitFor();
      if (name === 'botones-movil')
        await area.locator('[data-item-id="2"]').scrollIntoViewIfNeeded();
      if (name === 'guardando' || name === 'error') {
        if (name === 'error')
          await page.getByLabel('Simular error al guardar').check();
        await area
          .getByRole('button', { name: 'Mover después: Asamblea' })
          .click();
        if (name === 'error') await area.locator('p.text-error').waitFor();
        else await area.getByRole('status').waitFor();
      }
      if (name.startsWith('levantado')) {
        const handle = area.locator('[data-item-id="0"] [data-drag-handle]');
        await handle.scrollIntoViewIfNeeded();
        const box = await handle.boundingBox();
        const target = await area.locator('[data-item-id="1"]').boundingBox();
        if (!box || !target) throw new Error('Sin coordenadas');
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.down();
        await page.mouse.move(box.x + box.width / 2, (box.y + target.y) / 2, {
          steps: 8,
        });
        await captureShot(page, 'T13', name, width, { fullPage: false });
      } else {
        await captureShot(page, 'T13', name, width, {
          selector:
            name === 'botones-movil'
              ? '#t13-list [data-item-id="2"]'
              : grid
                ? '#t13-grid'
                : '#t13-list',
        });
      }
    });
  }
}
