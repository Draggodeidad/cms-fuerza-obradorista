import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  asAnon,
  asEditor,
  asAdmin,
  asAdminWithout2FA,
  installTurnstileMock,
  TEST_CAPTCHA,
  type AuthFixture,
} from '../helpers/auth';
import { routes, authRoutes, mountedRoutes, json } from './routes';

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

describe('hardening normative Better Auth endpoints behind the delegate', () => {
  for (const [method, path, permission, allowed, adminStatus] of authRoutes) {
    it(`${method} ${path} × anon/editor/admin (${permission})`, async () => {
      for (const role of ['anon', 'editor', 'admin'] as const) {
        const init = method === 'GET' ? {} : json(method);
        const headers = new Headers(init.headers);
        headers.set('x-captcha-response', TEST_CAPTCHA);
        const response = await actors[role].request(path, { ...init, headers });
        // Better Auth validates JSON before session middleware on some routes.
        const anonymousStatus = path.endsWith('/revoke-other-sessions')
          ? 401
          : allowed;
        expect(response.status, role).toBe(
          role === 'anon'
            ? anonymousStatus
            : role === 'admin'
              ? (adminStatus ?? allowed)
              : allowed,
        );
        if (path.endsWith('/get-session')) {
          const data: unknown = await response.json();
          if (role === 'anon') expect(data).toBeNull();
          else expect(data).toMatchObject({ user: { role } });
        }
      }
    });
  }
});
