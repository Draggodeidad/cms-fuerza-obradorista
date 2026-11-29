import { stdin, stdout } from 'node:process';
import { Writable } from 'node:stream';
import { createInterface } from 'node:readline/promises';
import { MIN_PASSWORD_LENGTH } from '@fo/shared/limits';
import { z } from 'zod';

export const targetSchema = z.enum(['local', 'staging', 'production']);
export type SeedTarget = z.infer<typeof targetSchema>;
export type RemoteTarget = Exclude<SeedTarget, 'local'>;
export type SeedStatus = 'created' | 'existing' | 'failed';
export const credentialsSchema = z.object({
  email: z.email().transform((value) => value.toLowerCase()),
  password: z.string().min(MIN_PASSWORD_LENGTH).max(128),
});
export type Credentials = z.infer<typeof credentialsSchema>;

export const messages = {
  arguments:
    'Usa ADMIN_EMAIL/ADMIN_PASSWORD o el prompt; no se aceptan argumentos.',
  target: 'DB_SEED_TARGET debe ser local, staging o production.',
  terminal:
    'Define ADMIN_EMAIL y ADMIN_PASSWORD o ejecuta el script en una terminal interactiva.',
  credentials:
    'Correo inválido o contraseña fuera del rango de 12 a 128 caracteres.',
  secret:
    'Configura BETTER_AUTH_SECRET (mínimo 32 caracteres) en apps/web/.dev.vars antes de sembrar.',
  existing:
    'Ya existe una cuenta con ese correo; no se modificó su rol ni su contraseña.',
} as const;

export function parseTarget(
  args: string[],
  env: Record<string, string | undefined>,
): SeedTarget {
  if (args.length) throw new Error(messages.arguments);
  const parsed = targetSchema.safeParse(env.DB_SEED_TARGET ?? 'local');
  if (!parsed.success) throw new Error(messages.target);
  return parsed.data;
}

export async function credentials(
  env: Record<string, string | undefined>,
): Promise<Credentials> {
  let email = env.ADMIN_EMAIL;
  let password = env.ADMIN_PASSWORD;
  if (!email || !password) {
    if (!stdin.isTTY) throw new Error(messages.terminal);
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
  const parsed = credentialsSchema.safeParse({ email, password });
  if (!parsed.success) throw new Error(messages.credentials);
  return parsed.data;
}

export function failureMessage(target: SeedTarget): string {
  return target === 'local'
    ? 'No se pudo crear el admin local. Verifica las migraciones y la configuración local.'
    : `No se pudo crear el admin en ${target}. Verifica las migraciones, el destino y la autenticación de Wrangler`;
}

export function createdMessage(target: SeedTarget): string {
  return `Admin creado en D1 ${target}. En el primer ingreso debe cambiar su contraseña y activar 2FA.`;
}
