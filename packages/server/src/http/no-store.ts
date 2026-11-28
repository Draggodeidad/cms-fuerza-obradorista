import { createMiddleware } from 'hono/factory';
import type { AppEnv } from '../env';

export function noStore() {
  return createMiddleware<AppEnv>(async (c, next) => {
    await next();
    c.header('Cache-Control', 'private, no-store');
  });
}
