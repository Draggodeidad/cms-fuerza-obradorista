import { createApp } from '../../src/app';
import { createAuth } from '../../src/auth/better-auth';
import { testDeps } from '../helpers/db';

// Explicit contract inventory. Allowed requests deliberately use missing IDs or
// invalid bodies: reaching 400/404 proves the permission gate admitted the role.
// Successful mutations and their effects are exercised in audit-coverage.
export type Permission = '—' | 'E+' | 'A' | 'session';
export const routes: readonly [string, string, Permission, number][] = [
  ['ALL', '/api/auth/*', '—', 404],
  ['GET', '/api/health', '—', 200],
  ['GET', '/media/:key{.+}', '—', 404],
  ['GET', '/api/admin/users', 'A', 200],
  ['POST', '/api/admin/users', 'A', 400],
  ['PUT', '/api/admin/users/:id/role', 'A', 400],
  ['POST', '/api/admin/users/:id/ban', 'A', 404],
  ['POST', '/api/admin/users/:id/unban', 'A', 404],
  ['POST', '/api/admin/users/:id/password', 'A', 400],
  ['GET', '/api/admin/media', 'E+', 200],
  ['POST', '/api/admin/media', 'E+', 400],
  ['GET', '/api/admin/media/:id', 'E+', 404],
  ['PATCH', '/api/admin/media/:id', 'E+', 400],
  ['GET', '/api/admin/media/:id/usage', 'E+', 404],
  ['DELETE', '/api/admin/media/:id', 'A', 404],
  ['GET', '/api/admin/categories', 'E+', 200],
  ['PATCH', '/api/admin/categories/:id', 'A', 400],
  ['GET', '/api/admin/posts', 'E+', 200],
  ['POST', '/api/admin/posts', 'E+', 201],
  ['POST', '/api/admin/posts/rerender', 'E+', 400],
  ['GET', '/api/admin/posts/:id', 'E+', 404],
  ['PATCH', '/api/admin/posts/:id', 'E+', 404],
  ['POST', '/api/admin/posts/:id/publish', 'E+', 404],
  ['POST', '/api/admin/posts/:id/unpublish', 'E+', 404],
  ['POST', '/api/admin/posts/:id/archive', 'E+', 404],
  ['POST', '/api/admin/posts/:id/restore', 'E+', 404],
  ['DELETE', '/api/admin/posts/:id', 'A', 404],
  ['GET', '/api/admin/albums', 'E+', 200],
  ['POST', '/api/admin/albums', 'E+', 201],
  ['GET', '/api/admin/albums/:id', 'E+', 404],
  ['PATCH', '/api/admin/albums/:id', 'E+', 404],
  ['DELETE', '/api/admin/albums/:id', 'A', 404],
  ['POST', '/api/admin/albums/:id/publish', 'E+', 404],
  ['POST', '/api/admin/albums/:id/unpublish', 'E+', 404],
  ['POST', '/api/admin/albums/:id/archive', 'E+', 404],
  ['POST', '/api/admin/albums/:id/restore', 'E+', 404],
  ['POST', '/api/admin/albums/:id/photos', 'E+', 400],
  ['PATCH', '/api/admin/albums/:id/photos/order', 'E+', 400],
  ['PATCH', '/api/admin/albums/:id/photos/:mediaId', 'E+', 400],
  ['DELETE', '/api/admin/albums/:id/photos/:mediaId', 'E+', 404],
  ['GET', '/api/admin/social-links', 'A', 200],
  ['POST', '/api/admin/social-links', 'A', 400],
  ['PUT', '/api/admin/social-links/order', 'A', 400],
  ['PATCH', '/api/admin/social-links/:id', 'A', 400],
  ['DELETE', '/api/admin/social-links/:id', 'A', 404],
  ['GET', '/api/admin/settings', 'A', 200],
  ['PUT', '/api/admin/settings', 'A', 400],
  ['POST', '/api/admin/settings/rerender', 'A', 200],
  ['GET', '/api/admin/audit-log', 'A', 200],
];
export function mountedRoutes() {
  const middleware = new Set(['*', '/*', '/api/*', '/api/admin/*']);
  return [
    ...new Set(
      createApp()
        .routes.filter(
          (route) => !(route.method === 'ALL' && middleware.has(route.path)),
        )
        .map((route) => `${route.method} ${route.path.replace(/\/$/, '')}`),
    ),
  ].sort();
}
// Independent S-13 expectation: never derive the allowed surface from production.
export const authRoutes: readonly [string, string, Permission][] = [
  ['POST', '/api/auth/sign-in/email', '—'],
  ['POST', '/api/auth/sign-out', 'session'],
  ['GET', '/api/auth/get-session', '—'],
  ['POST', '/api/auth/two-factor/enable', 'session'],
  ['POST', '/api/auth/two-factor/disable', 'session'],
  ['POST', '/api/auth/two-factor/verify-totp', '—'],
  ['POST', '/api/auth/two-factor/verify-backup-code', '—'],
  ['POST', '/api/auth/change-password', 'session'],
  ['POST', '/api/auth/revoke-other-sessions', 'session'],
];
export const expectedAuthEndpoints = authRoutes
  .map(([method, path]) => `${method} ${path}`)
  .sort();

// Read the effective descriptors, including plugin endpoints and multi-method
// descriptors. A library upgrade cannot add an unchecked HTTP method or path.
export function effectiveAuthRoutes() {
  const verbs = ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'];
  return Object.entries(createAuth(testDeps()).api).flatMap(
    ([name, endpoint]) => {
      const { path, options } = endpoint as {
        path?: string;
        options: {
          method?: string | string[];
          metadata?: { SERVER_ONLY?: boolean };
        };
      };
      // Internal server-only calls have no HTTP descriptor (e.g. setPassword).
      // Reject an unexpected pathless endpoint rather than silently losing it.
      if (!path && options.metadata?.SERVER_ONLY === true) return [];
      if (typeof path !== 'string' || !path.startsWith('/'))
        throw new Error(`Auth endpoint without a path: ${name}`);
      const methods = Array.isArray(options.method)
        ? options.method
        : options.method === '*'
          ? verbs
          : [options.method];
      return methods.map((method) => {
        if (!method || !verbs.includes(method))
          throw new Error(`Auth endpoint with unknown method: ${name}`);
        return { name, method, path: `/api/auth${path}` };
      });
    },
  );
}
export const delegatedAuthRoutes = effectiveAuthRoutes();
export const closedAuthRoutes = delegatedAuthRoutes.filter(
  ({ method, path }) => !expectedAuthEndpoints.includes(`${method} ${path}`),
);

// Bodies on closed endpoints are intentionally independent of auth internals.
// The HTTP allowlist must reject even invalid input before invoking validation.
export function authTarget(path: string) {
  return path
    .replace(/:[A-Za-z]+/g, 'TEST_ONLY_missing')
    .replaceAll('*', 'unknown');
}
export function json(method: string, body: unknown = {}): RequestInit {
  return {
    method,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  };
}
