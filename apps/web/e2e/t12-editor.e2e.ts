import { test, expect } from '@playwright/test';

test('edita JSON y valida enlaces y publicaciones', async ({ page }) => {
  await page.goto('/dev/ui#t12');
  const section = page.locator('#t12');
  await expect(section.getByRole('textbox', { name: 'Contenido' })).toBeVisible(
    { timeout: 30_000 },
  );
  const content = section.getByRole('textbox', { name: 'Contenido' });
  await content.fill('Texto de prueba');
  await section.getByRole('button', { name: 'Mostrar JSON' }).click();
  await expect(section.getByTestId('t12-json')).toContainText(
    'Texto de prueba',
  );
  await content.scrollIntoViewIfNeeded();
  await content.focus();
  const linkButton = section.getByRole('button', {
    name: 'Enlace',
    exact: true,
  });
  await linkButton.evaluate((button) =>
    button.parentElement?.scrollTo({
      left: button.offsetLeft - button.parentElement.offsetLeft,
      behavior: 'instant',
    }),
  );
  await linkButton.click({ timeout: 5000 });
  let dialog = page.getByRole('dialog', { name: 'Insertar enlace' });
  await dialog
    .getByLabel('Dirección')
    .fill('javascript:alert(1)', { timeout: 5000 });
  await dialog.getByRole('button', { name: 'Insertar', exact: true }).click();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await page.keyboard.press('Escape');
  await content.scrollIntoViewIfNeeded();
  await content.focus();
  const embedButton = section.getByRole('button', {
    name: 'Insertar publicación',
  });
  await embedButton.evaluate((button) =>
    button.parentElement?.scrollTo({
      left: button.offsetLeft - button.parentElement.offsetLeft,
      behavior: 'instant',
    }),
  );
  await embedButton.click({ timeout: 5000 });
  dialog = page.getByRole('dialog', { name: 'Insertar publicación' });
  await dialog.getByLabel('Dirección').fill('https://example.org/');
  await dialog.getByRole('button', { name: 'Probar' }).click();
  await expect(
    dialog.getByText('Esta URL no es de una plataforma permitida'),
  ).toBeVisible();
});

test('limpia pegado y conserva únicamente JSON permitido', async ({ page }) => {
  await page.goto('/dev/ui#t12');
  const section = page.locator('#t12');
  const content = section.getByRole('textbox', { name: 'Contenido' });
  await expect(content).toBeVisible({ timeout: 30_000 });
  await content.focus();
  await content.evaluate((element) => {
    const data = new DataTransfer();
    data.setData(
      'text/html',
      '<p style="mso-x:1"><b>Word</b><script>mal()</script><img src="https://example.org/x"></p>',
    );
    data.setData('text/plain', 'Word');
    element.dispatchEvent(
      new ClipboardEvent('paste', {
        bubbles: true,
        cancelable: true,
        clipboardData: data,
      }),
    );
  });
  await section.getByRole('button', { name: 'Mostrar JSON' }).click();
  const result = section.getByTestId('t12-json');
  await expect(result).toContainText('Word');
  await expect(result).not.toContainText('script');
  await expect(result).not.toContainText('image');
});

test('imagen inexistente ofrece quitarla', async ({ page }) => {
  await page.route(
    '**/api/admin/media/019ab4d5-1234-7000-8000-000000000002',
    (route) =>
      route.fulfill({
        status: 404,
        json: { error: { code: 'NOT_FOUND', message: 'No existe' } },
      }),
  );
  await page.goto('/dev/ui#t12');
  const section = page.locator('#t12');
  await expect(section.getByLabel('Ejemplo')).toBeVisible({ timeout: 30_000 });
  await section.getByLabel('Ejemplo').selectOption('missing');
  await expect(section.getByText('La imagen ya no existe')).toBeVisible();
  await section.getByRole('button', { name: 'Quitar', exact: true }).click();
  await expect(section.getByText('La imagen ya no existe')).toHaveCount(0);
});

