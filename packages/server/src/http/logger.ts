import { createMiddleware } from 'hono/factory';
import type { AppEnv, Deps } from '../env';

export function logEvent(
  deps: Pick<Deps, 'requestId'>,
  event: string,
  fields: { entityId: string; error: { code: 'INTERNAL_ERROR' } },
) {
  // Explicit fields only: never serialize storage errors or request data.
  console.error(
    JSON.stringify({
      event,
      entityId: fields.entityId,
      requestId: deps.requestId,
      error: { code: fields.error.code },
    }),
  );
}

export function logger() {
  return createMiddleware<AppEnv>(async (c, next) => {
    const started = performance.now();
    await next();
    // Do not serialize requests, errors, URLs (queries), headers or bodies.
    // Error.stack can include multiline messages that look like stack frames
    // and contain credentials. Keep only a fixed public error code.
    console.log(
      JSON.stringify({
        requestId: c.var.requestId,
        method: c.req.method,
        path: c.req.path,
        status: c.res.status,
        durationMs: Math.max(0, performance.now() - started),
        userId: c.var.user?.id ?? null,
        ...(c.res.status >= 500 && c.error
          ? {
              error: { code: 'INTERNAL_ERROR' },
            }
          : {}),
      }),
    );
  });
}
