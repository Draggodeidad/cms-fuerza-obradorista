import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';
import { captureCspViolations } from './fixtures/csp';
import { mockTurnstile } from './fixtures/turnstile';

const publicRoutes = [
  '/',
  '/notas',
  '/notas/actividad-demo-1-actualizada',
  '/galeria',
  '/galeria/album-demo-1',
  '/aviso-de-privacidad',
  '/ruta-inexistente-t37',
];
const adminRoutes = [
  '/admin',
  '/admin/notas',
  '/admin/notas/nueva',
  '/admin/galeria',
  '/admin/medios',
  '/admin/redes',
  '/admin/sitio',
  '/admin/usuarios',
  '/admin/bitacora',
  '/admin/cuenta',
  '/admin/ruta-inexistente-t37',
  '/admin/error-prueba',
];
for (const path of publicRoutes) {
  test(`pública ${path} @axe @csp`, async ({ page }) => {
    const violations = await captureCspViolations(page);
    const response = await page.goto(path, { timeout: 30_000 });
    expect(response?.status()).toBe(path.includes('inexistente') ? 404 : 200);
    expectHeaders(response!.headers(), false);
    await expectNoAxeViolations(page);
    expect(violations).toEqual([]);
  });
}
for (const path of adminRoutes) {
  test(`panel ${path} @axe @csp`, async ({ newContext, isMobile }) => {
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    const violations = await captureCspViolations(page);
    const response = await page.goto(path, { timeout: 30_000 });
    expectHeaders(response!.headers(), true);
    await expect(page.getByRole('main')).toBeVisible({ timeout: 30_000 });
    await page.waitForLoadState('networkidle');
    await expectNoAxeViolations(page);
    expect(violations).toEqual([]);
  });
}
for (const [path, state] of [
  ['/admin/login', undefined],
  ['/admin/cuenta/contrasena', 'e2e/.auth/editor-temporal.json'],
] as const) {
  test(`acceso ${path} @axe @csp`, async ({ newContext, isMobile }) => {
    const context = await newContext({
      ...(state ? { storageState: state } : {}),
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    await mockTurnstile(page);
    const violations = await captureCspViolations(page);
    const response = await page.goto(path, { timeout: 30_000 });
    expectHeaders(response!.headers(), true);
    await expect(page.getByText('Verificación lista.')).toBeVisible({
      timeout: 30_000,
    });
    await expectNoAxeViolations(page);
    expect(violations).toEqual([]);
  });
}

test('rutas dinámicas del panel @axe @csp', async ({
  newContext,
  isMobile,
}) => {
  test.setTimeout(120_000);
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const post = await context.request.post('/api/admin/posts', {
    data: { title: `T37 ruta ${crypto.randomUUID()}` },
  });
  expect(post.status()).toBe(201);
  const postId = ((await post.json()) as { id: string }).id;
  const album = await context.request.post('/api/admin/albums', {
    data: { title: `T37 ruta ${crypto.randomUUID()}` },
  });
  expect(album.status()).toBe(201);
  const albumId = ((await album.json()) as { id: string }).id;
  try {
    const page = await context.newPage();
    const violations = await captureCspViolations(page);
    for (const path of [
      `/admin/notas/${postId}`,
      `/admin/notas/${postId}/vista-previa`,
      `/admin/galeria/${albumId}`,
    ]) {
      const response = await page.goto(path, { timeout: 30_000 });
      expectHeaders(response!.headers(), true);
      await expect(page.getByRole('main')).toBeVisible({ timeout: 30_000 });
      await page.waitForLoadState('networkidle');
      await expectNoAxeViolations(page);
    }
    expect(violations).toEqual([]);
  } finally {
    expect(
      (await context.request.delete(`/api/admin/posts/${postId}`)).status(),
    ).toBe(204);
    expect(
      (
        await context.request.delete(`/api/admin/albums/${albumId}`, {
          data: {},
        })
      ).status(),
    ).toBe(204);
  }
});

function expectHeaders(headers: Record<string, string>, panel: boolean): void {
  const policy = headers['content-security-policy'] ?? '';
  const scripts =
    policy.split(';').find((part) => part.trim().startsWith('script-src ')) ??
    '';
  expect(scripts).toContain("'self'");
  expect(scripts).not.toMatch(/unsafe-(inline|eval)/);
  expect(scripts.includes('challenges.cloudflare.com')).toBe(panel);
  expect(policy).toContain("frame-ancestors 'none'");
  expect(headers['x-robots-tag']).toContain('noindex');
  expect(headers['strict-transport-security']).toContain('includeSubDomains');
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(headers['permissions-policy']).toContain('camera=()');
  if (panel) expect(headers['cache-control']).toContain('no-store');
}

test('error público real simulado @axe @csp', async ({ page }) => {
  const violations = await captureCspViolations(page);
  const response = await page.goto('/?__t29_error');
  expect(response?.status()).toBe(500);
  expectHeaders(response!.headers(), false);
  await expectNoAxeViolations(page);
  expect(violations).toEqual([]);
});
