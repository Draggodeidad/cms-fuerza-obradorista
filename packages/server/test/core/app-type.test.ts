import { env } from 'cloudflare:workers';
import { Hono } from 'hono';
import { hc } from 'hono/client';
import { expect, expectTypeOf, it } from 'vitest';
import { createApp, type AppType } from '../../src/index';
import type { AppEnv } from '../../src/env';
import { validator } from '../../src/http/validator';
import { z } from 'zod';

it('exposes health through AppType and infers chained module routes and validator output', async () => {
  const app = createApp();
  const client = hc<AppType>('https://example.test', {
    fetch: (input: RequestInfo | URL, init?: RequestInit) =>
      app.request(input, init, env),
  });
  const health = await client.api.health.$get();
  const healthBody = await health.json();
  expectTypeOf(healthBody).toEqualTypeOf<{ status: 'ok' }>();
  expect(healthBody).toEqual({ status: 'ok' });

  // Same factory + chained .route() pattern used for every module in app.ts.
  // Endpoint declarations must be chained in each router's return expression.
  const moduleRoutes = new Hono<AppEnv>().get(
    '/:id',
    validator('param', z.object({ id: z.string() })),
    (c) => c.json({ id: c.req.valid('param').id, kind: 'user' as const }),
  );
  const extended = createApp().route('/api/admin/users', moduleRoutes);
  const typed = hc<typeof extended>('https://example.test', {
    fetch: (input: RequestInfo | URL, init?: RequestInit) =>
      extended.request(input, init, env),
  });
  const response = await typed.api.admin.users[':id'].$get({
    param: { id: 'example' },
  });
  const body = await response.json();
  expectTypeOf(body).toEqualTypeOf<{ id: string; kind: 'user' }>();
  expect(body).toEqual({ id: 'example', kind: 'user' });
});
