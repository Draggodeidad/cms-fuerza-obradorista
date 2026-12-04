import { test } from '@playwright/test';
import { captureShot } from '../fixtures/shots';

// screenshot: crear
// screenshot: bloquear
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
for (const width of [375, 1280] as const)
  for (const name of ['crear', 'bloquear'] as const) {
    test(`${name}-${width}`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({
        baseURL,
        viewport: { width, height: 900 },
        storageState: 'e2e/.auth/admin.json',
      });
      const page = await context.newPage();
      await page.route('**/api/admin/users?**', (route) =>
        route.fulfill({
          json: { items: [user], page: 1, pageSize: 20, total: 1 },
        }),
      );
      await page.goto('/admin/usuarios');
      const row = page
        .getByRole('region', { name: 'Usuarios' })
        .locator('tr:visible, ul:visible > li')
        .filter({ hasText: user.email });
      await row.waitFor();
      if (name === 'crear')
        await page.getByRole('button', { name: 'Nueva cuenta' }).click();
      else {
        await row.getByRole('button', { name: /acciones/i }).click();
        await page.getByRole('menuitem', { name: 'Bloquear' }).click();
      }
      await page
        .getByRole(name === 'crear' ? 'dialog' : 'alertdialog')
        .waitFor();
      await captureShot(page, 'T45', name, width, { fullPage: true });
      await context.close();
    });
  }
