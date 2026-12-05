import type { AuthUser } from '@fo/shared/auth';

/** The order is intentional: a temporary password takes precedence over 2FA. */
export function nextStep(
  user: AuthUser | null,
): '/admin/login' | '/admin/cuenta/contrasena' | '/admin/cuenta' | 'ok' {
  if (!user) return '/admin/login';
  if (user.mustChangePassword) return '/admin/cuenta/contrasena';
  if (user.role === 'admin' && !user.twoFactorEnabled) return '/admin/cuenta';
  return 'ok';
}

/** Accept only an unambiguous internal admin destination. */
export function safeRedirectTo(value: string | null): string {
  if (
    !value ||
    !/^\/admin(?:\/|\?|$)/.test(value) ||
    value.includes('\\') ||
    [...value].some(
      (char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127,
    ) ||
    value.includes('//') ||
    /%2f|%5c|%2e/i.test(value)
  )
    return '/admin';
  try {
    const url = new URL(value, 'https://internal.invalid');
    if (
      url.origin !== 'https://internal.invalid' ||
      !(url.pathname === '/admin' || url.pathname.startsWith('/admin/')) ||
      url.pathname === '/admin/login' ||
      url.pathname.startsWith('/admin/login/')
    )
      return '/admin';
    return url.pathname + url.search + url.hash;
  } catch {
    return '/admin';
  }
}
