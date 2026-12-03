import { test, expect } from './fixtures/test';
import type { Locator, Page } from '@playwright/test';

async function tabTo(page: Page, target: Locator) {
  for (let i = 0; i < 250; i++) {
    if (await target.evaluate((el) => document.activeElement === el)) return;
    await page.keyboard.press('Tab');
  }
  throw new Error('No se alcanzó el control con Tab');
}
import { expectNoAxeViolations } from './fixtures/axe';

async function expectTargets(page: Page, scope: Page | Locator = page) {
  await page.waitForTimeout(350);
  const result = await scope
    .locator(
      'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), a[href], [role="menuitem"], [role="option"], [role="checkbox"], [role="switch"], [role="radio"], [role="tab"], [role="combobox"], [role="button"]',
    )
    .evaluateAll((elements) =>
      (() => {
        let measured = 0;
        const bad = elements.flatMap((el) => {
          if (
            el.matches('a[href]:not([role]), a[href][role=link]') &&
            getComputedStyle(el).display === 'inline' &&
            el.closest('p, li, blockquote, figcaption')
          )
            return [];
          const initial = el.getBoundingClientRect();
          if (
            !initial.width ||
            !initial.height ||
            getComputedStyle(el).visibility !== 'visible' ||
            el.closest(
              '[aria-hidden="true"], [aria-disabled="true"], :disabled',
            )
          )
            return [];
          el.scrollIntoView({ block: 'center', behavior: 'instant' });
          const r = el.getBoundingClientRect();
          measured++;
          let w = r.width,
            h = r.height;
          const p = getComputedStyle(el, '::after');
          if (
            p.position === 'absolute' &&
            p.content !== 'none' &&
            p.pointerEvents !== 'none'
          ) {
            const pw = parseFloat(p.width),
              ph = parseFloat(p.height);
            const cx = r.left + r.width / 2,
              cy = r.top + r.height / 2;
            const points = [
              [cx - pw / 2 + 1, cy],
              [cx + pw / 2 - 1, cy],
              [cx, cy - ph / 2 + 1],
              [cx, cy + ph / 2 - 1],
            ];
            const hits = points.every(([x, y]) => {
              if (
                x === undefined ||
                y === undefined ||
                x < 0 ||
                y < 0 ||
                x >= innerWidth ||
                y >= innerHeight
              )
                return false;
              const hit = document.elementFromPoint(x, y);
              return hit === el || (!!hit && el.contains(hit));
            });
            if (hits) {
              w = Math.max(w, pw);
              h = Math.max(h, ph);
            }
          }
          return w < 44 || h < 44
            ? [`${el.outerHTML.slice(0, 250)}: ${w}x${h}`]
            : [];
        });
        return { bad, measured };
      })(),
    );
  expect(result.bad).toEqual([]);
  if (scope === page) expect(result.measured).toBeGreaterThanOrEqual(80);
}

test('catálogo, teclado y accesibilidad @axe', async ({ page }) => {
  test.setTimeout(90_000);
  const response = await page.goto('/dev/ui');
  if (process.env.FO_PREVIEW === '1') {
    expect(response?.status()).toBe(404);
    return;
  }
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole('heading', { name: 'Catálogo de interfaz' }),
  ).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('#t04')).toContainText('Referencia visual');
  await expect(page.getByText('Publicado', { exact: true })).toBeVisible();
  await expectNoAxeViolations(page);
  const busyButton = page.locator('button[aria-busy]:not(:disabled)');
  const widthBefore = await busyButton.evaluate(
    (el) => (el as HTMLElement).offsetWidth,
  );
  await tabTo(page, busyButton);
  await page.keyboard.press('Enter');
  await expect(busyButton).toHaveAttribute('aria-busy', 'true');
  expect(
    await busyButton.evaluate((el) => (el as HTMLElement).offsetWidth),
  ).toBe(widthBefore);
  for (const [triggerName, dialogName, role] of [
    ['Abrir diálogo', 'Confirmar cambios', 'dialog'],
    ['Abrir confirmación destructiva', 'Eliminar nota', 'alertdialog'],
    ['Abrir hoja', 'Opciones', 'dialog'],
  ] as const) {
    const trigger = page.getByRole('button', {
      name: triggerName,
      exact: true,
    });
    await tabTo(page, trigger);
    await page.keyboard.press('Enter');
    const dialog = page.getByRole(role, { name: dialogName });
    await expect(dialog).toBeVisible();
    await expectNoAxeViolations(page);
    await expectTargets(page, dialog);
    if (role === 'alertdialog') {
      await expect(
        dialog.getByRole('button', { name: 'Eliminar', exact: true }),
      ).toBeDisabled();
      await tabTo(page, dialog.getByRole('textbox'));
      await page.keyboard.type('Asamblea en el municipio');
      await expect(
        dialog.getByRole('button', { name: 'Eliminar', exact: true }),
      ).toBeEnabled();
    }
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab');
      expect(
        await dialog.evaluate((el) => el.contains(document.activeElement)),
      ).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  }
  const longTrigger = page.getByRole('button', { name: 'Abrir diálogo largo' });
  await tabTo(page, longTrigger);
  await page.keyboard.press('Enter');
  const longDialog = page.getByRole('dialog', { name: 'Revisar información' });
  await expect(longDialog).toBeVisible();
  await longDialog.locator('.max-h-4xl').evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  await expect(
    longDialog.getByRole('heading', { name: 'Revisar información' }),
  ).toBeInViewport();
  await expect(
    longDialog.getByRole('button', { name: 'Cerrar' }).first(),
  ).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(longTrigger).toBeFocused();
  const firstTab = page.getByRole('tab', { name: 'Biblioteca' });
  await tabTo(page, firstTab);
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Subir nueva' })).toBeFocused();
  const menu = page.getByRole('button', { name: 'Abrir menú', exact: true });
  await tabTo(page, menu);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('menuitem', { name: 'Editar' })).toBeVisible();
  await expectTargets(page, page.getByRole('menu'));
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Archivar' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await expectTargets(page);
});

