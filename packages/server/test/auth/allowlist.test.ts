import { env } from 'cloudflare:workers';
import { createExecutionContext } from 'cloudflare:test';
import { createApp } from '../../src/app';
import { auditLog } from '@fo/db';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as authModule from '../../src/auth/better-auth';
import {
  allowedAuthEndpoints,
  getAllowedAuthPath,
} from '../../src/auth/allowed-endpoints';
import { testDeps } from '../helpers/db';
import {
  asAnon,
  asEditor,
  asAdmin,
  installTurnstileMock,
  type AuthFixture,
} from '../helpers/auth';

const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];
const inventory = Object.entries(authModule.createAuth(testDeps()).api).flatMap(
  ([name, endpoint]) => {
    const descriptor = endpoint as {
      path?: string;
      options?: { method?: string | string[] };
    };
    // Better Auth 1.7.28 declares these serverOnly, with no HTTP path.
    if (
      ['setPassword', 'generateTOTP', 'viewBackupCodes'].includes(name) &&
      descriptor.path === undefined &&
      descriptor.options?.method
    )
      return [];
    if (typeof descriptor.path !== 'string' || !descriptor.options?.method)
      throw new Error(`Missing auth endpoint descriptor: ${name}`);
    const endpointMethods = Array.isArray(descriptor.options.method)
      ? descriptor.options.method
      : descriptor.options.method === '*'
        ? methods
        : [descriptor.options.method];
    return endpointMethods.map((method) => ({
      name,
      method,
      path: descriptor.path!,
    }));
  },
);
const blocked = inventory.filter(
  ({ method, path }) =>
    !allowedAuthEndpoints.some(
      (allowed) => allowed.method === method && allowed.path === path,
    ),
);
const variants = allowedAuthEndpoints.flatMap(({ method, path }) =>
  [
    path.toUpperCase(),
    `${path}/`,
    `/${path}`,
    path.replace('/', '/./'),
    path.replace('/', '/unlisted/../'),
    path.replace('/', '/%2e/'),
    path.replace('/', '/%2E%2e/'),
    path.replace('/', '/%2f'),
    path.replace('/', '/%2F'),
    path.replace('/', '/%252F'),
    `/%${path.charCodeAt(1).toString(16)}${path.slice(2)}`,
    `${path}/unlisted`,
    ...(path.includes('/', 1)
      ? [
          path.replace(/\/(?!$)/g, '//'),
          `/${path.slice(1).replace(/\//g, '%2F')}`,
        ]
      : []),
  ].map((variant) => ({ method, path: variant })),
);
let actors: AuthFixture[];
let turnstile: ReturnType<typeof installTurnstileMock>;
beforeAll(async () => {
  turnstile = installTurnstileMock();
  actors = [asAnon(), await asEditor(), await asAdmin()];
}, 60_000);
afterAll(() => turnstile?.mockRestore());

/** Preserve the incoming request target: new Request/app.request normalize dots. */
function rawRequest(url: string, init: RequestInit): Request {
  const request = new Request(url, init);
  if (request.url !== url)
    Object.defineProperty(request, 'url', { value: url });
  return request;
}

async function expectClosed(method: string, path: string) {
  const before = await testDeps().db.select().from(auditLog);
  const factory = vi.spyOn(authModule, 'createAuth');
  const networkCalls = turnstile.mock.calls.length;
  try {
    for (const actor of actors) {
      const request = rawRequest(`${env.BETTER_AUTH_URL}/api/auth${path}`, {
        method,
        headers: {
          'content-type': 'application/json',
          origin: env.BETTER_AUTH_URL,
          cookie: actor.cookie,
          'cf-connecting-ip': actor.ip,
        },
        ...(['GET', 'HEAD'].includes(method) ? {} : { body: '{}' }),
      });
      const response = await createApp().fetch(
        request,
        env,
        createExecutionContext(),
      );
      expect(response.status).toBe(404);
      // HTTP HEAD intentionally has no body.
      if (method !== 'HEAD')
        expect(await response.json()).toEqual({
          code: 'NOT_FOUND',
          message: 'Not found',
        });
      expect(response.headers.get('set-cookie')).toBeNull();
      expect(response.headers.get('cache-control')).toBe('private, no-store');
      expect(response.headers.get('x-request-id')).toBeTruthy();
    }
    expect(factory).not.toHaveBeenCalled();
    expect(turnstile.mock.calls).toHaveLength(networkCalls);
    expect(await testDeps().db.select().from(auditLog)).toEqual(before);
  } finally {
    factory.mockRestore();
  }
}

describe('auth HTTP allowlist (T22, CA-7, CA-18)', () => {
  it('exports exactly the nine contracted method/path pairs registered by Better Auth', () => {
    expect(
      allowedAuthEndpoints.map(({ method, path }) => `${method} ${path}`),
    ).toEqual([
      'POST /sign-in/email',
      'POST /sign-out',
      'GET /get-session',
      'POST /two-factor/enable',
      'POST /two-factor/disable',
      'POST /two-factor/verify-totp',
      'POST /two-factor/verify-backup-code',
      'POST /change-password',
      'POST /revoke-other-sessions',
    ]);
    for (const allowed of allowedAuthEndpoints)
      expect(inventory).toContainEqual(expect.objectContaining(allowed));
    expect(blocked.length).toBeGreaterThan(0);
  });

  it.each(blocked)(
    'blocks descriptor $name: $method $path for every role',
    async ({ method, path }) => {
      await expectClosed(method, path);
    },
  );

  it.each(variants)(
    'rejects alternate spelling $method $path',
    async ({ method, path }) => {
      await expectClosed(method, path);
    },
  );

  it.each(
    allowedAuthEndpoints.flatMap(({ method, path }) =>
      methods
        .filter((candidate) => candidate !== method)
        .map((candidate) => ({ method: candidate, path })),
    ),
  )('rejects other methods: $method $path', async ({ method, path }) => {
    await expectClosed(method, path);
  });

  it.each(['', '/', '/unlisted', '/sign-in/email/extra', '/%invalid'])(
    'closes roots and unknown paths: /api/auth%s',
    async (path) => {
      await expectClosed('POST', path);
    },
  );

  it('keeps query parameters out of the path comparison', async () => {
    for (const actor of actors) {
      expect(
        (
          await actor.request(
            '/api/auth/get-session?disableRefresh=true&x=%2F..',
          )
        ).status,
      ).toBe(200);
    }
  });

  it('rejects raw dot segments and escapes before URL parsing or routing can canonicalize them', () => {
    for (const { method, path } of variants) {
      expect(
        getAllowedAuthPath(
          rawRequest(`http://localhost/api/auth${path}`, { method }),
        ),
      ).toBeNull();
    }
  });
});
