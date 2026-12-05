import { expect, test } from '@playwright/test';

for (const [path, count] of [
  ['/', 1],
  ['/notas', 0],
] as const) {
  test(`${path} incluye ${count} precarga de la fuente de titulares`, async ({
    request,
  }) => {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    const html = await response.text();
    const links = html.match(/<link\b[^>]*rel="preload"[^>]*>/g) ?? [];
    expect(links.filter((link) => /alfa-slab-one-400/.test(link))).toHaveLength(
      count,
    );
  });
}