test('editor y diálogo cumplen accesibilidad y CSP @axe @csp', async ({
  page,
}) => {
  const { default: AxeBuilder } = await import('@axe-core/playwright');
  const { captureCspViolations } = await import('./fixtures/csp');
  const violations = await captureCspViolations(page);
  await page.goto('/dev/ui#t12');
  const section = page.locator('#t12');
  const content = section.getByRole('textbox', { name: 'Contenido' });
  await expect(content).toBeVisible({ timeout: 30_000 });
  await content.scrollIntoViewIfNeeded();
  expect(
    (await new AxeBuilder({ page }).include('#t12').analyze()).violations,
  ).toEqual([]);
  await content.focus();
  const button = section.getByRole('button', { name: 'Enlace', exact: true });
  await button.evaluate((element) =>
    element.parentElement?.scrollTo({
      left: element.offsetLeft - element.parentElement.offsetLeft,
      behavior: 'instant',
    }),
  );
  await button.click();
  const dialog = page.getByRole('dialog', { name: 'Insertar enlace' });
  await expect(dialog).toBeVisible();
  expect(
    (await new AxeBuilder({ page }).include('[role="dialog"]').analyze())
      .violations,
  ).toEqual([]);
  expect(violations).toEqual([]);
});

test('pega texto plano de WhatsApp y limpia HTML de una página', async ({
  page,
}) => {
  await page.goto('/dev/ui#t12');
  const section = page.locator('#t12');
  const content = section.getByRole('textbox', { name: 'Contenido' });
  await expect(content).toBeVisible({ timeout: 30_000 });
  await content.focus();
  await content.evaluate((element) => {
    const data = new DataTransfer();
    data.setData('text/plain', '*negrita*\nsegunda línea');
    element.dispatchEvent(
      new ClipboardEvent('paste', {
        bubbles: true,
        cancelable: true,
        clipboardData: data,
      }),
    );
  });
  await content.evaluate((element) => {
    const data = new DataTransfer();
    data.setData(
      'text/html',
      '<table><tr><td><span style="color:red">Página</span></td></tr></table><img src="https://example.org/a"><script>mal()</script>',
    );
    data.setData('text/plain', 'Página');
    element.dispatchEvent(
      new ClipboardEvent('paste', {
        bubbles: true,
        cancelable: true,
        clipboardData: data,
      }),
    );
  });
  await section.getByRole('button', { name: 'Mostrar JSON' }).click();
  const result = section.getByTestId('t12-json');
  await expect(result).toContainText('*negrita*');
  await expect(result).toContainText('segunda línea');
  await expect(result).toContainText('Página');
  await expect(result).not.toContainText('image');
  await expect(result).not.toContainText('table');
});

test('fachadas completas y vista de prueba pasan axe @axe', async ({
  page,
}) => {
  const { default: AxeBuilder } = await import('@axe-core/playwright');
  await page.goto('/dev/ui#t12');
  const section = page.locator('#t12');
  await expect(section.getByLabel('Ejemplo')).toBeVisible({ timeout: 30_000 });
  await section.getByLabel('Ejemplo').selectOption('complete');
  await expect(section.locator('.embed-facade')).toHaveCount(5);
  expect(
    (await new AxeBuilder({ page }).include('#t12').analyze()).violations,
  ).toEqual([]);
  await section.getByRole('textbox', { name: 'Contenido' }).focus();
  const button = section.getByRole('button', {
    name: 'Insertar publicación',
    exact: true,
  });
  await button.evaluate((element) =>
    element.parentElement?.scrollTo({
      left: element.offsetLeft,
      behavior: 'instant',
    }),
  );
  await button.click();
  const dialog = page.getByRole('dialog', { name: 'Insertar publicación' });
  await dialog.getByLabel('Dirección').fill('https://youtu.be/dQw4w9WgXcQ');
  await dialog.getByRole('button', { name: 'Probar' }).click();
  await expect(dialog.locator('.embed-facade')).toBeVisible();
  expect(
    (await new AxeBuilder({ page }).include('[role="dialog"]').analyze())
      .violations,
  ).toEqual([]);
});

