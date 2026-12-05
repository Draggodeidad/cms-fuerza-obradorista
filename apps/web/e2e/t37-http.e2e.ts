import { test, expect } from './fixtures/test';

test('estados HTTP públicos @estado-http', async ({ request }) => {
  for (const path of [
    '/',
    '/notas',
    '/notas/actividad-demo-1-actualizada',
    '/galeria',
    '/galeria/album-demo-1',
    '/aviso-de-privacidad',
  ])
    expect((await request.get(path)).status()).toBe(200);
  expect((await request.get('/?__t29_error')).status()).toBe(500);
  const redirect = await request.get('/notas/actividad-demo-1', {
    maxRedirects: 0,
  });
  expect(redirect.status()).toBe(301);
  expect(redirect.headers().location).toBe(
    '/notas/actividad-demo-1-actualizada',
  );
  for (const path of [
    '/notas/no-existe-t37',
    '/notas/actividad-demo-21',
    '/notas/actividad-demo-26',
    '/galeria/no-existe-t37',
    '/galeria/album-demo-11',
    '/galeria/album-demo-13',
    '/ruta-inexistente-t37',
  ])
    expect((await request.get(path)).status()).toBe(404);
});

test('lectura y navegación de nota sin JavaScript', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({
    javaScriptEnabled: false,
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  const response = await page.goto('/notas/actividad-demo-1-actualizada');
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole('main').getByRole('heading', { level: 1 }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('region', { name: 'Compartir esta nota' })
      .getByRole('link', { name: 'WhatsApp' }),
  ).toHaveAttribute('href', /actividad-demo-1-actualizada/);
  const link = page.getByRole('main').locator('article header a');
  await link.click();
  await expect(page).toHaveURL(/\/notas\?categoria=/);
});

test('navegación pública esencial sin JavaScript', async ({
  newContext,
  isMobile,
}) => {
  const context = await newContext({
    javaScriptEnabled: false,
    viewport: isMobile
      ? { width: 375, height: 812 }
      : { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  for (const path of [
    '/',
    '/notas',
    '/notas/actividad-demo-1-actualizada',
    '/galeria',
    '/aviso-de-privacidad',
  ]) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('main')).toBeVisible();
    if (isMobile)
      await page.getByRole('button', { name: 'Menú', exact: true }).click();
    await expect(
      page
        .getByRole('link', { name: 'Notas', exact: true })
        .filter({ visible: true }),
    ).toBeVisible();
    if (isMobile) await page.keyboard.press('Escape');
  }
  await page.goto('/notas');
  await page
    .getByRole('main')
    .getByRole('link', { name: 'Encuentro vecinal en Mérida 1' })
    .click();
  await expect(page).toHaveURL(/\/notas\/actividad-demo-1-actualizada$/);
  await page.goto('/galeria');
  await page
    .getByRole('main')
    .getByRole('link', { name: /Encuentro en Mérida 1/ })
    .click();
  await expect(page).toHaveURL(/\/galeria\/album-demo-1$/);
});
