import type { Database } from '@fo/db';
import type { AuthUser } from '@fo/shared/auth';
import type { ExecutionContext } from 'hono';
import type { createAuth } from './auth/better-auth';

// Reuse generated binding types; widen environment-specific string literals so
// the same application can receive local, staging, production and test vars.
type StringBinding =
  | 'PUBLIC_SITE_URL'
  | 'BETTER_AUTH_URL'
  | 'MEDIA_BASE_URL'
  | 'TURNSTILE_SITE_KEY'
  | 'TURNSTILE_SECRET_KEY'
  | 'BETTER_AUTH_SECRET';
export type Env = Pick<Cloudflare.Env, 'DB' | 'MEDIA'> & {
  [Key in StringBinding]: Cloudflare.Env[Key] extends string ? string : never;
};

export interface Deps {
  getAuth: () => ReturnType<typeof createAuth>;
  requestId?: string;
  db: Database;
  media: R2Bucket;
  env: Env;
  now: () => Date;
  // Hono app.request(path, init, env) has no execution context. Worker fetch does.
  ctx: ExecutionContext | undefined;
}

export type AppEnv = {
  Bindings: Env;
  Variables: {
    requestId: string;
    user: AuthUser | null;
    deps: Deps;
  };
};
