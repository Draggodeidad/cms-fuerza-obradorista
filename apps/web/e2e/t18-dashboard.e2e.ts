import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

for (const width of [375, 1280]) {
  test(`inicio con datos ${width} @axe`, async ({ newContext }) => {
    const context = await newContext({
      storageState: 'e2e/.auth/editor.json',
      viewport: { width, height: 900 },
    });
    const page = await context.newPage();
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Inicio' })).toBeVisible({
      timeout: 30_000,
    });
    await expect(
      page.getByRole('heading', { name: 'Notas recientes' }),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Nueva nota' }),
    ).toHaveAttribute('href', '/admin/notas/nueva');
    await expect(
      page.locator('main section').first().locator('li'),
    ).toHaveCount(5, { timeout: 30_000 });
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
    for (const target of await page.locator('main a, main button').all()) {
      const size = await target.evaluate((element) => ({
        width: (element as HTMLElement).offsetWidth,
        height: (element as HTMLElement).offsetHeight,
      }));
      expect(size.width).toBeGreaterThanOrEqual(44);
      expect(size.height).toBeGreaterThanOrEqual(44);
    }
    await expectNoAxeViolations(page);
    await context.close();
  });
}

test('un error se reintenta sin afectar la otra tarjeta', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  let failed = false;
  await page.route('**/api/admin/posts**', (route) => {
    if (new URL(route.request().url()).searchParams.has('status') && !failed) {
      failed = true;
      return route.fulfill({
        status: 500,
        headers: { 'x-request-id': 't18' },
        json: { error: { code: 'INTERNAL_ERROR', message: 'Error de prueba' } },
      });
    }
    return route.continue();
  });
  await page.goto('/admin');
  const cards = page.locator('main section');
  await expect(cards.nth(1).getByText(/t18/)).toBeVisible({ timeout: 30_000 });
  await expect(cards.first().locator('li')).toHaveCount(5, { timeout: 30_000 });
  await cards.nth(1).getByRole('button', { name: 'Reintentar' }).click();
  await expect(
    cards.nth(1).getByRole('button', { name: 'Reintentar' }),
  ).toHaveCount(0, { timeout: 30_000 });
  await context.close();
});

test('vacío y título ausente', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.route('**/api/admin/posts**', async (route) => {
    if (new URL(route.request().url()).searchParams.has('status'))
      return route.fulfill({
        json: { items: [], page: 1, pageSize: 5, total: 0 },
      });
    const response = await route.fetch();
    const body = await response.json();
    body.items[0].title = '';
    return route.fulfill({ response, json: body });
  });
  await page.goto('/admin');
  await expect(page.getByText('No tienes borradores pendientes.')).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.getByRole('link', { name: /Sin título/ })).toBeVisible();
  await page.unrouteAll({ behavior: 'ignoreErrors' });
  await context.close();
});

test('crear álbum evita doble envío y abre el resultado', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  let posts = 0;
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/admin/albums', async (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    posts++;
    expect(route.request().postDataJSON()).toEqual({});
    await pending;
    return route.fulfill({ json: { id: '123' } });
  });
  await page.goto('/admin');
  const button = page.getByRole('button', { name: 'Nuevo álbum' });
  await expect(button).toBeVisible({ timeout: 30_000 });
  await button.click();
  const busy = page.getByRole('button', { name: 'Creando álbum…' });
  await expect(busy).toBeDisabled();
  await expect(busy).toHaveAttribute('aria-busy', 'true');
  await expect.poll(() => posts).toBe(1);
  expect(posts).toBe(1);
  release();
  await expect(page).toHaveURL(/\/admin\/galeria\/123$/, { timeout: 30_000 });
  await context.close();
});

test('un error al crear álbum se muestra y permite volver a intentar', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.route('**/api/admin/albums', (route) =>
    route.fulfill({ status: 500 }),
  );
  await page.goto('/admin');
  const button = page.getByRole('button', { name: 'Nuevo álbum' });
  await expect(button).toBeVisible({ timeout: 30_000 });
  await button.click();
  await expect(
    page
      .locator('[data-sonner-toast]')
      .filter({ hasText: 'No se pudo crear el álbum' }),
  ).toBeVisible();
  await expect(button).toBeEnabled();
  await context.close();
});

test('una sesión vencida en la lectura vuelve al login con retorno seguro', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.route('**/api/admin/posts**', async (route) => {
    await context.clearCookies();
    await route.fulfill({ status: 401 });
  });
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login\?redirectTo=%2Fadmin/, {
    timeout: 30_000,
  });
  await context.close();
});

for (const structured of [true, false]) {
  test(`error de álbum con identificador: ${structured ? 'estructurado' : 'sin cuerpo'}`, async ({
    newContext,
  }) => {
    const context = await newContext({
      storageState: 'e2e/.auth/editor.json',
      viewport: { width: 375, height: 900 },
    });
    const page = await context.newPage();
    await page.route('**/api/admin/albums', (route) =>
      route.fulfill({
        status: 500,
        headers: { 'x-request-id': 'album-t18' },
        ...(structured
          ? {
              json: {
                error: { code: 'INTERNAL_ERROR', message: 'Error de álbum' },
              },
            }
          : {}),
      }),
    );
    await page.goto('/admin');
    const button = page.getByRole('button', { name: 'Nuevo álbum' });
    await expect(button).toBeVisible({ timeout: 30_000 });
    const draftHeading = page.getByRole('heading', {
      name: 'Borradores pendientes',
    });
    const before = await draftHeading.evaluate(
      (element) => element.getBoundingClientRect().top + window.scrollY,
    );
    await button.click();
    const notice = page
      .locator('[data-sonner-toast]')
      .filter({ hasText: 'album-t18' });
    await expect(notice).toBeVisible();
    if (structured) await expect(notice).toContainText('Error de álbum');
    await expect(notice.locator('svg.lucide-octagon-x')).toBeVisible();
    await expect(button).toBeFocused();
    expect(
      await draftHeading.evaluate(
        (element) => element.getBoundingClientRect().top + window.scrollY,
      ),
    ).toBe(before);
    await context.close();
  });
}

