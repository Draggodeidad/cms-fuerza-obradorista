import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

test.beforeEach(async ({ page }) => {
  await page.goto('/dev/ui#t08');
  await expect(page.locator('#t08-title')).toBeVisible({ timeout: 30_000 });
});

test('paginación, búsqueda, historial y estados @axe', async ({
  page,
  isMobile,
}) => {
  const area = page
    .locator('#t08')
    .getByRole('region', { name: 'Tabla con filtros y paginación' });
  await expect(area.getByText('Mostrando 1–20 de 134')).toBeVisible();
  await expect(area.getByLabel('Resultados por página')).toContainText('20');
  await area.getByRole('button', { name: 'Siguiente' }).click();
  await expect(area.getByText('Mostrando 21–40 de 134')).toBeVisible();
  await page.goBack();
  await expect(area.getByText('Mostrando 1–20 de 134')).toBeVisible();
  await page.goForward();
  await expect(area.getByText('Mostrando 21–40 de 134')).toBeVisible();
  await area.getByLabel('Buscar notas').fill('imposible');
  await expect(
    area.getByText('No hay resultados con estos filtros.'),
  ).toBeVisible();
  await area.getByRole('button', { name: 'Quitar filtros' }).click();
  await expect(area.getByText('Mostrando 1–20 de 134')).toBeVisible();
  if (isMobile) {
    await area.getByRole('button', { name: 'Filtros (0)' }).click();
    await expect(
      page.getByRole('dialog', { name: 'Filtros', exact: true }),
    ).toBeVisible();
    await expectNoAxeViolations(page);
    await page
      .getByRole('dialog', { name: 'Filtros', exact: true })
      .getByRole('button', { name: 'Listo' })
      .click();
    await expect(
      area.getByRole('button', { name: 'Filtros (0)' }),
    ).toBeFocused();
  }
  await area.getByLabel('Estado de demostración').selectOption('empty');
  await expect(area.getByText('Aún no hay resultados.')).toBeVisible();
  await area.getByLabel('Estado de demostración').selectOption('loading');
  await expect(area.getByRole('status')).toContainText('Cargando resultados');
  await area.getByLabel('Estado de demostración').selectOption('error');
  await expect(area.getByRole('alert')).toContainText('demo-123');
  await area.getByRole('button', { name: 'Reintentar' }).click();
  await expect(area.getByText('Mostrando 1–20 de 134')).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await expectNoAxeViolations(page);
});

