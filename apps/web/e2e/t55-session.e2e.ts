import { expect, test } from '@playwright/test';

test('el gate soporta una ráfaga de lecturas de sesión', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    storageState: 'e2e/.auth/editor-temporal.json',
    extraHTTPHeaders: { 'cf-connecting-ip': '198.18.55.55' },
  });
  try {
    const statuses: number[] = [];
    for (let batch = 0; batch < 15; batch++) {
      const responses = await Promise.all(
        Array.from({ length: 10 }, () =>
          context.request.get(`${baseURL}/api/auth/get-session`),
        ),
      );
      statuses.push(...responses.map((response) => response.status()));
    }
    expect(statuses.filter((status) => status !== 200)).toEqual([]);
  } finally {
    await context.close();
  }
});
