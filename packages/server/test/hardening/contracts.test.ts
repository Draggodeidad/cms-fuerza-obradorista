import { describe, expect, it } from 'vitest';
import { errorCodes } from '@fo/shared/errors';
import { routes, authRoutes, mountedRoutes } from './routes';

// Vite supplies this test transform through the Workers pool. The server has
// no direct Vite dependency; keep the raw-glob type local to the test suite.
declare global {
  interface ImportMeta {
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

describe('hardening HTTP contracts', () => {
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