test('filtros, tamaño, menú y objetivos táctiles', async ({
  page,
  isMobile,
}) => {
  const area = page
    .locator('#t08')
    .getByRole('region', { name: 'Tabla con filtros y paginación' });
  if (isMobile) await area.getByRole('button', { name: 'Filtros (0)' }).click();
  const filter = isMobile
    ? page
        .getByRole('dialog', { name: 'Filtros', exact: true })
        .getByLabel('Estado', { exact: true })
    : area.getByLabel('Estado', { exact: true });
  await filter.click();
  await page
    .getByRole('listbox')
    .getByRole('option', { name: 'Borrador' })
    .click();
  if (isMobile) {
    await page
      .getByRole('dialog', { name: 'Filtros', exact: true })
      .getByRole('button', { name: 'Listo' })
      .click();
    await expect(
      area.getByRole('button', { name: 'Filtros (1)' }),
    ).toBeVisible();
  }
  await expect(area.getByText('Mostrando 1–20 de 67')).toBeVisible();
  await area.getByLabel('Resultados por página').click();
  await page
    .getByRole('listbox')
    .getByRole('option', { name: '50', exact: true })
    .click();
  await expect(area.getByText('Mostrando 1–50 de 67')).toBeVisible();
  await area
    .getByRole('button', { name: 'Acciones para Asamblea 1', exact: true })
    .click();
  await expect(
    page.getByRole('menu').getByRole('menuitem', { name: 'Ver detalle' }),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  const sizes = await area
    .locator('button:not(:disabled), input, select')
    .evaluateAll((elements) =>
      elements
        .filter((el) => el.getClientRects().length)
        .map((el) => {
          el.scrollIntoView({ block: 'center' });
          const r = el.getBoundingClientRect();
          return [r.width, r.height];
        }),
    );
  expect(
    sizes.every(([width, height]) => (width ?? 0) >= 44 && (height ?? 0) >= 44),
  ).toBe(true);
});

test('normaliza URL y cancela búsquedas pendientes', async ({
  page,
  isMobile,
}) => {
  for (const [query, expected] of [
    ['page=99', 'Página 7 de 7'],
    ['page=2abc', 'Página 1 de 7'],
    ['pageSize=999', 'Página 1 de 7'],
    ['pageSize=17', 'Página 1 de 8'],
  ]) {
    await page.goto(`/dev/ui?${query}#t08`);
    const area = page
      .locator('#t08')
      .getByRole('region', { name: 'Tabla con filtros y paginación' });
    await expect(area.getByText(expected)).toBeVisible({ timeout: 30_000 });
    if (query === 'page=99') await expect(page).toHaveURL(/page=7/);
    if (query === 'page=2abc') await expect(page).toHaveURL(/page=1/);
    if (query === 'pageSize=999') await expect(page).toHaveURL(/pageSize=20/);
    if (query === 'pageSize=17')
      await expect(area.getByLabel('Resultados por página')).toContainText(
        '17',
      );
  }
  await page.goto('/dev/ui#t08');
  const area = page
    .locator('#t08')
    .getByRole('region', { name: 'Tabla con filtros y paginación' });
  await expect(area.getByLabel('Buscar notas')).toBeVisible({
    timeout: 30_000,
  });
  await area.getByLabel('Buscar notas').fill('vieja');
  await area.getByRole('button', { name: 'Siguiente' }).click();
  await page.waitForTimeout(500);
  await expect(page).not.toHaveURL(/q=vieja/);
  await expect(area.getByText('Página 2 de 7')).toBeVisible();
  await area.getByLabel('Buscar notas').fill('antigua');
  await page.goBack();
  await page.waitForTimeout(500);
  await expect(page).not.toHaveURL(/q=antigua/);
  await expect(area.getByText('Página 1 de 7')).toBeVisible();
  const audit = page
    .locator('#t08')
    .getByRole('region', { name: 'Ejemplo de bitácora' });
  if (isMobile) {
    await audit.getByRole('button', { name: 'Filtros (0)' }).click();
    await expect(
      page
        .getByRole('dialog', { name: 'Filtros', exact: true })
        .getByLabel('Desde'),
    ).toBeVisible();
  } else await expect(audit.getByLabel('Desde')).toBeVisible();
});

test('tarjetas etiquetadas y fechas de bitácora en hora local', async ({
  page,
  isMobile,
}) => {
  const area = page
    .locator('#t08')
    .getByRole('region', { name: 'Tabla con filtros y paginación' });
  if (isMobile) {
    const card = area.locator('ul > li').first();
    await expect(card.locator('dl dt')).toHaveText(['Título', 'Estado']);
    expect(await card.locator('dl dd').count()).toBe(2);
    const auditCard = page
      .locator('#t08')
      .getByRole('region', { name: 'Ejemplo de bitácora' })
      .locator('ul > li')
      .first();
    for (const current of [card, auditCard]) {
      expect(
        await current
          .locator('dl > div')
          .evaluateAll(
            (groups) =>
              groups.length > 0 &&
              groups.every(
                (group) =>
                  Array.from(group.children, (child) => child.tagName).join(
                    ',',
                  ) === 'DT,DD',
              ),
          ),
      ).toBe(true);
    }

    expect(
      await card
        .locator('dl dd')
        .evaluateAll((values) =>
          values.every(
            (value) => value.previousElementSibling?.tagName === 'DT',
          ),
        ),
    ).toBe(true);
  }
  const audit = page
    .locator('#t08')
    .getByRole('region', { name: 'Ejemplo de bitácora' });
  if (isMobile)
    await audit.getByRole('button', { name: 'Filtros (0)' }).click();
  const fields = isMobile
    ? page.getByRole('dialog', { name: 'Filtros', exact: true })
    : audit;
  await fields.getByLabel('Desde').fill('2026-12-05');
  await expect
    .poll(() => new URL(page.url()).searchParams.get('from'))
    .toBe('2026-12-05T06:00:00.000Z');
  expect(new URL(page.url()).searchParams.get('from')).toMatch(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
  );
  await expect(fields.getByLabel('Desde')).toHaveValue('2026-12-05');
  await fields.getByLabel('Hasta').fill('2026-12-05');
  await expect
    .poll(() => new URL(page.url()).searchParams.get('to'))
    .toBe('2026-12-06T05:59:59.999Z');
  await expect(fields.getByLabel('Hasta')).toHaveValue('2026-12-05');
  if (isMobile)
    await page
      .getByRole('dialog', { name: 'Filtros', exact: true })
      .getByRole('button', { name: 'Listo' })
      .click();
  await expect(audit.getByText('Mostrando 1–13 de 13')).toBeVisible();
  await expect(
    audit.getByText('5 de diciembre de 2026').filter({ visible: true }).first(),
  ).toBeVisible();
  await expect(audit.getByText('4 de diciembre de 2026')).toHaveCount(0);
});

for (const width of [320, 375]) {
  test(`tarjetas y paginación móvil a ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    const area = page
      .locator('#t08')
      .getByRole('region', { name: 'Tabla con filtros y paginación' });
    const cards = area.locator('ul > li');
    await expect(cards).toHaveCount(20);
    expect(
      await cards.evaluateAll((items) =>
        items.every((item) => {
          let parent = item.parentElement;
          const region = item.closest('section');
          while (parent && parent !== region) {
            const style = getComputedStyle(parent);
            if (
              ['Top', 'Right', 'Bottom', 'Left'].some(
                (side) =>
                  parseFloat(
                    style.getPropertyValue(
                      `border-${side.toLowerCase()}-width`,
                    ),
                  ) > 0,
              )
            )
              return false;
            parent = parent.parentElement;
          }
          return getComputedStyle(item).textAlign === 'left';
        }),
      ),
    ).toBe(true);
    const previous = area.getByRole('button', { name: 'Anterior' });
    const next = area.getByRole('button', { name: 'Siguiente' });
    const pageLabel = area.getByText('Página 1 de 7');
    const boxes = await Promise.all([
      previous.boundingBox(),
      next.boundingBox(),
      pageLabel.boundingBox(),
    ]);
    expect(boxes.every((box) => box !== null)).toBe(true);
    expect(Math.abs(boxes[0]!.y - boxes[1]!.y)).toBeLessThan(1);
    expect(boxes[2]!.y).toBeGreaterThanOrEqual(boxes[0]!.y);
    expect(boxes[2]!.y + boxes[2]!.height).toBeLessThanOrEqual(
      boxes[0]!.y + boxes[0]!.height,
    );
    for (const state of ['loading', 'empty', 'error']) {
      await area.getByLabel('Estado de demostración').selectOption(state);
      const surface =
        state === 'loading'
          ? area.getByRole('status')
          : state === 'error'
            ? area.getByRole('alert')
            : area.getByText('Aún no hay resultados.').locator('..');
      await expect(surface).toBeVisible();
      expect(
        await surface.evaluate((el) => {
          const parent = el.parentElement;
          return (
            parent !== null &&
            parseFloat(getComputedStyle(parent).borderTopWidth) > 0 &&
            parseFloat(getComputedStyle(el).borderTopWidth) === 0
          );
        }),
      ).toBe(true);
    }
  });
}

test('paginación agrupada a la derecha en escritorio', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const area = page
    .locator('#t08')
    .getByRole('region', { name: 'Tabla con filtros y paginación' });
  const range = area.getByText('Mostrando 1–20 de 134');
  const size = area.getByLabel('Resultados por página');
  const previous = area.getByRole('button', { name: 'Anterior' });
  const next = area.getByRole('button', { name: 'Siguiente' });
  const [rangeBox, sizeBox, previousBox, nextBox] = await Promise.all([
    range.boundingBox(),
    size.boundingBox(),
    previous.boundingBox(),
    next.boundingBox(),
  ]);
  expect(rangeBox).not.toBeNull();
  expect(sizeBox).not.toBeNull();
  expect(previousBox).not.toBeNull();
  expect(nextBox).not.toBeNull();
  expect(sizeBox!.x).toBeGreaterThan(rangeBox!.x + rangeBox!.width);
  expect(Math.abs(sizeBox!.y - previousBox!.y)).toBeLessThan(1);
  expect(previousBox!.x).toBeGreaterThan(sizeBox!.x + sizeBox!.width);
  expect(nextBox!.x).toBeGreaterThan(previousBox!.x);
  expect(previousBox!.x - (sizeBox!.x + sizeBox!.width)).toBeLessThan(
    sizeBox!.x - (rangeBox!.x + rangeBox!.width),
  );
});
