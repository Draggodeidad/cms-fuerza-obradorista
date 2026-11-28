import { createMiddleware } from 'hono/factory';
import type { AppEnv } from '../env';

export function logger() {
  return createMiddleware<AppEnv>(async (c, next) => {
    const started = performance.now();
    await next();
    // Do not serialize requests, errors, URLs (queries), headers or bodies.
    // Unknown failures retain stack locations, without the exception message,
    // which may contain credentials from an upstream library.
    const stack = c.error?.stack
      ?.split('\n')
      .slice(1)
      .filter((line) => /^\s+at /.test(line))
      .map((line) => line.replace(/\?[^\s)]*/g, ''));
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
              error: { code: 'INTERNAL_ERROR', stack },
            }
          : {}),
      }),
    );
  });
}
