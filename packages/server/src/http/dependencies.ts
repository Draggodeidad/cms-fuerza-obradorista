import { createDb } from '@fo/db';
import type { Context, ExecutionContext } from 'hono';
import { createMiddleware } from 'hono/factory';
import type { AppEnv } from '../env';

function executionContext(c: Context<AppEnv>): ExecutionContext | undefined {
  // Hono throws when app.request() was called without its optional context.
  try {
    return c.executionCtx;
  } catch {
    return undefined;
  }
}

export function dependencies() {
  return createMiddleware<AppEnv>(async (c, next) => {
    c.set('user', null);
    c.set('deps', {
      requestId: c.var.requestId,
      db: createDb(c.env.DB),
      media: c.env.MEDIA,
      env: c.env,
      now: () => new Date(),
      ctx: executionContext(c),
    });
    await next();
  });
}
