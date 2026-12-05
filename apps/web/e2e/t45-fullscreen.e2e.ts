import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

for (const width of [375, 1280]) {
  test(`diálogo de cuenta ${width}`, async ({ newContext }) => {
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      viewport: { width, height: 700 },
    });
    const page = await context.newPage();
    await page.goto('/admin/usuarios');
    const trigger = page.getByRole('button', { name: 'Nueva cuenta' });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Nueva cuenta' });
    await expect(dialog).toBeVisible();
    if (width === 375)
      await expect
        .poll(async () => (await dialog.boundingBox())?.width)
        .toBe(375);
    const box = await dialog.boundingBox();
    expect(box).not.toBeNull();
    if (width === 375 && box) {
      expect(Math.abs(box.width - width)).toBeLessThanOrEqual(1);
      expect(Math.abs(box.height - 700)).toBeLessThanOrEqual(1);
      const submit = dialog.getByRole('button', { name: 'Crear cuenta' });
      await expect(submit).toBeInViewport();
      await dialog.locator('fieldset').evaluate((element) => {
        const extra = document.createElement('p');
        extra.textContent = 'Contenido largo '.repeat(300);
        element.append(extra);
      });
      await expect(submit).toBeInViewport();
      const footerBefore = await submit.boundingBox();
      await dialog.locator(':scope > div').evaluate((element) => {
        element.scrollTop = element.scrollHeight / 2;
      });
      const footerAfter = await submit.boundingBox();
      expect(Math.abs(footerAfter!.y - footerBefore!.y)).toBeLessThanOrEqual(1);
      await dialog
        .locator('fieldset')
        .evaluate((element) => element.lastElementChild?.remove());
    } else if (box) {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const sizes = await dialog.evaluate((element) => {
        const before = element.getBoundingClientRect();
        const first = { width: before.width, height: before.height };
        element.removeAttribute('data-fullscreen');
        for (const node of [element, ...element.querySelectorAll('*')]) {
          for (const name of [...node.classList])
            if (name.startsWith('max-md:')) node.classList.remove(name);
        }
        const after = element.getBoundingClientRect();
        return { first, second: { width: after.width, height: after.height } };
      });
      expect(sizes.second).toEqual(sizes.first);
    }
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
    await expectNoAxeViolations(page);
    for (let i = 0; i < 15; i++) {
      await page.keyboard.press('Tab');
      expect(
        await dialog.evaluate((el) => el.contains(document.activeElement)),
      ).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await context.close();
  });
}

test('confirmación ocupa el móvil y mantiene sus acciones visibles', async ({
  newContext,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    viewport: { width: 375, height: 700 },
  });
  const page = await context.newPage();
  const user = {
    id: 't45',
    name: 'Cuenta de ejemplo',
    email: 'ejemplo@example.test',
    role: 'editor',
    banned: false,
    twoFactorEnabled: false,
    mustChangePassword: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
  await page.route('**/api/admin/users?**', (route) =>
    route.fulfill({ json: { items: [user], page: 1, pageSize: 20, total: 1 } }),
  );
  await page.goto('/admin/usuarios');
  const row = page
    .getByRole('region', { name: 'Usuarios' })
    .locator('tr:visible, ul:visible > li')
    .filter({ hasText: user.email });
  await row.getByRole('button', { name: /acciones/i }).click();
  await page.getByRole('menuitem', { name: 'Bloquear' }).click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toBeVisible();
  await expect.poll(async () => (await dialog.boundingBox())?.width).toBe(375);
  const box = await dialog.boundingBox();
  expect(box).not.toBeNull();
  expect(Math.abs(box!.width - 375)).toBeLessThanOrEqual(1);
  expect(Math.abs(box!.height - 700)).toBeLessThanOrEqual(1);
  await expect(
    dialog.getByRole('button', { name: 'Cancelar' }),
  ).toBeInViewport();
  await expect(
    dialog.getByRole('button', { name: 'Bloquear' }),
  ).toBeInViewport();
  await expectNoAxeViolations(page);
  await dialog
    .locator('[data-slot="alert-dialog-description"]')
    .evaluate((element) => {
      element.textContent = 'Descripción extensa '.repeat(300);
    });
  const cancel = dialog.getByRole('button', { name: 'Cancelar' });
  await expect(cancel).toBeInViewport();
  const before = await cancel.boundingBox();
  await dialog.evaluate((element) => {
    element.scrollTop = element.scrollHeight / 2;
  });
  const after = await cancel.boundingBox();
  expect(Math.abs(after!.y - before!.y)).toBeLessThanOrEqual(1);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await context.close();
});
