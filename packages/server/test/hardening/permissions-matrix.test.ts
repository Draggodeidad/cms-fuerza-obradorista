import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { authHandler } from '../../src/auth/handler';
import {
  asAnon,
  asEditor,
  asAdmin,
  asAdminWithout2FA,
  installTurnstileMock,
  TEST_CAPTCHA,
  TEST_PASSWORD,
  cookieFrom,
  totp,
  type AuthFixture,
} from '../helpers/auth';
import {
  routes,
  authRoutes,
  mountedRoutes,
  json,
  closedAuthRoutes,
  delegatedAuthRoutes,
  expectedAuthEndpoints,
  authTarget,
} from './routes';

let actors: Record<'anon' | 'editor' | 'admin' | 'without2FA', AuthFixture>;
let mock: ReturnType<typeof installTurnstileMock>;
beforeAll(async () => {
  mock = installTurnstileMock();
  actors = {
    anon: asAnon(),
    editor: await asEditor(),
    admin: await asAdmin(),
    without2FA: await asAdminWithout2FA(),
  };
}, 120_000);
afterAll(() => mock.mockRestore());

it('lists every mounted endpoint, including the Better Auth delegate', () => {
  // Hono represents middleware as ALL routes too. Freeze their multiplicity so
  // an added catch-all endpoint cannot disappear behind the inventory filter.
  const middleware = createApp().routes.filter(
    (route) =>
      route.method === 'ALL' &&
      ['/*', '/api/*', '/api/admin/*', '/api/auth/*'].includes(route.path),
  );
  expect(middleware.map((route) => route.path).sort()).toEqual(
    [
      ...Array<string>(5).fill('/*'),
      '/api/*',
      ...Array<string>(3).fill('/api/admin/*'),
      ...Array<string>(2).fill('/api/auth/*'),
    ].sort(),
  );
  const authEntries = middleware.filter(
    (route) => route.path === '/api/auth/*',
  );
  expect(
    authEntries.filter((route) => route.handler === authHandler),
  ).toHaveLength(1);
  expect(
    authEntries.filter((route) => route.handler !== authHandler),
  ).toHaveLength(1);
  expect(mountedRoutes()).toContain('ALL /api/auth/*');
  expect(mountedRoutes()).toEqual(
    routes.map(([method, path]) => `${method} ${path}`).sort(),
  );
});
const missing = '01900000-0000-7000-8000-000000000001';
describe('hardening permissions for every mounted route', () => {
  for (const [method, path, permission, allowed] of routes) {
    for (const role of ['anon', 'editor', 'admin', 'without2FA'] as const) {
      it(`${method} ${path} × ${role} (${permission})`, async () => {
        const target = path
          .replace(':key{.+}', 'missing.png')
          .replaceAll(':id', missing)
          .replace(':mediaId', missing)
          .replace('*', 'unknown');
        const init =
          method === 'GET'
            ? undefined
            : json(method === 'ALL' ? 'POST' : method);
        const response = await actors[role].request(target, init);
        const adminPath = path.startsWith('/api/admin/');
        const code = !adminPath
          ? null
          : role === 'anon'
            ? 'UNAUTHENTICATED'
            : role === 'without2FA'
              ? 'TWO_FACTOR_REQUIRED'
              : role === 'editor' && permission === 'A'
                ? 'FORBIDDEN'
                : null;
        expect(response.status).toBe(
          code === 'UNAUTHENTICATED' ? 401 : code ? 403 : allowed,
        );
        if (code)
          expect(await response.json()).toMatchObject({ error: { code } });
      });
    }
  }
});

it('finds every allowed method and path in the effective auth descriptors', () => {
  const effective = delegatedAuthRoutes.map(
    ({ method, path }) => `${method} ${path}`,
  );
  for (const endpoint of expectedAuthEndpoints)
    expect(effective).toContain(endpoint);
  expect(closedAuthRoutes.length).toBeGreaterThan(0);
});

describe('S-13 closes every non-contract Better Auth descriptor over HTTP', () => {
  for (const { name, method, path } of closedAuthRoutes) {
    for (const role of ['anon', 'editor', 'admin'] as const) {
      it(`${name}: ${method} ${path} × ${role} → 404`, async () => {
        const response = await actors[role].request(
          authTarget(path),
          method === 'GET' || method === 'HEAD' ? { method } : json(method),
        );
        expect(response.status).toBe(404);
      });
    }
  }
});

