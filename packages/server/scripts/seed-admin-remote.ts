import { randomUUID } from 'node:crypto';
import { chmod, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { account, createDb, user } from '@fo/db';
import { hashPassword } from 'better-auth/crypto';
import { eq } from 'drizzle-orm';
import { getPlatformProxy, unstable_readConfig } from 'wrangler';
import { z } from 'zod';
import {
  credentialsSchema,
  type Credentials,
  type RemoteTarget,
  type SeedStatus,
} from './seed-admin-input';

export const sourceConfig = fileURLToPath(
  new URL('../../../apps/web/wrangler.jsonc', import.meta.url),
);

type SeedProxy = { env: { DB: D1Database }; dispose(): Promise<void> };
type RemoteOptions = {
  source?: string;
  readConfig?: typeof unstable_readConfig;
  proxyFactory?: (options: {
    configPath: string;
    persist: false;
    envFiles: string[];
    remoteBindings: true;
  }) => Promise<SeedProxy>;
  signals?: {
    once(event: string, listener: () => void): unknown;
    off(event: string, listener: () => void): unknown;
  };
  onInterrupt?: () => void;
};

export async function insertAdmin(
  d1: D1Database,
  input: Credentials,
): Promise<'created' | 'existing'> {
  const parsed = credentialsSchema.safeParse(input);
  if (!parsed.success) throw new Error('Credenciales inválidas.');
  const { email, password } = parsed.data;
  const db = createDb(d1);
  const [existing] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, email))
    .limit(1);
  if (existing) return 'existing';
  const hash = await hashPassword(password);
  const id = randomUUID();
  const now = new Date();
  await db.batch([
    db.insert(user).values({
      id,
      email,
      name: 'Administrador',
      role: 'admin',
      mustChangePassword: true,
      twoFactorEnabled: false,
      emailVerified: false,
      createdAt: now,
      updatedAt: now,
    }),
    db.insert(account).values({
      id: randomUUID(),
      userId: id,
      accountId: id,
      providerId: 'credential',
      password: hash,
      createdAt: now,
      updatedAt: now,
    }),
  ]);
  return 'created';
}

export async function runRemoteSeed(
  target: RemoteTarget,
  input: Credentials,
  options: RemoteOptions = {},
): Promise<SeedStatus> {
  let directory: string | undefined;
  let pendingSetup: Promise<void> | undefined;
  let pendingProxy: Promise<SeedProxy> | undefined;
  let cleaning: Promise<void> | undefined;
  let interrupted = false;
  let result: SeedStatus = 'failed';
  const signals = options.signals ?? process;
  const cleanup = () => {
    cleaning ??= (async () => {
      try {
        await pendingSetup?.catch(() => {});
        const proxy = await pendingProxy;
        await proxy?.dispose();
      } finally {
        if (directory) await rm(directory, { recursive: true, force: true });
      }
    })();
    return cleaning;
  };
  const interrupt = () => {
    interrupted = true;
    // Wait for pending setup too, so a signal cannot strand an acquired proxy.
    void cleanup()
      .catch(() => {})
      .finally(options.onInterrupt ?? (() => process.exit(1)));
  };
  try {
    const config = (options.readConfig ?? unstable_readConfig)(
      { config: options.source ?? sourceConfig, env: target },
      { hideWarnings: true, useRedirectIfAvailable: false },
    );
    const bindings = config.d1_databases.filter(
      (binding) => binding.binding === 'DB',
    );
    const binding = bindings[0];
    if (
      bindings.length !== 1 ||
      !binding?.database_name ||
      !binding.database_id ||
      !z.uuid().safeParse(binding.database_id).success ||
      binding.database_id.startsWith('00000000-')
    ) {
      throw new Error('Configura exactamente un binding DB con un ID D1 real.');
    }
    // No credentials, vars, assets, R2 or build output enter this file.
    signals.once('SIGINT', interrupt);
    signals.once('SIGTERM', interrupt);
    pendingSetup = (async () => {
      directory = await mkdtemp(join(tmpdir(), 'fo-seed-admin-'));
      await chmod(directory, 0o700);
      const configPath = join(directory, 'wrangler.json');
      await writeFile(
        configPath,
        JSON.stringify({
          name: 'fo-seed-admin',
          ...(config.account_id ? { account_id: config.account_id } : {}),
          compatibility_date: config.compatibility_date,
          compatibility_flags: config.compatibility_flags,
          d1_databases: [
            {
              binding: 'DB',
              database_name: binding.database_name,
              database_id: binding.database_id,
              remote: true,
            },
          ],
        }),
        { mode: 0o600 },
      );
      if (interrupted) return;
      pendingProxy = (
        options.proxyFactory ?? getPlatformProxy<{ DB: D1Database }>
      )({ configPath, persist: false, envFiles: [], remoteBindings: true });
    })();
    await pendingSetup;
    const proxy = await pendingProxy;
    if (!interrupted && proxy) {
      const status = await insertAdmin(proxy.env.DB, input);
      result = interrupted ? 'failed' : status;
    }
  } catch {
    // Errors from Wrangler and Drizzle may contain credentials, SQL and params.
    result = 'failed';
  } finally {
    try {
      await cleanup();
    } catch {
      // Cleanup errors are private too; never report success if disposal failed.
      result = 'failed';
    } finally {
      signals.off('SIGINT', interrupt);
      signals.off('SIGTERM', interrupt);
    }
  }
  return result;
}

const requestSchema = credentialsSchema.extend({
  target: z.enum(['staging', 'production']),
});

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  // A single closed request/response channel; stdout/stderr are private to child.
  process.once('message', async (message: unknown) => {
    const request = requestSchema.safeParse(message);
    const status = request.success
      ? await runRemoteSeed(request.data.target, request.data)
      : 'failed';
    process.send?.(status, () => process.disconnect?.());
  });
}
