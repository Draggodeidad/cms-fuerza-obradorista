import { env } from 'cloudflare:workers';
import { createExecutionContext } from 'cloudflare:test';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import worker, { createApp, getApp } from '../../src/app';
import * as authModule from '../../src/auth/better-auth';
import type { Env } from '../../src/env';
import {
  asAdmin,
  asEditor,
  installTurnstileMock,
  type AuthFixture,
} from '../helpers/auth';

let admin: AuthFixture;
let editor: AuthFixture;
let turnstile: ReturnType<typeof installTurnstileMock>;

beforeAll(async () => {
  turnstile = installTurnstileMock();
  admin = await asAdmin();
  editor = await asEditor();
}, 60_000);
afterAll(() => turnstile.mockRestore());

it('reutiliza el router compilado y mantiene aisladas las peticiones', async () => {
  const app = getApp();
  expect(getApp()).toBe(app);
  expect(createApp()).not.toBe(createApp());
  const routes = [...app.routes];
  const initialMatch = app.router.match;
  const first = await app.fetch(
    new Request('http://localhost/api/health'),
    env,
    createExecutionContext(),
  );
  expect(first.status).toBe(200);
  const compiledMatch = app.router.match;
  expect(compiledMatch).not.toBe(initialMatch);
  await worker.fetch(
    new Request('http://localhost/api/health'),
    env,
    createExecutionContext(),
  );
  expect(getApp()).toBe(app);
  expect(app.router.match).toBe(compiledMatch);
  expect(app.routes).toEqual(routes);

  const spy = vi.spyOn(authModule, 'createAuth');
  try {
    const envA = { ...env, PUBLIC_SITE_URL: 'https://one.example.test' };
    const envB = { ...env, PUBLIC_SITE_URL: 'https://two.example.test' };
    async function send(
      path: string,
      id: string,
      bindings: Env,
      actor?: AuthFixture,
    ) {
      const headers = new Headers({
        'x-request-id': id,
        origin: env.BETTER_AUTH_URL,
      });
      if (actor) headers.set('cookie', actor.cookie);
      const response = await app.fetch(
        new Request(`http://localhost${path}`, { headers }),
        bindings,
        createExecutionContext(),
      );
      expect(response.headers.get('x-request-id')).toBe(id);
      return response;
    }
    const authenticated = await send(
      '/api/auth/get-session',
      'sequential-admin',
      envA,
      admin,
    );
    expect(
      ((await authenticated.json()) as { user: { id: string } }).user.id,
    ).toBe(admin.user!.id);
    const anonymous = await send(
      '/api/admin/categories',
      'sequential-anon',
      envB,
    );
    expect(anonymous.status).toBe(401);
    const results = await Promise.all([
      send('/api/admin/categories', 'parallel-anon', envA),
      send('/api/auth/get-session', 'parallel-editor', envB, editor),
      send('/api/auth/get-session', 'parallel-admin', envA, admin),
    ]);
    expect(results[0]!.status).toBe(401);
    expect(
      ((await results[1]!.json()) as { user: { id: string } }).user.id,
    ).toBe(editor.user!.id);
    expect(
      ((await results[2]!.json()) as { user: { id: string } }).user.id,
    ).toBe(admin.user!.id);
    const instances = spy.mock.calls.map(([deps]) => deps);
    expect(instances).toHaveLength(5);
    expect(new Set(instances).size).toBe(5);
    for (const [id, bindings] of [
      ['sequential-admin', envA],
      ['sequential-anon', envB],
      ['parallel-anon', envA],
      ['parallel-editor', envB],
      ['parallel-admin', envA],
    ] as const) {
      const deps = instances.find((value) => value.requestId === id);
      expect(deps?.env).toBe(bindings);
      expect(deps?.media).toBe(bindings.MEDIA);
      expect(deps?.db).toBeDefined();
    }
    expect(new Set(instances.map((value) => value.db)).size).toBe(5);
  } finally {
    spy.mockRestore();
  }
});

it('conserva los parámetros de cada match y aísla las rutas media concurrentes', async () => {
  const app = getApp();
  const first = app.router.match('GET', '/media/a/uno.webp');
  const routerName = app.router.name;
  console.info(`Router activo: ${routerName}`);
  expect(routerName).toBeTruthy();
  const params = first[0].map((entry) => entry[1]);
  const snapshot = params.map((value) => ({ ...value }));
  expect(params.some((value) => value.key === 'a/uno.webp')).toBe(true);
  app.router.match('GET', '/media/b/dos.webp');
  app.router.match('GET', '/api/admin/users/123');
  expect(params).toEqual(snapshot);
  expect(params.some((value) => value.key === 'a/uno.webp')).toBe(true);

  const results = await Promise.all(
    Array.from({ length: 50 }, async (_, index) => {
      const id = `media-concurrent-${index}`;
      const response = await app.fetch(
        new Request(`http://localhost/media/inexistente-${index}.webp`, {
          headers: { 'x-request-id': id },
        }),
        env,
        createExecutionContext(),
      );
      return { response, id };
    }),
  );
  for (const { response, id } of results) {
    expect(response.status).toBe(404);
    expect(response.headers.get('x-request-id')).toBe(id);
  }
});
