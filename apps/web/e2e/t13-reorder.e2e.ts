import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

test.beforeEach(async ({ page }) => {
  await page.goto('/dev/ui');
  await expect(page.locator('#t13-list')).toBeVisible();
});

test('botones, foco, devolución y accesibilidad @axe', async ({ page }) => {
  const list = page.locator('#t13-list');
  const grid = page.locator('#t13-grid');
  await expect(
    list.getByRole('button', { name: 'Mover antes: Asamblea' }),
  ).toBeDisabled();
  const move = list.getByRole('button', { name: 'Mover antes: Recorrido' });
  await move.focus();
  await page.keyboard.press('Enter');
  await expect(list.locator('[data-item-id]').first()).toContainText(
    'Recorrido',
  );
  await expect(
    list.getByRole('button', { name: 'Mover después: Recorrido' }),
  ).toBeFocused();
  await expect(list.locator('[aria-live]')).toContainText('Posición 1 de 3');
  await expect(page.locator('#t13 section')).toHaveAttribute(
    'data-saved-ids',
    '1,0,2',
  );
  await page.getByLabel('Simular error al guardar').check();
  await list.getByRole('button', { name: 'Mover después: Recorrido' }).click();
  await expect(list.locator('[data-item-id]').first()).toContainText(
    'Recorrido',
  );
  await expect(list.locator('[aria-live]')).toContainText('No se pudo guardar');
  await expect(grid.locator('[data-item-id]')).toHaveCount(3);
  const targetSizes = await list
    .locator('button:not(:disabled), [aria-label^="Arrastrar:"]')
    .evaluateAll((elements) =>
      elements.map((el) => {
        el.scrollIntoView({ block: 'center' });
        const box = el.getBoundingClientRect();
        return [box.width, box.height];
      }),
    );
  expect(
    targetSizes.every(
      ([width, height]) => (width ?? 0) >= 44 && (height ?? 0) >= 44,
    ),
  ).toBe(true);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await expectNoAxeViolations(page);
});

test('arrastrar con ratón', async ({ page, isMobile }) => {
  test.skip(isMobile, 'La interacción táctil se verifica por separado');
  const list = page.locator('#t13-list');
  const handle = list.locator('[aria-label="Arrastrar: Asamblea"]');
  const target = list.locator('[data-item-id="2"]');
  await list.scrollIntoViewIfNeeded();
  const from = await handle.boundingBox();
  const to = await target.boundingBox();
  if (!from || !to) throw new Error('Sin coordenadas');
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, {
    steps: 20,
  });
  await page.mouse.up();
  await expect(list.locator('[data-item-id]').last()).toContainText('Asamblea');
});

test('pulsación larga táctil', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Requiere dispositivo táctil');
  const list = page.locator('#t13-list');
  await list.scrollIntoViewIfNeeded();
  const handle = await list
    .locator('[aria-label="Arrastrar: Asamblea"]')
    .boundingBox();
  const target = await list.locator('[data-item-id="2"]').boundingBox();
  if (!handle || !target) throw new Error('Sin coordenadas');
  const cdp = await page.context().newCDPSession(page);
  const point = (x: number, y: number) => ({ x, y });
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [
      point(handle.x + handle.width / 2, handle.y + handle.height / 2),
    ],
  });
  await page.waitForTimeout(450);
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [
      point(target.x + target.width / 2, target.y + target.height / 2),
    ],
  });
  await page.waitForTimeout(400);
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  });
  await expect(list.locator('[data-item-id]').last()).toContainText('Asamblea');
});

test('impide movimientos mientras se guarda', async ({ page }) => {
  const list = page.locator('#t13-list');
  await list.getByRole('button', { name: 'Mover después: Asamblea' }).click();
  await expect(
    list.getByRole('button', { name: 'Mover después: Recorrido' }),
  ).toBeDisabled();
  await expect(list.locator('[role="status"]')).toBeVisible();
  await expect(list.locator('[data-item-id]').first()).toContainText(
    'Recorrido',
  );
  await expect(list.locator('[role="status"]')).toHaveCount(0);
});
