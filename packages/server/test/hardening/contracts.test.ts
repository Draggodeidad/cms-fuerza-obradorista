import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  asEditor,
  installTurnstileMock,
  type AuthFixture,
} from '../helpers/auth';
import { errorCodes } from '@fo/shared/errors';
import {
  routes,
  authRoutes,
  mountedRoutes,
  delegatedAuthRoutes,
  expectedAuthEndpoints,
  closedAuthRoutes,
  authTarget,
  json,
} from './routes';

// Vite supplies this test transform through the Workers pool. The server has
// no direct Vite dependency; keep the raw-glob type local to the test suite.
declare global {
  interface ImportMeta {
    glob<T>(pattern: string, options: { eager: true }): Record<string, T>;
    glob<T>(
      pattern: string,
      options: { eager: true; query: '?raw'; import: 'default' },
    ): Record<string, T>;
  }
}
const documents = Object.values(
  import.meta.glob<string>('../../../../docs/api/*.md', {
    eager: true,
    query: '?raw',
    import: 'default',
  }),
).join('\n');
const sources = import.meta.glob<string>('../../src/**/*.ts', {
  eager: true,
  query: '?raw',
  import: 'default',
});

// T22 may be integrated after this test-only commit. Compare its export when
// present while keeping the S-13 expectation independent of production code.
const authModules = import.meta.glob<{
  allowedAuthEndpoints?: readonly { method: string; path: string }[];
}>('../../src/auth/*.ts', { eager: true });

let actor: AuthFixture;
let mock: ReturnType<typeof installTurnstileMock>;
beforeAll(async () => {
  mock = installTurnstileMock();
  actor = await asEditor();
});
afterAll(() => mock.mockRestore());

describe('hardening HTTP contracts', () => {
  it('classifies every effective auth method/path as contracted or HTTP-closed', () => {
    expect(delegatedAuthRoutes.length).toBeGreaterThan(
      expectedAuthEndpoints.length,
    );
    for (const module of Object.values(authModules)) {
      if (module.allowedAuthEndpoints)
        expect(
          module.allowedAuthEndpoints
            .map(({ method, path }) => `${method} /api/auth${path}`)
            .sort(),
        ).toEqual(expectedAuthEndpoints);
    }
    for (const endpoint of expectedAuthEndpoints)
      expect(
        delegatedAuthRoutes.map(({ method, path }) => `${method} ${path}`),
      ).toContain(endpoint);
  });
  for (const { name, method, path } of closedAuthRoutes) {
    it(`closes undocumented auth ${name}: ${method} ${path}`, async () => {
      const response = await actor.request(
        authTarget(path),
        method === 'GET' || method === 'HEAD' ? { method } : json(method),
      );
      expect(response.status).toBe(404);
      if (method !== 'HEAD')
        expect(await response.json()).toMatchObject({ code: 'NOT_FOUND' });
    });
  }

  it('has an explicit inventory for all mounted routes', () => {
    expect(mountedRoutes()).toEqual(
      routes.map(([method, path]) => `${method} ${path}`).sort(),
    );
  });
  for (const [method, path] of routes) {
    it(`documents ${method} ${path}`, () => {
      expect(documents).toContain(path);
      if (path.startsWith('/api/admin/'))
        expect(documents).toContain(`${method} ${path}`);
    });
  }
  for (const [, path] of authRoutes) {
    it(`documents delegated auth ${path}`, () => {
      // auth.md defines /api/auth once, then uses relative endpoint paths.
      const documentedForms: Record<string, string> = {
        '/api/auth/two-factor/enable': 'auth.twoFactor.enable(',
        '/api/auth/revoke-other-sessions': 'auth.revokeOtherSessions(',
        '/api/auth/sign-up/email': '/api/auth/sign-up/*',
        '/api/auth/admin/create-user': '/api/auth/admin/*',
        '/api/auth/request-password-reset': '`request-password-reset`',
      };
      expect(
        documents.includes(
          documentedForms[path] ?? path.replace('/api/auth', ''),
        ),
      ).toBe(true);
    });
  }
  it('catalogues every application error literal used in server code', () => {
    const used: string[] = [];
    for (const [path, source] of Object.entries(sources)) {
      const patterns = [
        /(?:new AppError|createErrorEnvelope)\(\s*['"]([A-Z][A-Z_]+)['"]/g,
        /\bcode:\s*['"]([A-Z][A-Z_]+)['"]/g,
      ];
      for (const pattern of patterns) {
        for (const match of source.matchAll(pattern)) {
          const code = match[1]!;
          // ADR-0017: Better Auth APIError codes have their own catalogue.
          // Shared AppError/envelope calls are still checked inside auth.
          if (pattern === patterns[1] && path.includes('/auth/')) continue;
          used.push(code);
          expect(errorCodes, `${path}: ${code}`).toContain(code);
        }
      }
    }
    expect(new Set(used).size).toBeGreaterThanOrEqual(15);
  });
});
