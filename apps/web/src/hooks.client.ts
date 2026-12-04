import type { ClientInit } from '@sveltejs/kit';

export const init: ClientInit = async () => {
  const path = location.pathname;
  if (
    path === '/admin' ||
    path.startsWith('/admin/') ||
    path === '/dev/ui' ||
    path.startsWith('/dev/ui/')
  ) {
    await import('$lib/zod-jitless');
  }
};
