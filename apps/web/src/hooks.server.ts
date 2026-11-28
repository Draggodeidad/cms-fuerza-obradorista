import { createApp } from '@fo/server';
import type { Handle } from '@sveltejs/kit/hooks';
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
    return createApp().fetch(event.request, env, ctx);
  }
  return resolve(event);
};
