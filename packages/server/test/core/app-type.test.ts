import type { RerenderPostsResult } from '@fo/shared/schemas/posts';
import type { SiteSettingsDetail } from '@fo/shared/schemas/settings';
import type { MediaPatchResult } from '@fo/shared/schemas/media';
import { insertMedia } from '../helpers/db';
import { env } from 'cloudflare:workers';
import { Hono } from 'hono';
import { hc } from 'hono/client';
import type { JSONParsed } from 'hono/utils/types';
import { afterAll, beforeAll, expect, expectTypeOf, it } from 'vitest';
import {
  asEditor,
  asAdmin,
  installTurnstileMock,
  type AuthFixture,
} from '../helpers/auth';
import { createApp, type AppType } from '../../src/index';
import type { AppEnv } from '../../src/env';
import { validator } from '../../src/http/validator';
import { z } from 'zod';

let editor: AuthFixture;
let admin: AuthFixture;
let turnstile: ReturnType<typeof installTurnstileMock>;
beforeAll(async () => {
  turnstile = installTurnstileMock();
  editor = await asEditor();
  admin = await asAdmin();
});
afterAll(() => turnstile?.mockRestore());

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
      extended.request(
        input,
        { ...init, headers: { ...init?.headers, cookie: editor.cookie } },
        env,
      ),
  });
  const response = await typed.api.admin.users[':id'].$get({
    param: { id: 'example' },
  });
  const body = await response.json();
  expectTypeOf(body).toEqualTypeOf<{ id: string; kind: 'user' }>();
  expect(body).toEqual({ id: 'example', kind: 'user' });
});

it('infers rerender JSON bodies/responses and the always-present media staleContent through hc<AppType>', async () => {
  const app = createApp();
  const client = hc<AppType>('https://example.test', {
    fetch: (input: RequestInfo | URL, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      headers.set('cookie', admin.cookie);
      headers.set('origin', env.BETTER_AUTH_URL);
      return app.request(input, { ...init, headers }, env);
    },
  });
  const missing = '01900000-0000-7000-8000-000000000001';
  const posts = await client.api.admin.posts.rerender.$post({
    json: { ids: [missing] },
    query: {},
  });
  const postsBody = await posts.json();
  expectTypeOf(postsBody).toEqualTypeOf<RerenderPostsResult>();
  expect(posts.status).toBe(200);
  expect(postsBody).toEqual({ updated: [], skipped: [missing] });
  const settings = await client.api.admin.settings.rerender.$post({
    json: {},
    query: {},
  });
  const settingsBody = await settings.json();
  expectTypeOf(settingsBody).toEqualTypeOf<JSONParsed<SiteSettingsDetail>>();
  expect(settings.status).toBe(200);
  expect(settingsBody.id).toBe(1);
  const image = await insertMedia();
  const patched = await client.api.admin.media[':id'].$patch({
    param: { id: image.id },
    query: {},
    json: { altText: 'Nuevo' },
  });
  const patchedBody = await patched.json();
  expectTypeOf(patchedBody).toEqualTypeOf<MediaPatchResult>();
  expect(patchedBody.staleContent).toEqual([]);
});
