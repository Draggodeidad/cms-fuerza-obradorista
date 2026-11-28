import { schema, user } from '@fo/db';
import { roleSchema } from '@fo/shared/enums';
import type { AuthUser } from '@fo/shared/auth';
import {
  LOGIN_RATE_LIMIT_ATTEMPTS,
  LOGIN_RATE_LIMIT_WINDOW_SECONDS,
  MIN_PASSWORD_LENGTH,
} from '@fo/shared/limits';
import { betterAuth, type BetterAuthPlugin } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import {
  APIError,
  createAuthMiddleware,
  getSessionFromCtx,
} from 'better-auth/api';
import { admin, captcha, twoFactor } from 'better-auth/plugins';
import { adminAc, userAc } from 'better-auth/plugins/admin/access';
import { eq } from 'drizzle-orm';
import type { Deps } from '../env';
import { record } from '../modules/audit/service';

export function toAuthUser(value: {
  id: string;
  email: string;
  name: string;
  role?: string | null | undefined;
  twoFactorEnabled?: boolean | null | undefined;
  mustChangePassword?: boolean | null | undefined;
}): AuthUser | null {
  const role = roleSchema.safeParse(value.role);
  return role.success
    ? {
        id: value.id,
        email: value.email,
        name: value.name,
        role: role.data,
        twoFactorEnabled: value.twoFactorEnabled === true,
        mustChangePassword: value.mustChangePassword === true,
      }
    : null;
}

export function isBlockedAuthPath(path: string): boolean {
  return /^(?:\/sign-up(?:\/|$)|\/admin(?:\/|$)|\/(?:request-password-reset|reset-password|forget-password|send-verification-email|verify-email)(?:\/|$))/.test(
    path,
  );
}

/** Request-scoped: never retain this instance, its D1 binding or deps globally. */
export function createAuth(deps: Deps) {
  // Runs after twoFactor's hook: a password-only challenge is not a login.
  const audit: BetterAuthPlugin = {
    id: 'fo-auth-audit',
    hooks: {
      after: [
        {
          matcher: ({ path }) =>
            path === '/sign-in/email' ||
            path === '/two-factor/verify-totp' ||
            path === '/two-factor/verify-backup-code',
          handler: createAuthMiddleware(async (ctx) => {
            if (ctx.path.startsWith('/two-factor/') && ctx.context.session)
              return;
            const authenticated = ctx.context.newSession;
            if (!authenticated || ctx.context.returned instanceof APIError)
              return;
            await record(deps, {
              userId: authenticated.user.id,
              userEmail: authenticated.user.email,
              action: 'login',
              entityType: 'session',
              entityId: authenticated.session.id,
              ipAddress: ctx.request?.headers.get('cf-connecting-ip') ?? null,
            });
          }),
        },
      ],
    },
  };

  return betterAuth({
    appName: 'Fuerza Obradorista',
    baseURL: deps.env.BETTER_AUTH_URL,
    basePath: '/api/auth',
    secret: deps.env.BETTER_AUTH_SECRET,
    trustedOrigins: [new URL(deps.env.BETTER_AUTH_URL).origin],
    database: drizzleAdapter(deps.db, {
      provider: 'sqlite',
      schema,
      transaction: false,
    }),
    // The application's structured logger is the only request logger. Library
    // diagnostics can include submitted values or untrusted siteverify payloads.
    logger: { disabled: true },
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: MIN_PASSWORD_LENGTH,
    },
    session: { expiresIn: 7 * 24 * 60 * 60, updateAge: 24 * 60 * 60 },
    user: {
      additionalFields: {
        mustChangePassword: {
          type: 'boolean',
          defaultValue: false,
          input: false,
        },
      },
    },
    advanced: {
      ipAddress: { ipAddressHeaders: ['cf-connecting-ip'] },
      defaultCookieAttributes: { httpOnly: true, sameSite: 'lax' },
      useSecureCookies: new URL(deps.env.BETTER_AUTH_URL).protocol === 'https:',
    },
    rateLimit: {
      enabled: true,
      storage: 'database',
      customRules: {
        '/sign-in/*': {
          window: LOGIN_RATE_LIMIT_WINDOW_SECONDS,
          max: LOGIN_RATE_LIMIT_ATTEMPTS,
        },
        '/two-factor/*': {
          window: LOGIN_RATE_LIMIT_WINDOW_SECONDS,
          max: LOGIN_RATE_LIMIT_ATTEMPTS,
        },
      },
    },
    plugins: [
      admin({
        defaultRole: 'editor',
        roles: { admin: adminAc, editor: userAc },
      }),
      twoFactor({ issuer: 'Fuerza Obradorista' }),
      captcha({
        provider: 'cloudflare-turnstile',
        secretKey: deps.env.TURNSTILE_SECRET_KEY,
        endpoints: ['/sign-in/email', '/change-password'],
      }),
      audit,
    ],
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        // Internal auth.api calls remain available to the users service/seed.
        if (ctx.request && isBlockedAuthPath(ctx.path)) {
          throw new APIError('NOT_FOUND', {
            code: 'NOT_FOUND',
            message: 'Not found',
          });
        }
        if (ctx.path === '/two-factor/disable') {
          const session = await getSessionFromCtx(ctx);
          if (session?.user.role === 'admin') {
            throw new APIError('FORBIDDEN', {
              code: 'TWO_FACTOR_REQUIRED',
              message:
                'Administrators must keep two-factor authentication enabled',
            });
          }
        }
      }),
      after: createAuthMiddleware(async (ctx) => {
        if (
          ctx.path === '/change-password' &&
          !(ctx.context.returned instanceof APIError) &&
          ctx.context.session
        ) {
          await deps.db
            .update(user)
            .set({ mustChangePassword: false })
            .where(eq(user.id, ctx.context.session.user.id));
        }
      }),
    },
  });
}
