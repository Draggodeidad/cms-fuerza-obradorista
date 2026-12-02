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
  const area = page.locator('#t08');
  await expect(area.getByText('Mostrando 1–20 de 134')).toBeVisible();
  await expect(area.getByLabel('Resultados por página')).toHaveValue('20');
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
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectNoAxeViolations(page);
    await page.getByRole('button', { name: 'Listo' }).click();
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
  const area = page.locator('#t08');
  if (isMobile) await area.getByRole('button', { name: 'Filtros (0)' }).click();
  const filter = isMobile
    ? page.getByRole('dialog').getByLabel('Estado', { exact: true })
    : area.getByLabel('Estado', { exact: true });
  await filter.selectOption('Borrador');
  if (isMobile) {
    await page.getByRole('button', { name: 'Listo' }).click();
    await expect(
      area.getByRole('button', { name: 'Filtros (1)' }),
    ).toBeVisible();
  }
  await expect(area.getByText('Mostrando 1–20 de 67')).toBeVisible();
  await area.getByLabel('Resultados por página').selectOption('50');
  await expect(area.getByText('Mostrando 1–50 de 67')).toBeVisible();
  await area
    .getByRole('button', { name: 'Acciones para Asamblea 1', exact: true })
    .click();
  await expect(
    page.getByRole('menuitem', { name: 'Ver detalle' }),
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
