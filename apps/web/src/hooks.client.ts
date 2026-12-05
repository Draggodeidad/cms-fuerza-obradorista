import type { ClientInit } from '@sveltejs/kit/hooks';

export const init: ClientInit = async () => {
  if (/^\/(?:admin|dev\/ui)(?:\/|$)/.test(location.pathname)) {
    await import('$lib/zod-jitless');
  }
};
