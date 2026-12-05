import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

test.beforeEach(async ({ page }) => {
  await page.goto('/dev/ui');
  await expect(page.locator('#t13-list')).toBeVisible({ timeout: 30_000 });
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
    .locator('button:not(:disabled), [data-drag-handle]')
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
  const handle = list.locator('[data-item-id="0"] [data-drag-handle]');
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
  await expect(
    list.locator('[data-item-id="2"] ~ [data-is-dnd-shadow-item-hint="true"]'),
  ).toHaveCount(1);
  await page.mouse.up();
  await expect(page.locator('#t13 section')).toHaveAttribute(
    'data-saved-ids',
    '1,2,0',
  );
  await expect(
    list.locator('[data-item-id="2"] ~ [data-item-id="0"]'),
  ).toHaveCount(1);
});

test('pulsación larga táctil', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Requiere dispositivo táctil');
  const list = page.locator('#t13-list');
  await list.scrollIntoViewIfNeeded();
  const handle = await list
    .locator('[data-item-id="0"] [data-drag-handle]')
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
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const list = page.locator('#t13-list');
  await list
    .getByRole('button', { name: 'Mover después: Asamblea' })
    .scrollIntoViewIfNeeded();
  const firstTop = await list
    .locator('[data-item-id]')
    .first()
    .evaluate((el) => el.getBoundingClientRect().top);
  await list.getByRole('button', { name: 'Mover después: Asamblea' }).click();
  await expect(list.locator('[role="status"]')).toBeVisible();
  const currentTop = await list
    .locator('[data-item-id]')
    .first()
    .evaluate((el) => el.getBoundingClientRect().top);
  expect(Math.abs(currentTop - firstTop)).toBeLessThan(1);
  await expect(
    list.getByRole('button', { name: 'Mover después: Recorrido' }),
  ).toBeDisabled();
  await expect(list.locator('[role="status"]')).toBeVisible();
  await expect(list.locator('[data-item-id]').first()).toContainText(
    'Recorrido',
  );
  await expect(list.locator('[role="status"]')).toHaveCount(0);
});

for (const failure of [false, true]) {
  test(`concilia cambios externos durante guardado (${failure ? 'fallo' : 'éxito'})`, async ({
    page,
  }) => {
    const list = page.locator('#t13-list');
    if (failure) await page.getByLabel('Simular error al guardar').check();
    await list.getByRole('button', { name: 'Mover después: Asamblea' }).click();
    await page.getByRole('button', { name: 'Actualizar elementos' }).click();
    await expect(list.getByText('Recorrido actualizada')).toBeVisible();
    const update = page.getByRole('button', { name: 'Actualizar elementos' });
    await expect(update).toBeFocused();
    await expect(list.locator('[role="status"]')).toHaveCount(0);
    await expect(update).toBeFocused();
    await expect(list.locator('[data-item-id]')).toHaveCount(3);
    await expect(list.locator('[data-item-id]').first()).toHaveAttribute(
      'data-item-id',
      failure ? '0' : '1',
    );
    await expect(list.locator('[data-item-id]').last()).toHaveAttribute(
      'data-item-id',
      'new',
    );
  });
}

test('no entrega el asa al teclado y repite el anuncio de error', async ({
  page,
}) => {
  const list = page.locator('#t13-list');
  await page.getByLabel('Simular error al guardar').check();
  const action = list.getByRole('button', { name: 'Mover después: Asamblea' });
  await action.focus();
  await page.keyboard.press('Tab');
  await expect(list.locator('[data-drag-handle]:focus')).toHaveCount(0);
  await list.locator('[aria-live]').evaluate((node) => {
    (node as HTMLElement & { changes?: string[] }).changes = [];
    new MutationObserver(() =>
      (node as HTMLElement & { changes: string[] }).changes.push(
        node.textContent ?? '',
      ),
    ).observe(node, { childList: true, subtree: true, characterData: true });
  });
  await action.click();
  await expect(list.locator('[role="status"]')).toHaveCount(0);
  await action.click();
  await expect(list.locator('[role="status"]')).toHaveCount(0);
  const changes = await list
    .locator('[aria-live]')
    .evaluate((node) => (node as HTMLElement & { changes: string[] }).changes);
  expect(
    changes.filter((value) => value.includes('No se pudo guardar')).length,
  ).toBe(2);
});