test('reintenta una falla transitoria de imagen', async ({ page }) => {
  let requests = 0;
  await page.route(
    '**/api/admin/media/019ab4d5-1234-7000-8000-000000000001',
    (route) => {
      requests++;
      if (requests === 1)
        return route.fulfill({
          status: 503,
          json: { error: { code: 'UNAVAILABLE', message: 'Error' } },
        });
      return route.fulfill({
        json: {
          id: '019ab4d5-1234-7000-8000-000000000001',
          r2Key: 'demo',
          thumbR2Key: 'demo',
          url: '/src/lib/content/demo.png',
          thumbUrl: '/src/lib/content/demo.png',
          width: 1200,
          height: 800,
          altText: 'Imagen de ejemplo',
          originalName: null,
          mimeType: 'image/png',
          sizeBytes: 1024,
          credit: null,
          uploadedBy: null,
          createdAt: '1970-01-01T00:00:00.000Z',
          updatedAt: '1970-01-01T00:00:00.000Z',
        },
      });
    },
  );
  await page.goto('/dev/ui#t12');
  const section = page.locator('#t12');
  await expect(section.getByLabel('Ejemplo')).toBeVisible({ timeout: 30_000 });
  await section.getByLabel('Ejemplo').selectOption('image');
  await expect(section.getByText('No se pudo cargar la imagen')).toBeVisible();
  await section
    .getByRole('button', { name: 'Reintentar', exact: true })
    .click();
  await expect(
    section.getByRole('img', { name: 'Imagen de ejemplo' }),
  ).toBeVisible();
  expect(requests).toBe(2);
});

test('barra móvil acompaña viewport y conserva el foco', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'El teclado se verifica en móvil');
  await page.goto('/dev/ui#t12');
  const section = page.locator('#t12');
  const content = section.getByRole('textbox', { name: 'Contenido' });
  await expect(content).toBeVisible({ timeout: 30_000 });
  await content.focus();
  const toolbar = section.getByRole('toolbar');
  await expect(toolbar).toBeVisible();
  await page.evaluate(() => {
    const viewport = window.visualViewport!;
    Object.defineProperty(viewport, 'height', {
      configurable: true,
      value: window.innerHeight - 250,
    });
    viewport.dispatchEvent(new Event('resize'));
  });
  await expect
    .poll(() =>
      toolbar.evaluate((node) => parseFloat(getComputedStyle(node).bottom)),
    )
    .toBeGreaterThan(200);
  await expect(content).toBeFocused();
  await page.evaluate(() => {
    const viewport = window.visualViewport!;
    Object.defineProperty(viewport, 'height', {
      configurable: true,
      value: window.innerHeight,
    });
    viewport.dispatchEvent(new Event('resize'));
  });
  await expect
    .poll(() =>
      toolbar.evaluate((node) => parseFloat(getComputedStyle(node).bottom)),
    )
    .toBe(0);
  await section.getByRole('button', { name: 'Mostrar JSON' }).focus();
  await expect(toolbar).toBeHidden();
});

test('etiqueta fuera del marco y zona inferior editable en móvil', async ({
  page,
  isMobile,
}) => {
  await page.goto('/dev/ui#t12');
  const section = page.locator('#t12');
  const content = section.getByRole('textbox', { name: 'Contenido' });
  await expect(content).toBeVisible({ timeout: 30_000 });
  const label = section.locator('#t12-content-label');
  const frame = section.locator('.editor-frame');
  const labelBox = await label.boundingBox();
  const frameBox = await frame.boundingBox();
  expect(labelBox!.y + labelBox!.height).toBeLessThanOrEqual(frameBox!.y);
  if (!isMobile) return;
  await content.fill('Último párrafo');
  await content.focus();
  const box = await content.boundingBox();
  expect(box).not.toBeNull();
  await content.click({ position: { x: 30, y: box!.height - 10 } });
  await page.keyboard.type(' final');
  await expect(content).toContainText('Último párrafo final');
});