for (const longTitle of [false, true]) {
  test(`posición estable durante carga con ${longTitle ? 'título largo' : 'semilla'}`, async ({
    newContext,
  }) => {
    const context = await newContext({
      storageState: 'e2e/.auth/editor.json',
      viewport: { width: 375, height: 900 },
    });
    const page = await context.newPage();
    let release!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route('**/api/admin/posts**', async (route) => {
      if (new URL(route.request().url()).searchParams.has('status'))
        return route.continue();
      const response = await route.fetch();
      const body = await response.json();
      if (longTitle)
        body.items[0].title = 'Título extraordinariamente largo '.repeat(30);
      await pending;
      return route.fulfill({ response, json: body });
    });
    await page.goto('/admin');
    const recent = page
      .locator('section')
      .filter({ has: page.getByRole('heading', { name: 'Notas recientes' }) });
    await expect(recent.getByRole('status')).toBeVisible({ timeout: 30_000 });
    const heading = page.getByRole('heading', {
      name: 'Borradores pendientes',
    });
    const position = () =>
      heading.evaluate(
        (element) => element.getBoundingClientRect().top + window.scrollY,
      );
    const before = await position();
    release();
    await expect(recent.locator('li')).toHaveCount(5, { timeout: 30_000 });
    expect(await position()).toBe(before);
    if (longTitle)
      await expect(
        recent.getByRole('link', { name: /Título extraordinariamente largo/ }),
      ).toBeVisible();
    await page.unrouteAll({ behavior: 'ignoreErrors' });
    await context.close();
  });
}

for (const width of [320, 375]) {
  for (const enlarged of [false, true]) {
    test(`metadatos largos caben a ${width}, texto ${enlarged ? '200%' : 'normal'}`, async ({
      newContext,
    }) => {
      const context = await newContext({
        storageState: 'e2e/.auth/editor.json',
        viewport: { width, height: 900 },
      });
      const page = await context.newPage();
      await page.route('**/api/admin/posts**', async (route) => {
        const response = await route.fetch();
        const body = await response.json();
        if (body.items.length) {
          body.items[0].title =
            'Título muy largo para comprobar la presentación '.repeat(8);
          body.items[0].category.name =
            'Categoría de nombre muy largo para comprobar la visibilidad';
        }
        await route.fulfill({ response, json: body });
      });
      const recentResponse = page.waitForResponse(
        (response) =>
          response.url().includes('/api/admin/posts') &&
          !new URL(response.url()).searchParams.has('status'),
      );
      const draftsResponse = page.waitForResponse(
        (response) =>
          response.url().includes('/api/admin/posts') &&
          new URL(response.url()).searchParams.has('status'),
      );
      await page.goto('/admin');
      await Promise.all([recentResponse, draftsResponse]);
      if (enlarged)
        await page.addStyleTag({ content: 'html { font-size: 200% }' });
      const recent = page.locator('section').filter({
        has: page.getByRole('heading', { name: 'Notas recientes' }),
      });
      const row = recent.getByRole('link', {
        name: /Título muy largo para comprobar/,
      });
      await expect(row).toBeVisible({ timeout: 30_000 });
      const result = await row.evaluate((element) => {
        const title = element.children[0] as HTMLElement;
        const metadata = element.children[1] as HTMLElement;
        const category = metadata.children[1] as HTMLElement;
        const date = metadata.children[2] as HTMLElement;
        const bounds = element.getBoundingClientRect();
        const t = title.getBoundingClientRect();
        const m = metadata.getBoundingClientRect();
        const c = category.getBoundingClientRect();
        const d = date.getBoundingClientRect();
        return {
          noOverflow:
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
          titleBeforeMetadata: t.bottom <= m.top + 1,
          dateWithinRow:
            d.left >= bounds.left &&
            d.right <= bounds.right &&
            d.bottom <= bounds.bottom,
          categoryWithinRow:
            c.left >= bounds.left &&
            c.right <= bounds.right &&
            c.bottom <= bounds.bottom,
        };
      });
      expect(result).toEqual({
        noOverflow: true,
        titleBeforeMetadata: true,
        dateWithinRow: true,
        categoryWithinRow: true,
      });
      await page.unrouteAll({ behavior: 'ignoreErrors' });
      await context.close();
    });
  }
}

test('el aviso de álbum se cierra con teclado', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.route('**/api/admin/albums', (route) =>
    route.fulfill({ status: 500 }),
  );
  await page.goto('/admin');
  const button = page.getByRole('button', { name: 'Nuevo álbum' });
  await expect(button).toBeVisible({ timeout: 30_000 });
  await button.click();
  const notice = page
    .locator('[data-sonner-toast]')
    .filter({ hasText: 'No se pudo crear el álbum' });
  await expect(notice).toBeVisible();
  await expect(button).toBeFocused();
  const close = notice.getByRole('button', { name: 'Cerrar notificación' });
  for (
    let i = 0;
    i < 30 && !(await close.evaluate((el) => el === document.activeElement));
    i++
  )
    await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(notice).toBeHidden();
  await expect(button).toBeFocused();
  await context.close();
});
