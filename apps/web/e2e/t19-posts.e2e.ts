import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

for (const role of ['editor', 'admin'] as const) {
  test(`${role}: lista, filtros y menú @axe`, async ({
    newContext,
    isMobile,
  }) => {
    const context = await newContext({
      storageState: `e2e/.auth/${role}.json`,
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    await page.goto('/admin/notas?q=Comunidades%20de%20M%C3%A9rida');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { name: 'Notas' })).toBeVisible({
      timeout: 30_000,
    });
    await expect(main.getByText(/Mostrando/)).toBeVisible({ timeout: 30_000 });
    const name = await main
      .getByRole('link', { name: /^Comunidades de Mérida/ })
      .textContent();
    expect(name).toBeTruthy();
    await main
      .getByRole('button', { name: `Acciones para ${name}`, exact: true })
      .click();
    const menu = page.getByRole('menu');
    await expect(menu.getByRole('menuitem', { name: 'Editar' })).toBeVisible();
    if (role === 'admin')
      await expect(
        menu.getByRole('menuitem', { name: 'Eliminar definitivamente' }),
      ).toBeVisible();
    else
      await expect(
        menu.getByRole('menuitem', { name: 'Eliminar definitivamente' }),
      ).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expectNoAxeViolations(page);
    if (isMobile) {
      const dimensions = await main
        .locator('button:not(:disabled), input, a')
        .evaluateAll((elements) =>
          elements
            .filter((el) => el.getClientRects().length > 0)
            .map((el) => {
              const r = el.getBoundingClientRect();
              return [r.width, r.height];
            }),
        );
      expect(
        dimensions.every(
          ([width, height]) => (width ?? 0) >= 44 && (height ?? 0) >= 44,
        ),
      ).toBe(true);
    }
    await main
      .getByLabel('Buscar notas')
      .fill('texto imposible para encontrar');
    await expect(
      main.getByText('No hay notas que coincidan. Prueba con otros filtros.'),
    ).toBeVisible({ timeout: 30_000 });
    await expect(page).toHaveURL(/q=/);
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
    if (isMobile)
      await expect(main.getByRole('button', { name: /Filtros/ })).toBeVisible();
  });
}

test('muestra error y request id', async ({ newContext }) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const page = await context.newPage();
  await page.route('**/api/admin/posts?*', (route) =>
    route.fulfill({
      status: 500,
      headers: { 'x-request-id': 't19-error' },
      json: { error: { code: 'INTERNAL_ERROR', message: 'Error de prueba' } },
    }),
  );
  await page.goto('/admin/notas');
  await expect(page.getByRole('main').getByRole('alert')).toContainText(
    't19-error',
    { timeout: 30_000 },
  );
});

