import { createApp } from '../../src/app';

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
export const authRoutes: readonly [
  string,
  string,
  Permission,
  number,
  number?,
][] = [
  ['POST', '/api/auth/sign-in/email', '—', 400],
  ['POST', '/api/auth/two-factor/verify-totp', '—', 400],
  ['POST', '/api/auth/two-factor/verify-backup-code', '—', 400],
  ['POST', '/api/auth/two-factor/enable', 'session', 400],
  ['POST', '/api/auth/two-factor/disable', 'session', 400, 403],
  ['GET', '/api/auth/get-session', '—', 200],
  ['POST', '/api/auth/change-password', 'session', 400],
  ['POST', '/api/auth/revoke-other-sessions', 'session', 200],
  ['POST', '/api/auth/sign-up/email', '—', 404],
  ['POST', '/api/auth/admin/create-user', '—', 404],
  ['POST', '/api/auth/request-password-reset', '—', 404],
  // Last because it invalidates the fixture sessions.
  ['POST', '/api/auth/sign-out', 'session', 200],
];
export function json(method: string, body: unknown = {}): RequestInit {
  return {
    method,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  };
}