for (const failure of [false, true]) {
  test(`concilia cambios externos al soltar (${failure ? 'fallo' : 'éxito'})`, async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'El arrastre con ratón se verifica en escritorio');
    if (failure) await page.getByLabel('Simular error al guardar').check();
    const list = page.locator('#t13-list');
    const handle = list.locator('[data-item-id="0"] [data-drag-handle]');
    await list.evaluate((element) =>
      window.scrollTo(
        0,
        element.getBoundingClientRect().top + window.scrollY - 100,
      ),
    );
    const from = await handle.boundingBox();
    const to = await list.locator('[data-item-id="2"]').boundingBox();
    if (!from || !to) throw new Error('Sin coordenadas');
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, {
      steps: 10,
    });
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    const shadow = list.locator('[data-is-dnd-shadow-item-hint="true"]');
    await expect(shadow).toHaveAttribute('inert', '');
    await expect(shadow.locator('button')).toHaveCount(0);
    await expect(
      list.locator(
        '[data-item-id="1"] ~ [data-is-dnd-shadow-item-hint="true"]',
      ),
    ).toHaveCount(1);
    await page
      .getByRole('button', { name: 'Actualizar elementos' })
      .evaluate((button: HTMLButtonElement) => button.click());
    await expect(page.locator('#t13 section')).toHaveAttribute(
      'data-input-ids',
      '1,0,new',
    );
    await page.mouse.up();
    await expect(list.locator('[role="status"]')).toHaveCount(0);
    await expect(list.locator('[data-item-id]')).toHaveCount(3);
    if (failure) {
      await expect(list.locator('p.text-error')).toBeVisible();
      await expect(list.locator('[data-item-id]').first()).toHaveAttribute(
        'data-item-id',
        '0',
      );
    } else {
      await expect(page.locator('#t13 section')).toHaveAttribute(
        'data-saved-ids',
        '1,0,new',
      );
    }
    await expect(list.getByText('Recorrido actualizada')).toBeVisible();
    await expect(
      list.locator('[data-item-id="0"] [data-action]:focus'),
    ).toHaveCount(1);
  });
}
test('movimiento reducido y axe en reposo', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const list = page.locator('#t13-list');
  await list.getByRole('button', { name: 'Mover después: Asamblea' }).click();
  await expect(list.locator('[role="status"]')).toHaveCount(0);
  expect(
    await list
      .locator('[data-item-id]')
      .first()
      .evaluate((node) => getComputedStyle(node).transform),
  ).toBe('none');
  await expectNoAxeViolations(page);
});

test('desmontar durante guardado conserva el foco y no falla', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page
    .locator('#t13-list')
    .getByRole('button', { name: 'Mover después: Asamblea' })
    .click();
  const hide = page.getByRole('button', { name: 'Ocultar lista' });
  await hide.click();
  await expect(page.locator('#t13 section')).toHaveAttribute(
    'data-saved-ids',
    '1,0,2',
  );
  await expect(
    page.getByRole('button', { name: 'Mostrar lista' }),
  ).toBeFocused();
  expect(errors).toEqual([]);
});

test('un gesto táctil corto desplaza sin iniciar arrastre', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Requiere dispositivo táctil');
  const handle = page.locator(
    '#t13-list [data-item-id="0"] [data-drag-handle]',
  );
  await handle.scrollIntoViewIfNeeded();
  const box = await handle.boundingBox();
  if (!box) throw new Error('Sin coordenadas');
  const startY = await page.evaluate(() => window.scrollY);
  const cdp = await page.context().newCDPSession(page);
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x, y }],
  });
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ x, y: y - 100 }],
  });
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  });
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(startY);
  await expect(
    page.locator('#t13-list [data-is-dnd-shadow-item-hint="true"]'),
  ).toHaveCount(0);
});
