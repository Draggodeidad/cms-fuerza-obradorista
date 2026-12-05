import { expect, test } from '@playwright/test';
import { captureCspViolations } from './fixtures/csp';

const examples = [
  ['youtube', 'dQw4w9WgXcQ', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'],
  [
    'facebook',
    '10153449196353553',
    'https://www.facebook.com/FacebookForDevelopers/posts/10153449196353553',
  ],
  [
    'facebook',
    '10153231379946729',
    'https://www.facebook.com/facebook/videos/10153231379946729/',
  ],
  ['instagram', 'Cw9ZC2oO7nX', 'https://www.instagram.com/p/Cw9ZC2oO7nX/'],
  [
    'tiktok',
    '6718335390845095173',
    'https://www.tiktok.com/@tiktok/video/6718335390845095173',
  ],
  ['x', '1354143047324299264', 'https://x.com/NASA/status/1354143047324299264'],
] as const;

test('@red proveedores reales bajo CSP', async ({ page, request }) => {
  test.skip(
    process.env.FO_NET !== '1',
    'Definir FO_NET=1 para probar red real',
  );
  try {
    await request.get('https://platform.twitter.com/widgets.js', {
      timeout: 10000,
    });
  } catch {
    test.skip(true, 'Red externa no disponible');
  }
  const violations = await captureCspViolations(page);
  await page.addInitScript(() =>
    document.addEventListener('securitypolicyviolation', (event) =>
      console.log('CSP BLOCKED', event.blockedURI, event.violatedDirective),
    ),
  );
  page.on('console', (message) => {
    if (message.text().includes('CSP BLOCKED')) console.log(message.text());
  });
  await page.goto('/dev/contenido');
  for (const [provider, id, url] of examples) {
    await page.evaluate(
      async ({ provider, id, url }) => {
        const node = document.createElement('div');
        const figure = document.createElement('figure');
        figure.className = 'embed-facade';
        const a = document.createElement('a');
        a.href = url;
        a.textContent = 'Original';
        const button = document.createElement('button');
        button.dataset.provider = provider;
        button.dataset.id = id;
        button.textContent = 'Ver';
        figure.appendChild(a);
        figure.appendChild(button);
        node.appendChild(figure);
        document.body.appendChild(node);
        const { embedFacade } =
          await import('/src/lib/content/embed-facade.ts');
        embedFacade(node);
      },
      { provider, id, url },
    );
    const figure = page.locator('body > div > .embed-facade').last();
    console.log('Probando', provider, url);
    await figure.locator('button').click();
    await page.waitForTimeout(1500);
    const iframe = figure.locator('iframe');
    await expect(iframe).toBeVisible({ timeout: 30000 });
    const frame = await (await iframe.elementHandle())?.contentFrame();
    await frame?.waitForLoadState('load', { timeout: 15000 });
    expect(frame?.url()).toMatch(/^https:\/\//);
    expect(frame?.url()).not.toContain('chrome-error://');
  }
  expect(violations).toEqual([]);
});