test('archiva y restaura una nota real', async ({ newContext }, testInfo) => {
  const context = await newContext({
    storageState: 'e2e/.auth/editor.json',
    viewport: testInfo.project.name.includes('mobile')
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const title = `T19 prueba ${testInfo.project.name} ${crypto.randomUUID()}`;
  const created = await context.request.post('/api/admin/posts', {
    data: { title },
  });
  expect(created.status()).toBe(201);
  const { id } = (await created.json()) as { id: string };
  try {
    const page = await context.newPage();
    await page.goto(`/admin/notas?q=${encodeURIComponent(title)}`);
    const main = page.getByRole('main');
    const button = main.getByRole('button', {
      name: `Acciones para ${title}`,
      exact: true,
    });
    await expect(button).toBeVisible({ timeout: 30_000 });
    await button.click();
    await page
      .getByRole('menu')
      .getByRole('menuitem', { name: 'Archivar' })
      .click();
    const dialog = page.getByRole('alertdialog');
    await expectNoAxeViolations(page);
    await dialog.getByLabel(/Nombre exacto/).fill(title);
    await dialog.getByRole('button', { name: 'Archivar' }).click();
    await expect(page.getByText('Nota archivada.')).toBeVisible({
      timeout: 30_000,
    });
    await expect(
      main.getByText('Archivada', { exact: true }).filter({ visible: true }),
    ).toBeVisible({
      timeout: 30_000,
    });
    await button.click();
    await page
      .getByRole('menu')
      .getByRole('menuitem', { name: 'Restaurar a borrador' })
      .click();
    await expect(page.getByText('Nota restaurada como borrador.')).toBeVisible({
      timeout: 30_000,
    });
    await expect(
      main.getByText('Borrador', { exact: true }).filter({ visible: true }),
    ).toBeVisible({
      timeout: 30_000,
    });
  } finally {
    expect(
      (await admin.request.delete(`/api/admin/posts/${id}`)).status(),
    ).toBe(204);
  }
});

test('publicación incompleta entrega requisitos al editor', async ({
  newContext,
}) => {
  const context = await newContext({ storageState: 'e2e/.auth/editor.json' });
  const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const title = `T19 requisitos ${crypto.randomUUID()}`;
  const created = await context.request.post('/api/admin/posts', {
    data: { title },
  });
  const { id } = (await created.json()) as { id: string };
  try {
    const page = await context.newPage();
    await page.route(`**/api/admin/posts/${id}/publish`, (route) =>
      route.fulfill({
        status: 400,
        json: {
          error: {
            code: 'PUBLISH_REQUIREMENTS',
            message: 'Completa los requisitos.',
            details: { missing: [{ field: 'title' }] },
          },
        },
      }),
    );
    await page.goto(`/admin/notas?q=${encodeURIComponent(title)}`);
    const main = page.getByRole('main');
    const button = main.getByRole('button', {
      name: `Acciones para ${title}`,
      exact: true,
    });
    await expect(button).toBeVisible({ timeout: 30_000 });
    await button.click();
    await page
      .getByRole('menu')
      .getByRole('menuitem', { name: 'Publicar' })
      .click();
    await expect(page).toHaveURL(new RegExp(`/admin/notas/${id}$`), {
      timeout: 30_000,
    });
    const requirements = page.getByRole('status').filter({
      has: page.getByRole('heading', { name: 'Antes de publicar' }),
    });
    await expect(
      requirements.getByRole('link', { name: 'Agrega un título' }),
    ).toBeVisible();
    const value = await page.evaluate(
      (id) => sessionStorage.getItem(`fo:publish-missing:${id}`),
      id,
    );
    expect(value).toBeNull();
  } finally {
    expect(
      (await admin.request.delete(`/api/admin/posts/${id}`)).status(),
    ).toBe(204);
  }
});

test('publica y despublica una nota completa', async ({
  newContext,
}, testInfo) => {
  const editor = await newContext({
    storageState: 'e2e/.auth/editor.json',
    viewport: testInfo.project.name.includes('mobile')
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const list = (await (
    await editor.request.get('/api/admin/posts?status=published&pageSize=1')
  ).json()) as { items: { id: string }[] };
  const sample = (await (
    await editor.request.get(`/api/admin/posts/${list.items[0]!.id}`)
  ).json()) as {
    excerpt: string;
    categoryId: string;
    coverMediaId: string;
    contentJson: unknown;
  };
  const title = `T19 publicación ${crypto.randomUUID()}`;
  const created = await editor.request.post('/api/admin/posts', {
    data: {
      title,
      excerpt: sample.excerpt,
      categoryId: sample.categoryId,
      coverMediaId: sample.coverMediaId,
      contentJson: sample.contentJson,
    },
  });
  expect(created.status()).toBe(201);
  const { id } = (await created.json()) as { id: string };
  try {
    const page = await editor.newPage();
    await page.goto(`/admin/notas?q=${encodeURIComponent(title)}`);
    const main = page.getByRole('main');
    const button = main.getByRole('button', {
      name: `Acciones para ${title}`,
      exact: true,
    });
    await expect(button).toBeVisible({ timeout: 30_000 });
    await button.click();
    await page
      .getByRole('menu')
      .getByRole('menuitem', { name: 'Publicar' })
      .click();
    await expect(page.getByText('Nota publicada.')).toBeVisible({
      timeout: 30_000,
    });
    await expect(
      main.getByText('Publicada', { exact: true }).filter({ visible: true }),
    ).toBeVisible({ timeout: 30_000 });
    await button.click();
    await page
      .getByRole('menu')
      .getByRole('menuitem', { name: 'Retirar de publicación' })
      .click();
    await expectNoAxeViolations(page);
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: 'Retirar de publicación' })
      .click();
    await expect(page.getByText('Nota devuelta a borrador.')).toBeVisible({
      timeout: 30_000,
    });
    await expect(
      main.getByText('Borrador', { exact: true }).filter({ visible: true }),
    ).toBeVisible({ timeout: 30_000 });
  } finally {
    expect(
      (await admin.request.delete(`/api/admin/posts/${id}`)).status(),
    ).toBe(204);
  }
});

for (const code of ['INVALID_TRANSITION', 'NOT_FOUND'] as const) {
  test(`${code} avisa y recarga`, async ({ newContext }) => {
    const editor = await newContext({ storageState: 'e2e/.auth/editor.json' });
    const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
    const title = `T19 error ${crypto.randomUUID()}`;
    const created = await editor.request.post('/api/admin/posts', {
      data: { title },
    });
    const { id } = (await created.json()) as { id: string };
    try {
      const page = await editor.newPage();
      let reads = 0;
      await page.route('**/api/admin/posts?*', async (route) => {
        reads++;
        await route.continue();
      });
      await page.route(`**/api/admin/posts/${id}/publish`, (route) =>
        route.fulfill({
          status: code === 'NOT_FOUND' ? 404 : 409,
          headers: { 'x-request-id': 't19-action' },
          json: { error: { code, message: 'La nota cambió.' } },
        }),
      );
      await page.goto(`/admin/notas?q=${encodeURIComponent(title)}`);
      const button = page
        .getByRole('main')
        .getByRole('button', { name: `Acciones para ${title}`, exact: true });
      await expect(button).toBeVisible({ timeout: 30_000 });
      await button.click();
      await page
        .getByRole('menu')
        .getByRole('menuitem', { name: 'Publicar' })
        .click();
      await expect(page.getByText(/La nota cambió.*t19-action/)).toBeVisible({
        timeout: 30_000,
      });
      await expect.poll(() => reads).toBeGreaterThan(1);
    } finally {
      expect(
        (await admin.request.delete(`/api/admin/posts/${id}`)).status(),
      ).toBe(204);
    }
  });
}

test('admin elimina una nota creada para la prueba', async ({ newContext }) => {
  const admin = await newContext({ storageState: 'e2e/.auth/admin.json' });
  const title = `T19 borrar ${crypto.randomUUID()}`;
  const created = await admin.request.post('/api/admin/posts', {
    data: { title },
  });
  const { id } = (await created.json()) as { id: string };
  try {
    const page = await admin.newPage();
    await page.goto(`/admin/notas?q=${encodeURIComponent(title)}`);
    const main = page.getByRole('main');
    const button = main.getByRole('button', {
      name: `Acciones para ${title}`,
      exact: true,
    });
    await expect(button).toBeVisible({ timeout: 30_000 });
    await button.click();
    await page
      .getByRole('menu')
      .getByRole('menuitem', { name: 'Eliminar definitivamente' })
      .click();
    const dialog = page.getByRole('alertdialog');
    await expectNoAxeViolations(page);
    await dialog.getByLabel(/Nombre exacto/).fill(title);
    await dialog
      .getByRole('button', { name: 'Eliminar definitivamente' })
      .click();
    await expect(page.getByText('Nota eliminada.')).toBeVisible({
      timeout: 30_000,
    });
    await expect(
      main.getByText('No hay notas que coincidan. Prueba con otros filtros.'),
    ).toBeVisible({ timeout: 30_000 });
  } finally {
    const result = await admin.request.delete(`/api/admin/posts/${id}`);
    expect([204, 404]).toContain(result.status());
  }
});

test('categoría usa ID y un filtro inválido se limpia', async ({
  newContext,
}, testInfo) => {
  const mobile = testInfo.project.name.includes('mobile');
  const context = await newContext({
    storageState: 'e2e/.auth/editor.json',
    viewport: mobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  await page.goto('/admin/notas?status=invalido');
  const main = page.getByRole('main');
  await expect(page.getByText('Se quitó un filtro inválido.')).toBeVisible({
    timeout: 30_000,
  });
  await expect(page).not.toHaveURL(/status=/);
  await expect(main.getByText(/Mostrando/)).toBeVisible({ timeout: 30_000 });
  if (mobile) await main.getByRole('button', { name: 'Filtros (0)' }).click();
  const region = mobile ? page.getByRole('dialog', { name: 'Filtros' }) : main;
  await region.getByRole('combobox', { name: 'Categoría' }).click();
  await page
    .getByRole('listbox')
    .getByRole('option', { name: 'Noticia', exact: true })
    .click();
  await expect(page).toHaveURL(/category=cat_noticia/);
  if (mobile) await region.getByRole('button', { name: 'Listo' }).click();
  await expect(main.getByText(/Mostrando/)).toBeVisible({ timeout: 30_000 });
});

test('título largo y marcador conservan legibilidad', async ({
  newContext,
}, testInfo) => {
  const mobile = testInfo.project.name.includes('mobile');
  const context = await newContext({
    storageState: 'e2e/.auth/editor.json',
    viewport: mobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  await page.goto('/admin/notas?q=Comunidades%20de%20M%C3%A9rida');
  const main = page.getByRole('main');
  const link = main.getByRole('link', { name: /^Comunidades de Mérida/ });
  await expect(link).toBeVisible({ timeout: 30_000 });
  const fullTitle = await link.textContent();
  await expect(link).toHaveAttribute('title', fullTitle!);
  const lines = await link.locator('span').evaluate((el) => ({
    height: el.getBoundingClientRect().height,
    lineHeight: parseFloat(getComputedStyle(el).lineHeight),
    clamp: getComputedStyle(el).webkitLineClamp,
  }));
  expect(lines.clamp).toBe('2');
  expect(lines.height).toBeLessThanOrEqual(lines.lineHeight * 2 + 1);
  await page.goto(
    '/admin/notas?q=Conversatorio%20ciudadano%20en%20Morelia%2029',
  );
  const row = mobile
    ? main
        .locator('li')
        .filter({ hasText: 'Conversatorio ciudadano en Morelia 29' })
    : main.getByRole('row', { name: /Conversatorio ciudadano en Morelia 29/ });
  await expect(row).toBeVisible({ timeout: 30_000 });
  await expect(row.locator('svg.lucide-image')).toBeVisible();
});
