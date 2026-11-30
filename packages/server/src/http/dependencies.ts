import { createDb } from '@fo/db';
import type { Context, ExecutionContext } from 'hono';
import { createMiddleware } from 'hono/factory';
import type { AppEnv, Deps } from '../env';
import { createAuth } from '../auth/better-auth';

export function createDeps(values: Omit<Deps, 'getAuth'>): Deps {
  let auth: ReturnType<typeof createAuth> | undefined;
  const deps: Deps = { ...values, getAuth: () => (auth ??= createAuth(deps)) };
  return deps;
}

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
    c.set(
      'deps',
      createDeps({
        requestId: c.var.requestId,
        db: createDb(c.env.DB),
        media: c.env.MEDIA,
        env: c.env,
        now: () => new Date(),
        ctx: executionContext(c),
      }),
    );
    await next();
  });
}