describe('hardening normative Better Auth permissions with valid session bodies', () => {
  for (const [method, path, permission] of authRoutes) {
    for (const role of ['anon', 'editor', 'admin'] as const) {
      it(`${method} ${path} × ${role} (${permission})`, async () => {
        // Independent accounts prevent password changes, enrollment and logout
        // from invalidating another case's session or the mounted-route matrix.
        const actor =
          role === 'anon'
            ? asAnon()
            : role === 'admin'
              ? path.endsWith('/enable')
                ? await asAdminWithout2FA()
                : await asAdmin()
              : await asEditor();
        let body: unknown = path.endsWith('/change-password')
          ? {
              currentPassword: TEST_PASSWORD,
              newPassword: 'TEST_ONLY_matrix_changed_123',
              revokeOtherSessions: true,
            }
          : path.endsWith('/enable') || path.endsWith('/disable')
            ? { password: TEST_PASSWORD }
            : {};
        const headers = {
          'content-type': 'application/json',
          'x-captcha-response': TEST_CAPTCHA,
        };
        if (path.endsWith('/sign-in/email')) {
          const credentials = role === 'anon' ? actors.editor : actor;
          body = { email: credentials.email, password: TEST_PASSWORD };
        }
        const verifier =
          path.endsWith('/verify-totp') || path.endsWith('/verify-backup-code');
        if (verifier || (role === 'editor' && path.endsWith('/disable'))) {
          if (role === 'editor') {
            const enrollment = await actor.request(
              '/api/auth/two-factor/enable',
              json('POST', { password: TEST_PASSWORD }),
            );
            expect(enrollment.status).toBe(200);
            const data = (await enrollment.json()) as {
              totpURI: string;
              backupCodes: string[];
            };
            actor.totpSecret = new URL(data.totpURI).searchParams.get(
              'secret',
            )!;
            actor.backupCodes = data.backupCodes;
            const confirmed = await actor.request(
              '/api/auth/two-factor/verify-totp',
              json('POST', { code: await totp(actor.totpSecret) }),
            );
            expect(confirmed.status).toBe(200);
            actor.cookie = cookieFrom(confirmed, actor.cookie);
          }
          if (verifier)
            body = {
              code:
                role === 'anon'
                  ? '123456'
                  : path.endsWith('/verify-totp')
                    ? await totp(actor.totpSecret!)
                    : actor.backupCodes![0],
            };
        }
        const response = await actor.request(
          path,
          method === 'GET' ? {} : { ...json(method, body), headers },
        );
        const status =
          path.endsWith('/get-session') || path.endsWith('/sign-out')
            ? 200
            : permission === 'session'
              ? role === 'anon'
                ? 401
                : role === 'admin' && path.endsWith('/disable')
                  ? 403
                  : 200
              : verifier && role === 'anon'
                ? 401
                : 200;
        expect(response.status).toBe(status);
        if (role === 'admin' && path.endsWith('/disable'))
          expect(await response.json()).toMatchObject({
            code: 'TWO_FACTOR_REQUIRED',
          });
        if (path.endsWith('/get-session')) {
          const data: unknown = await response.json();
          if (role === 'anon') expect(data).toBeNull();
          else expect(data).toMatchObject({ user: { role } });
        }
      }, 30_000);
    }
  }
});

describe('auth input validation is independent from session permissions', () => {
  for (const [method, path] of authRoutes.filter(
    ([method, path]) =>
      method === 'POST' &&
      !['/api/auth/sign-out', '/api/auth/revoke-other-sessions'].includes(path),
  )) {
    it(`${method} ${path} rejects an empty body`, async () => {
      const actor = asAnon();
      const response = await actor.request(path, {
        ...json(method),
        headers: {
          'content-type': 'application/json',
          'x-captcha-response': TEST_CAPTCHA,
        },
      });
      expect(response.status).toBe(400);
    });
  }
});

describe('rerender permissions with valid bodies', () => {
  for (const endpoint of ['posts', 'settings'] as const) {
    for (const role of ['anon', 'editor', 'admin', 'without2FA'] as const) {
      it(`${endpoint} rerender admits the contracted roles with valid JSON: ${role}`, async () => {
        const response = await actors[role].request(
          `/api/admin/${endpoint}/rerender`,
          json('POST', endpoint === 'posts' ? { ids: [missing] } : {}),
        );
        const status =
          role === 'anon'
            ? 401
            : role === 'without2FA' ||
                (endpoint === 'settings' && role === 'editor')
              ? 403
              : 200;
        expect(response.status).toBe(status);
        if (endpoint === 'posts' && status === 200)
          expect(await response.json()).toEqual({
            updated: [],
            skipped: [missing],
          });
      });
    }
  }
});
