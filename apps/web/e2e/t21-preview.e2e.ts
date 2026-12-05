import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

test('vista previa muestra lo guardado y estados de error @axe', async ({
  newContext,
}) => {
  const context = await newContext({
    storageState: 'e2e/.auth/admin.json',
    viewport: { width: 375, height: 900 },
  });
  const page = await context.newPage();
  const created = await context.request.post('/api/admin/posts', {
    data: {
      title: 'Nota de prueba T21',
      contentJson: {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Contenido guardado T21' }],
          },
        ],
      },
    },
  });
  expect(created.status()).toBe(201);
  const post = await created.json();
  try {
    await page.goto(`/admin/notas/${post.id}/vista-previa`, {
      timeout: 30_000,
    });
    await expect(
      page.getByRole('heading', { name: 'Nota de prueba T21' }),
    ).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText('Vista previa · Borrador')).toBeVisible();
    await expect(page.getByText('Contenido guardado T21')).toBeVisible();
    await expect(page.locator('main article header a')).toHaveAttribute(
      'href',
      /notas\?categoria=/,
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      /noindex/,
    );
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
    await expectNoAxeViolations(page);
    await page.route('**/api/admin/posts/*', (route) =>
      route.fulfill({
        status: 404,
        headers: { 'x-request-id': 't21-prueba' },
        json: { error: { code: 'NOT_FOUND', message: 'No existe' } },
      }),
    );
    await page.reload({ timeout: 30_000 });
    await expect(
      page.getByRole('heading', { name: 'No encontramos esta nota.' }),
    ).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/t21-prueba/)).toBeVisible();
    await expectNoAxeViolations(page);
  } finally {
    await context.request.delete(`/api/admin/posts/${post.id}`);
    await context.close();
  }
});

test('estados publicados, archivados y sin contenido', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const page = await context.newPage();
  const list = await (
    await context.request.get('/api/admin/posts?status=published&pageSize=1')
  ).json();
  const response = await context.request.post('/api/admin/posts', {
    data: {
      title: 'Estados T21',
      excerpt: 'Resumen',
      coverMediaId: list.items[0].cover.id,
    },
  });
  expect(response.status()).toBe(201);
  const post = await response.json();
  try {
    await page.goto(`/admin/notas/${post.id}/vista-previa`, {
      timeout: 30_000,
    });
    await expect(
      page.getByText('Esta nota aún no tiene contenido.'),
    ).toBeVisible({ timeout: 30_000 });
    expect(
      (
        await context.request.post(`/api/admin/posts/${post.id}/publish`, {
          data: {},
        })
      ).status(),
    ).toBe(200);
    await page.reload({ timeout: 30_000 });
    await expect(page.getByText('Vista previa · Publicada')).toBeVisible({
      timeout: 30_000,
    });
    await expectNoAxeViolations(page);
    expect(
      (
        await context.request.post(`/api/admin/posts/${post.id}/archive`, {
          data: {},
        })
      ).status(),
    ).toBe(200);
    await page.reload({ timeout: 30_000 });
    await expect(page.getByText('Vista previa · Archivada')).toBeVisible({
      timeout: 30_000,
    });
    await expectNoAxeViolations(page);
  } finally {
    await context.request.delete(`/api/admin/posts/${post.id}`);
    await context.close();
  }
});

test('muestra carga mientras espera la API', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.route('**/api/admin/posts/*', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    await route.abort();
  });
  await page.goto(
    '/admin/notas/01900000-0000-7000-8000-000000000001/vista-previa',
    { timeout: 30_000 },
  );
  await expect(
    page.getByRole('status').getByText('Cargando vista previa…'),
  ).toBeVisible({ timeout: 30_000 });
  await context.close();
});
