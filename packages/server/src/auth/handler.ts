import { z } from 'zod';
import type { Context } from 'hono';
import type { AppEnv } from '../env';
import { record } from '../modules/audit/service';
import { createAuth, isBlockedAuthPath } from './better-auth';

/** Covers failures before endpoint hooks (captcha, malformed JSON, rate limit). */
export async function authHandler(c: Context<AppEnv>): Promise<Response> {
  const path = c.req.path
    .slice('/api/auth'.length)
    .replace(/\/{2,}/g, '/')
    .replace(/\/$/, '');
  if (isBlockedAuthPath(path))
    return c.json({ code: 'NOT_FOUND', message: 'Not found' }, 404);
  const attempt =
    path === '/sign-in/email' && c.req.method === 'POST'
      ? z.object({ email: z.string().max(320) }).safeParse(
          await c.req.raw
            .clone()
            .json()
            .catch(() => null),
        )
      : null;
  const response = await createAuth(c.var.deps).handler(c.req.raw);
  if (attempt && !response.ok) {
    await record(c.var.deps, {
      userId: null,
      userEmail: attempt.success ? attempt.data.email : null,
      action: 'login_failed',
      entityType: 'session',
      ipAddress: c.req.header('cf-connecting-ip') ?? null,
    });
  }
  if (path === '/sign-out' && response.ok && c.var.user) {
    await record(c.var.deps, {
      userId: c.var.user.id,
      userEmail: c.var.user.email,
      action: 'logout',
      entityType: 'session',
      ipAddress: c.req.header('cf-connecting-ip') ?? null,
    });
  }
  return response;
}