test('un enlace en texto con rol de botón sí se mide', async ({ page }) => {
  test.skip(process.env.FO_PREVIEW === '1', 'Solo desarrollo');
  await page.goto('/dev/ui');
  const paragraph = page.locator('#t07 .reading p').first();
  await expect(paragraph).toBeVisible({ timeout: 30_000 });
  await paragraph.evaluate((element) => {
    const link = document.createElement('a');
    link.href = '#';
    link.setAttribute('role', 'button');
    link.textContent = 'x';
    element.appendChild(link);
  });
  await expect(expectTargets(page, paragraph)).rejects.toThrow(/button/);
});

test('movimiento reducido elimina el desplazamiento', async ({ page }) => {
  test.skip(process.env.FO_PREVIEW === '1', 'Solo desarrollo');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/dev/ui');
  const button = page.getByRole('button', { name: 'Mostrar movimiento' });
  await expect(button).toBeVisible({ timeout: 30_000 });
  await button.click();
  const motion = page.locator('.motion-example');
  expect(await motion.evaluate((el) => getComputedStyle(el).translate)).toBe(
    'none',
  );
});

test('los campos móviles no desbordan ni desplazan el selector', async ({
  page,
}) => {
  test.skip(process.env.FO_PREVIEW === '1', 'Solo desarrollo');
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/dev/ui');
  const select = page.locator('#fields').getByRole('combobox', {
    name: 'Categoría · Normal',
  });
  await expect(select).toBeVisible({ timeout: 30_000 });
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(
    await page.evaluate(() => document.documentElement.clientWidth),
  );
  await select.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      select.evaluate(
        (element) =>
          new Promise<boolean>((resolve) => {
            requestAnimationFrame(() => {
              const before = element.getBoundingClientRect();
              requestAnimationFrame(() => {
                const after = element.getBoundingClientRect();
                resolve(before.x === after.x && before.y === after.y);
              });
            });
          }),
      ),
    )
    .toBe(true);
  const before = await select.boundingBox();
  await select.click();
  const after = await select.boundingBox();
  expect(before).not.toBeNull();
  expect(after).not.toBeNull();
  expect(Math.abs(after!.x - before!.x)).toBeLessThan(1);
  expect(Math.abs(after!.y - before!.y)).toBeLessThan(1);
});

test('el selector refleja la opción elegida con ratón y teclado', async ({
  page,
}) => {
  test.skip(process.env.FO_PREVIEW === '1', 'Solo desarrollo');
  await page.goto('/dev/ui');
  const select = page.getByRole('combobox', { name: 'Categoría · Normal' });
  await expect(select).toBeVisible({ timeout: 30_000 });
  await select.click();
  await expectTargets(page, page.getByRole('listbox'));
  await page.getByRole('option', { name: 'Comunicados' }).click();
  await expect(select).toContainText('Comunicados');
  await select.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await expect(select).toContainText('Noticias');
});

test('objetivos en popover y calendario', async ({ page }) => {
  test.skip(process.env.FO_PREVIEW === '1', 'Solo desarrollo');
  await page.goto('/dev/ui');
  const popover = page.getByRole('button', { name: 'Abrir información' });
  await expect(popover).toBeVisible({ timeout: 30_000 });
  await popover.click();
  await expectTargets(page, page.locator('[data-slot=popover-content]'));
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Fecha · Normal' }).click();
  await expectTargets(page, page.locator('[data-slot=popover-content]'));
});

