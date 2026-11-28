import { z } from 'zod';
import type { Context } from 'hono';
import { getSignedCookie } from 'hono/cookie';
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
  const auth = createAuth(c.var.deps);
  const twoFactorAttempt =
    c.req.method === 'POST' &&
    !c.var.user &&
    (path === '/two-factor/verify-totp' ||
      path === '/two-factor/verify-backup-code');
  // Resolve before the handler can consume/expire the challenge, including
  // failures returned before endpoint hooks (e.g. the IP rate limiter).
  let challengedUser: { id: string; email: string } | null = null;
  if (twoFactorAttempt) {
    const context = await auth.$context;
    const challenge = await getSignedCookie(
      c,
      context.secret,
      context.createAuthCookie('two_factor').name,
    );
    const verification = challenge
      ? await context.internalAdapter.findVerificationValue(challenge)
      : null;
    if (verification && verification.expiresAt.getTime() > Date.now()) {
      challengedUser = await context.internalAdapter.findUserById(
        verification.value,
      );
    }
  }
  const response = await auth.handler(c.req.raw);
  if (c.req.method === 'POST' && response.ok && c.var.user) {
    const changes: Record<string, { change: string; summary: string }> = {
      '/two-factor/enable': {
        change: 'two_factor_enrollment_started',
        summary: 'Inició la configuración de autenticación en dos pasos',
      },
      '/two-factor/verify-totp': {
        change: 'two_factor_enabled',
        summary: 'Activó la autenticación en dos pasos',
      },
      '/two-factor/disable': {
        change: 'two_factor_disabled',
        summary: 'Desactivó la autenticación en dos pasos',
      },
      '/change-password': {
        change: 'password_changed',
        summary: 'Cambió su contraseña',
      },
      '/revoke-other-sessions': {
        change: 'revoke_other_sessions',
        summary: 'Cerró sus otras sesiones',
      },
    };
    const entry = changes[path];
    // The middleware's user is the pre-mutation snapshot. A TOTP check on
    // an already configured account is not an enrollment confirmation.
    if (
      entry &&
      (path !== '/two-factor/verify-totp' || !c.var.user.twoFactorEnabled)
    ) {
      await record(c.var.deps, {
        userId: c.var.user.id,
        userEmail: c.var.user.email,
        action: 'update',
        entityType: path === '/revoke-other-sessions' ? 'session' : 'user',
        ...(path === '/revoke-other-sessions'
          ? {}
          : { entityId: c.var.user.id }),
        summary: entry.summary,
        metadata: { change: entry.change },
        ipAddress: c.req.header('cf-connecting-ip') ?? null,
      });
    }
  }
  if ((attempt || twoFactorAttempt) && !response.ok) {
    await record(c.var.deps, {
      userId: challengedUser?.id ?? null,
      userEmail: attempt?.success
        ? attempt.data.email
        : (challengedUser?.email ?? null),
      action: 'login_failed',
      entityType: 'session',
      ...(twoFactorAttempt ? { metadata: { step: 'two_factor' } } : {}),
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
