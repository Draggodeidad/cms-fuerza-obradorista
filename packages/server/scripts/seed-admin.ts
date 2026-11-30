import { fork } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import {
  createdMessage,
  credentials,
  failureMessage,
  messages,
  parseTarget,
  type Credentials,
  type RemoteTarget,
  type SeedStatus,
  type SeedTarget,
} from './seed-admin-input';

export function childEnvironment(
  env: Record<string, string | undefined>,
): Record<string, string | undefined> {
  const clean: Record<string, string | undefined> = {};
  // Wrangler's login lives under HOME/XDG_CONFIG_HOME. Never inherit arbitrary
  // application variables, Node preload/debug options, or local secret files.
  for (const key of [
    'HOME',
    'USERPROFILE',
    'XDG_CONFIG_HOME',
    'PATH',
    'SystemRoot',
    'CLOUDFLARE_API_TOKEN',
    'CLOUDFLARE_API_KEY',
    'CLOUDFLARE_EMAIL',
    'CLOUDFLARE_ACCOUNT_ID',
  ]) {
    if (env[key] !== undefined) clean[key] = env[key];
  }
  return {
    ...clean,
    WRANGLER_WRITE_LOGS: 'false',
    WRANGLER_SEND_METRICS: 'false',
    WRANGLER_SEND_ERROR_REPORTS: 'false',
    CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false',
    CLOUDFLARE_SEND_METRICS: 'false',
    CI: 'true',
  };
}

export function runRemoteChild(
  target: RemoteTarget,
  input: Credentials,
  options: { entry?: URL; env?: Record<string, string | undefined> } = {},
): Promise<SeedStatus> {
  return new Promise((done) => {
    const child = fork(
      options.entry ?? new URL('./seed-admin-remote.ts', import.meta.url),
      [],
      {
        execArgv: ['--import', 'tsx'],
        // Generated web types augment ProcessEnv with application secrets.
        // This isolated process deliberately receives only the allowlist.
        env: childEnvironment(options.env ?? process.env) as NodeJS.ProcessEnv,
        stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
      },
    );
    child.stdout?.resume();
    child.stderr?.resume();
    let status: SeedStatus = 'failed';
    let received = false;
    const stop = (signal: NodeJS.Signals) => {
      child.kill(signal);
    };
    const interrupt = () => stop('SIGINT');
    const terminate = () => stop('SIGTERM');
    process.once('SIGINT', interrupt);
    process.once('SIGTERM', terminate);
    child.on('message', (message: unknown) => {
      if (
        !received &&
        (message === 'created' ||
          message === 'existing' ||
          message === 'failed')
      ) {
        status = message;
      } else {
        status = 'failed';
      }
      received = true;
    });
    child.once('error', () => {
      status = 'failed';
    });
    child.once('close', (code) => {
      process.off('SIGINT', interrupt);
      process.off('SIGTERM', terminate);
      done(code === 0 ? status : 'failed');
    });
    child.send({ target, ...input }, (error) => {
      if (error) {
        status = 'failed';
        child.kill();
      }
    });
  });
}

export async function seedLocal(input: Credentials): Promise<SeedStatus> {
  const [{ createDb, user }, { eq }, { getPlatformProxy }, { createAuth }] =
    await Promise.all([
      import('@fo/db'),
      import('drizzle-orm'),
      import('wrangler'),
      import('../src/auth/better-auth'),
    ]);
  // Explicit local config/persistence; no remote bindings or environment switch.
  const proxy = await getPlatformProxy<import('../src/env').Env>({
    configPath: fileURLToPath(
      new URL('../../../apps/web/wrangler.jsonc', import.meta.url),
    ),
    persist: {
      path: fileURLToPath(
        new URL('../../../apps/web/.wrangler/state/v3', import.meta.url),
      ),
    },
    environment: '', // Ignore CLOUDFLARE_ENV; the default target is always local.
    remoteBindings: false,
    envFiles: [],
  });
  try {
    if (
      !proxy.env.BETTER_AUTH_SECRET ||
      proxy.env.BETTER_AUTH_SECRET.length < 32
    ) {
      throw new Error(
        'Configura BETTER_AUTH_SECRET (mínimo 32 caracteres) en apps/web/.dev.vars antes de sembrar.',
      );
    }
    const db = createDb(proxy.env.DB);
    const [existing] = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.email, input.email))
      .limit(1);
    if (existing) return 'existing';
    const { createDeps } = await import('../src/http/dependencies');
    await createAuth(
      createDeps({
        db,
        media: proxy.env.MEDIA,
        env: proxy.env,
        now: () => new Date(),
        ctx: undefined,
      }),
    ).api.createUser({
      body: {
        email: input.email,
        password: input.password,
        name: 'Administrador',
        role: 'admin',
        data: { mustChangePassword: true },
      },
    });
    return 'created';
  } finally {
    await proxy.dispose();
  }
}

export async function main(
  options: {
    args?: string[];
    env?: Record<string, string | undefined>;
    readCredentials?: typeof credentials;
    local?: typeof seedLocal;
    remote?: typeof runRemoteChild;
    log?: (message: string) => void;
    error?: (message: string) => void;
  } = {},
): Promise<number> {
  let target: SeedTarget = 'local';
  const log = options.log ?? console.log;
  const error = options.error ?? console.error;
  try {
    const env = options.env ?? process.env;
    target = parseTarget(options.args ?? process.argv.slice(2), env);
    log(`Destino: ${target}`);
    const input = await (options.readCredentials ?? credentials)(env);
    const status =
      target === 'local'
        ? await (options.local ?? seedLocal)(input)
        : await (options.remote ?? runRemoteChild)(target, input);
    if (status === 'created') {
      log(createdMessage(target));
      return 0;
    }
    error(status === 'existing' ? messages.existing : failureMessage(target));
  } catch (cause: unknown) {
    // Only fixed operational errors from our entry point are printable.
    const safe = Object.values(messages) as readonly string[];
    error(
      cause instanceof Error && safe.includes(cause.message)
        ? cause.message
        : failureMessage(target),
    );
  }
  return 1;
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  process.exitCode = await main();
}