test('etiquetas y solo lectura respetan el estado', async ({ page }) => {
  test.skip(process.env.FO_PREVIEW === '1', 'Solo desarrollo');
  await page.goto('/dev/ui');
  const checkbox = page.getByRole('checkbox', {
    name: 'Mostrar en portada · Normal',
  });
  await expect(checkbox).toBeVisible({ timeout: 30_000 });
  await page.getByText('Mostrar en portada · Normal', { exact: true }).click();
  await expect(checkbox).toBeChecked();
  const toggle = page.getByRole('switch', {
    name: 'Activar publicación · Normal',
  });
  await page.getByText('Activar publicación · Normal', { exact: true }).click();
  await expect(toggle).toBeChecked();
  const readonly = page.getByRole('checkbox', {
    name: 'Mostrar en portada · Solo lectura',
  });
  const before = await readonly.getAttribute('data-state');
  await page
    .getByText('Mostrar en portada · Solo lectura', { exact: true })
    .click();
  await expect(readonly).toHaveAttribute('data-state', before!);
});

test('formato presionado conserva un borde contrastante', async ({ page }) => {
  test.skip(process.env.FO_PREVIEW === '1', 'Solo desarrollo');
  await page.goto('/dev/ui');
  const bold = page.getByRole('button', { name: 'Negrita' });
  await expect(bold).toBeVisible({ timeout: 30_000 });
  await expect(bold).toHaveAttribute('data-state', 'on');
  await bold.click();
  await expect(bold).toHaveAttribute('data-state', 'off');
  await bold.click();
  await expect(bold).toHaveAttribute('data-state', 'on');
  const ratio = await bold.evaluate((element) => {
    const style = getComputedStyle(element);
    const luminance = (color: string) => {
      const channels = color
        .match(/\d+/g)!
        .slice(0, 3)
        .map(Number)
        .map((v) => {
          const c = v / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
      return (
        0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!
      );
    };
    const a = luminance(style.borderColor),
      b = luminance(style.backgroundColor);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  });
  expect(ratio).toBeGreaterThanOrEqual(3);
});

test('tipografía y accesibilidad de campos de fecha y radio', async ({
  page,
}) => {
  test.skip(process.env.FO_PREVIEW === '1', 'Solo desarrollo');
  await page.goto('/dev/ui');
  const label = page.locator('[data-slot=field-label]').first();
  const legend = page.locator('legend[data-slot=field-legend]').first();
  for (const property of ['font-size', 'font-weight']) {
    await expect(legend).toHaveCSS(
      property,
      await label.evaluate(
        (el, p) => getComputedStyle(el).getPropertyValue(p),
        property,
      ),
    );
  }
  await legend.evaluate((el) => el.setAttribute('data-variant', 'legend'));
  await expect(legend).toHaveCSS(
    'font-weight',
    await label.evaluate((el) => getComputedStyle(el).fontWeight),
  );
  const input = page.locator('#field-text-normal');
  await expect(legend).toHaveCSS(
    'font-size',
    await input.evaluate((el) => getComputedStyle(el).fontSize),
  );
  const date = page.locator('#field-date-normal');
  for (const property of ['font-size', 'font-weight', 'font-family']) {
    await expect(date).toHaveCSS(
      property,
      await input.evaluate(
        (el, p) => getComputedStyle(el).getPropertyValue(p),
        property,
      ),
    );
  }
  const empty = page.locator('#field-date-help');
  await expect(empty).toContainText('Selecciona una fecha');
  await expect(empty).toHaveCSS(
    'color',
    await input.evaluate((el) => getComputedStyle(el, '::placeholder').color),
  );
  await expect(empty).toHaveAccessibleName(/^Fecha ·/);
  const readonly = page.locator('#field-date-readonly');
  await expect(readonly).toHaveAttribute('aria-disabled', 'true');
  await readonly.focus();
  await expect(readonly).toBeFocused();
  for (const action of ['click', 'Enter', 'Space']) {
    if (action === 'click') await readonly.click({ force: true });
    else await page.keyboard.press(action);
    await expect(page.locator('[data-slot=popover-content]')).toHaveCount(0);
  }
  const group = page.getByRole('radiogroup', { name: /Visibilidad.*error/i });
  await expect(group).toHaveAttribute('aria-describedby', /error/);
  await expect(group.getByRole('radio').nth(1)).toHaveAttribute(
    'aria-describedby',
    /error/,
  );
});
