import { test, expect } from './fixtures/test';

test('Turnstile recupera caducidad, timeout y navegador incompatible', async ({
  page,
}) => {
  test.skip(
    process.env.FO_PREVIEW === '1',
    'El catálogo solo existe en desarrollo',
  );
  await page.route(
    'https://challenges.cloudflare.com/turnstile/v0/api.js*',
    (route) =>
      route.fulfill({
        contentType: 'application/javascript',
        body: `window.turnstile={render(el,opts){window.testOptions=opts;setTimeout(()=>opts.callback('token-1'),0);return 'widget'},reset(){window.testOptions.callback('token-2')},remove(){}}`,
      }),
  );
  await page.goto('/dev/ui#t03');
  const section = page.locator('#t03');
  await expect(section.getByText('Verificación lista.')).toBeVisible({
    timeout: 25000,
  });
  expect(
    await page.evaluate(() => {
      const options = (
        window as unknown as {
          testOptions: { language: string; theme: string };
        }
      ).testOptions;
      return [options.language, options.theme];
    }),
  ).toEqual(['es', 'light']);
  for (const callback of [
    'expired-callback',
    'timeout-callback',
    'unsupported-callback',
    'error-callback',
  ]) {
    await page.evaluate(
      (name) =>
        (window as unknown as { testOptions: Record<string, () => void> })
          .testOptions[name]!(),
      callback,
    );
    await expect(section.getByRole('alert')).toBeVisible();
    if (callback === 'expired-callback')
      await expect(section.getByRole('alert')).toContainText(
        'La verificación caducó.',
      );
    await section
      .getByRole('button', { name: 'Reintentar verificación' })
      .click();
    await expect(section.getByText('Verificación lista.')).toBeVisible({
      timeout: 25000,
    });
  }
});
