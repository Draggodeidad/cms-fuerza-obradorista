import type { Page } from '@playwright/test';

type MockResponse = { status?: number; body: unknown };

/** Force either a named API error or an arbitrary response state. */
export async function mockApi(
  page: Page,
  path: string,
  response: string | MockResponse,
  status = 500,
): Promise<void> {
  const result =
    typeof response === 'string'
      ? {
          status,
          body: { error: { code: response, message: 'Error de prueba' } },
        }
      : { status: response.status ?? 200, body: response.body };
  await page.route(path, (route) =>
    route.fulfill({ status: result.status, json: result.body }),
  );
}
