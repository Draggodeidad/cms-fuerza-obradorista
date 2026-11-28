import { uuidv7 } from '@fo/shared/ids';
import { createMiddleware } from 'hono/factory';
import type { AppEnv } from '../env';

export function requestId() {
  return createMiddleware<AppEnv>(async (c, next) => {
    const incoming = c.req.header('x-request-id');
    // Opaque, bounded ASCII identifiers; no whitespace or log/control characters.
    const id =
      incoming && /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(incoming)
        ? incoming
        : uuidv7();
    c.set('requestId', id);
    await next();
    c.header('x-request-id', id);
  });
}
