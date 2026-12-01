import { test, expect } from './fixtures/test';
import { mockApi } from './fixtures/mock-api';
import { captureCspViolations } from './fixtures/csp';
import { expectNoAxeViolations } from './fixtures/axe';

test('la página provisional carga y pasa axe @axe', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.status()).toBe(200);
  await expectNoAxeViolations(page);
});

test('el editor puede consultar los datos y el doble fuerza errores por código', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    storageState: 'e2e/.auth/editor.json',
  });
  try {
    const page = await context.newPage();
    const violations = await captureCspViolations(page);
    await page.goto('/');
    const posts = await context.request.get('/api/admin/posts?pageSize=50');
    expect(posts.ok()).toBeTruthy();
    expect((await posts.json()).total).toBeGreaterThanOrEqual(30);
    await mockApi(page, '**/api/admin/posts*', 'EDIT_CONFLICT', 409);
    const error = await page.evaluate(async () =>
      (await fetch('/api/admin/posts')).json(),
    );
    expect(error.error.code).toBe('EDIT_CONFLICT');
    await page.unroute('**/api/admin/posts*');
    await mockApi(page, '**/api/admin/posts*', {
      body: { items: [], total: 0 },
    });
    const empty = await page.evaluate(async () =>
      (await fetch('/api/admin/posts')).json(),
    );
    expect(empty.items).toEqual([]);
    expect(violations).toEqual([]);
  } finally {
    await context.close();
  }
});
