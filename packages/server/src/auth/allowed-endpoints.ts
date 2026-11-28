/** Public HTTP contract only; internal auth.api calls keep their own permissions. */
export const allowedAuthEndpoints = [
  { method: 'POST', path: '/sign-in/email' },
  { method: 'POST', path: '/sign-out' },
  { method: 'GET', path: '/get-session' },
  { method: 'POST', path: '/two-factor/enable' },
  { method: 'POST', path: '/two-factor/disable' },
  { method: 'POST', path: '/two-factor/verify-totp' },
  { method: 'POST', path: '/two-factor/verify-backup-code' },
  { method: 'POST', path: '/change-password' },
  { method: 'POST', path: '/revoke-other-sessions' },
] as const;

export function getAllowedAuthPath(request: Request): string | null {
  // Read the original pathname: Hono decodes escapes and URL normalizes dot
  // segments. Neither may turn an alternate spelling into an allowed endpoint.
  const pathname = /^https?:\/\/[^/?#]+(\/[^?#]*)/.exec(request.url)?.[1];
  if (!pathname?.startsWith('/api/auth/')) return null;
  const path = pathname.slice('/api/auth'.length);
  return allowedAuthEndpoints.some(
    (endpoint) => endpoint.method === request.method && endpoint.path === path,
  )
    ? path
    : null;
}
