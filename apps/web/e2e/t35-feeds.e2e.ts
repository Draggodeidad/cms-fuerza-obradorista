import { test, expect } from './fixtures/test';
import { escapeXml } from '../src/routes/(feeds)/xml';

test('sitemap y RSS son XML válido con cabeceras de seguridad', async ({
  page,
  request,
}) => {
  for (const [path, type, root] of [
    ['/sitemap.xml', 'application/xml; charset=utf-8', 'urlset'],
    ['/notas/rss.xml', 'application/rss+xml; charset=utf-8', 'rss'],
  ] as const) {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toBe(type);
    expect(response.headers()['x-robots-tag']).toContain('noindex');
    const body = await response.text();
    const parsed = await page.evaluate(
      ({ body, root }) => {
        const doc = new DOMParser().parseFromString(body, 'application/xml');
        return {
          root: doc.documentElement.localName,
          errors: doc.querySelectorAll('parsererror').length,
          channel: doc.querySelector('channel')?.textContent,
          expected: root,
        };
      },
      { body, root },
    );
    expect(parsed.errors).toBe(0);
    expect(parsed.root).toBe(root);
    if (root === 'rss') expect(parsed.channel).toContain('es-MX');
  }
  const sample = `& < > " ' ]]>`;
  const xml = `<root>${escapeXml(sample)}</root>`;
  expect(
    await page.evaluate(
      (value) =>
        new DOMParser().parseFromString(value, 'application/xml')
          .documentElement.textContent,
      xml,
    ),
  ).toBe(sample);
});

test('robots limita los cuatro bots de vista previa', async ({ request }) => {
  const response = await request.get('/robots.txt');
  expect(response.headers()['x-robots-tag']).toContain('noindex');
  const expected =
    ['facebookexternalhit', 'Facebot', 'Twitterbot', 'WhatsApp']
      .map(
        (agent) => `User-agent: ${agent}\nDisallow: /admin\nDisallow: /api\n`,
      )
      .join('\n') + '\nUser-agent: *\nDisallow: /\n';
  expect(await response.text()).toBe(expected);
});
