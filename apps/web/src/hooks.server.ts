import { getApp } from '@fo/server';
import type { Handle, HandleFetch } from '@sveltejs/kit/hooks';
import { env, waitUntil } from 'cloudflare:workers';

export const handle: Handle = async ({ event, resolve }) => {
  const { pathname } = event.url;
  if (pathname.startsWith('/api/') || pathname.startsWith('/media/')) {
    // Cloudflare's module API resolves waitUntil against the active request.
    // Allocate Hono's context here; never retain request state in the module.
    const ctx = {
      waitUntil,
      props: {},
      passThroughOnException() {
        throw new Error('La API no permite delegar errores a un origen');
      },
    };
    return getApp().fetch(event.request, env, ctx);
  }
  const response = await resolve(event);
  const headers = new Headers(response.headers);
  const panel =
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    (pathname === '/dev/ui' &&
      (await import('./lib/server/csp')).isDevelopment());
  headers.set('X-Robots-Tag', 'noindex');
  headers.set(
    'Strict-Transport-Security',
    'max-age=31536000; includeSubDomains',
  );
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (panel) headers.set('Cache-Control', 'private, no-store');
  const policy = headers.get('Content-Security-Policy');
  if (policy) {
    const { surfaceCsp } = await import('./lib/server/csp');
    headers.set(
      'Content-Security-Policy',
      surfaceCsp(policy, panel, env.MEDIA_BASE_URL),
    );
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};

export const handleFetch: HandleFetch = async ({ event, request, fetch }) => {
  const url = new URL(request.url);
  const clientIp = event.request.headers.get('cf-connecting-ip');
  if (
    url.origin === event.url.origin &&
    url.pathname.startsWith('/api/') &&
    clientIp !== null &&
    !request.headers.has('cf-connecting-ip')
  ) {
    // Cloudflare overwrites this header on incoming requests.
    request.headers.set('cf-connecting-ip', clientIp);
  }
  return fetch(request);
};
