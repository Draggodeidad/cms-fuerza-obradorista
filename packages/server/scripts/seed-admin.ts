import { fileURLToPath, URL } from 'node:url';
import { stdin, stdout } from 'node:process';
import { Writable } from 'node:stream';
import { createInterface } from 'node:readline/promises';
import { createDb, user } from '@fo/db';
import { MIN_PASSWORD_LENGTH } from '@fo/shared/limits';
import { eq } from 'drizzle-orm';
import { getPlatformProxy } from 'wrangler';
import { z } from 'zod';
import type { Env } from '../src/env';
import { createAuth } from '../src/auth/better-auth';

async function credentials() {
  if (process.argv.length > 2)
    throw new Error(
      'Usa ADMIN_EMAIL/ADMIN_PASSWORD o el prompt; no se aceptan argumentos.',
    );
  let email = process.env.ADMIN_EMAIL;
  let password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    if (!stdin.isTTY)
      throw new Error(
        'Define ADMIN_EMAIL y ADMIN_PASSWORD o ejecuta el script en una terminal interactiva.',
      );
    let hidden = false;
    const output = new Writable({
      write(chunk, _encoding, callback) {
        if (!hidden) stdout.write(chunk);
        callback();
      },
    });
    const prompt = createInterface({ input: stdin, output, terminal: true });
    try {
      if (!email) email = await prompt.question('Correo del primer admin: ');
      if (!password) {
        stdout.write('Contraseña temporal (mínimo 12 caracteres, oculta): ');
        hidden = true;
        password = await prompt.question('');
        stdout.write('\n');
      }
    } finally {
      prompt.close();
    }
  }
  const parsed = z
    .object({
      email: z.email().transform((value) => value.toLowerCase()),
      password: z.string().min(MIN_PASSWORD_LENGTH).max(128),
    })
    .safeParse({ email, password });
  if (!parsed.success)
    throw new Error(
      'Correo inválido o contraseña fuera del rango de 12 a 128 caracteres.',
    );
  return parsed.data;
}

async function main() {
  const input = await credentials();
  // Explicit local config/persistence; no remote bindings or environment switch.
  const proxy = await getPlatformProxy<Env>({
    configPath: fileURLToPath(
      new URL('../../../apps/web/wrangler.jsonc', import.meta.url),
    ),
    persist: {
      path: fileURLToPath(
        new URL('../../../apps/web/.wrangler/state/v3', import.meta.url),
      ),
    },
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
    if (existing)
      throw new Error(
        'Ya existe una cuenta con ese correo; no se modificó su rol ni su contraseña.',
      );
    await createAuth({
      db,
      media: proxy.env.MEDIA,
      env: proxy.env,
      now: () => new Date(),
      ctx: undefined,
    }).api.createUser({
      body: {
        email: input.email,
        password: input.password,
        name: 'Administrador',
        role: 'admin',
        data: { mustChangePassword: true },
      },
    });
    console.log(
      'Admin creado en D1 local. En el primer ingreso debe cambiar su contraseña y activar 2FA.',
    );
  } finally {
    await proxy.dispose();
  }
}

main().catch((error: unknown) => {
  // Only our fixed operational errors are safe to show; never serialize BA/D1
  // exceptions, which may carry SQL parameters or submitted credentials.
  const safeMessages = [
    'Usa ADMIN_EMAIL/ADMIN_PASSWORD o el prompt; no se aceptan argumentos.',
    'Define ADMIN_EMAIL y ADMIN_PASSWORD o ejecuta el script en una terminal interactiva.',
    'Correo inválido o contraseña fuera del rango de 12 a 128 caracteres.',
    'Configura BETTER_AUTH_SECRET (mínimo 32 caracteres) en apps/web/.dev.vars antes de sembrar.',
    'Ya existe una cuenta con ese correo; no se modificó su rol ni su contraseña.',
  ];
  console.error(
    error instanceof Error && safeMessages.includes(error.message)
      ? error.message
      : 'No se pudo crear el admin local. Verifica las migraciones y la configuración local.',
  );
  process.exitCode = 1;
});
