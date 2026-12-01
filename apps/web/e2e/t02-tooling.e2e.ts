import { test, expect } from './fixtures/test';
import { mockApi } from './fixtures/mock-api';
import { captureCspViolations } from './fixtures/csp';
import { mockTurnstile } from './fixtures/turnstile';
import { expectNoAxeViolations } from './fixtures/axe';

test('la página provisional carga y pasa axe @axe', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.status()).toBe(200);
  await expectNoAxeViolations(page);
});

test('el editor puede consultar los datos y el doble fuerza errores por código', async ({
  newContext,
  baseURL,
}) => {
  const context = await newContext({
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

test('preview entrega imágenes mediante su propia URL', async ({
  newContext,
  baseURL,
}) => {
  test.skip(process.env.FO_PREVIEW !== '1', 'Solo corresponde a preview');
  const context = await newContext({
    baseURL,
    storageState: 'e2e/.auth/editor.json',
  });
  const response = await context.request.get('/api/admin/media?pageSize=1');
  expect(response.ok()).toBeTruthy();
  const data = (await response.json()) as { items: Array<{ url: string }> };
  expect(new URL(data.items[0]!.url).origin).toBe(new URL(baseURL!).origin);
  const image = await context.request.get(data.items[0]!.url);
  expect(image.status()).toBe(200);
});

test('el doble de Turnstile entrega y renueva el token de forma asíncrona', async ({
  page,
}) => {
  await mockTurnstile(page);
  await page.goto('/admin/login');
  await page.addScriptTag({
    url: 'https://challenges.cloudflare.com/turnstile/v0/api.js',
  });
  const result = await page.evaluate(async () => {
    const widget = (
      window as typeof window & {
        turnstile: {
          ready: (callback: () => void) => void;
          render: (
            target: string,
            options: { callback: (token: string) => void },
          ) => string;
          getResponse: (id: string) => string;
          reset: (id: string) => void;
          remove: (id: string) => void;
          execute: (id: string) => void;
          isExpired: (id: string) => boolean;
        };
      }
    ).turnstile;
    let id = '';
    const seen: string[] = [];
    await new Promise<void>((resolve) => widget.ready(resolve));
    id = widget.render('#widget', { callback: () => seen.push(id) });
    await new Promise((resolve) => setTimeout(resolve, 30));
    const first = widget.getResponse(id);
    widget.reset(id);
    await new Promise((resolve) => setTimeout(resolve, 30));
    const second = widget.getResponse(id);
    widget.execute(id);
    await new Promise((resolve) => setTimeout(resolve, 30));
    const expired = widget.isExpired(id);
    widget.remove(id);
    return {
      id,
      seen,
      first,
      second,
      expired,
      removed: widget.getResponse(id),
    };
  });
  expect(result.seen).toEqual([result.id, result.id, result.id]);
  expect(result.first).toBe('XXXX.DUMMY.TOKEN.XXXX');
  expect(result.second).toBe(result.first);
  expect(result.expired).toBe(false);
  expect(result.removed).toBe('');
});

test('la API exige portada al publicar y acepta el título largo', async ({
  newContext,
  baseURL,
}) => {
  const context = await newContext({
    baseURL,
    storageState: 'e2e/.auth/editor.json',
    extraHTTPHeaders: { origin: baseURL! },
  });
  const response = await context.request.get('/api/admin/posts?pageSize=50');
  const data = (await response.json()) as {
    items: Array<{ id: string; slug: string; title: string; status: string }>;
  };
  const noCover = data.items.find((item) => item.slug === 'actividad-demo-29');
  const long = data.items.find((item) => item.slug === 'actividad-demo-30');
  expect(long?.title.length).toBe(300);
  expect(long?.status).toBe('published');
  const attempt = await context.request.post(
    `/api/admin/posts/${noCover!.id}/publish`,
    { data: {} },
  );
  expect(attempt.status()).toBe(400);
  expect((await attempt.json()).error.code).toBe('PUBLISH_REQUIREMENTS');
});
