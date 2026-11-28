import { createApp } from '@fo/server';
import type { Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
  const { pathname } = event.url;
  if (pathname.startsWith('/api/') || pathname.startsWith('/media/')) {
    if (!event.platform) {
      return new Response('Plataforma de Cloudflare no disponible', {
        status: 503,
      });
    }
    return createApp().fetch(
      event.request,
      event.platform.env,
      event.platform.ctx,
    );
  }
  return resolve(event);
};
