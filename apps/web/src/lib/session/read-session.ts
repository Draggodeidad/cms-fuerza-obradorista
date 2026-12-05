import { roleSchema } from '@fo/shared/enums';
import { z } from 'zod';

const sessionSchema = z
  .object({
    user: z.object({
      id: z.string(),
      name: z.string(),
      email: z.string(),
      role: roleSchema,
      twoFactorEnabled: z.boolean().nullish(),
      mustChangePassword: z.boolean().nullish(),
    }),
  })
  .nullable();

export async function readSession(fetcher: typeof fetch) {
  const response = await fetcher('/api/auth/get-session');
  if (!response.ok)
    throw new Error(`No se pudo leer la sesión: HTTP ${response.status}`);
  const parsed = sessionSchema.parse(await response.json());
  const raw = parsed?.user;
  return raw
    ? {
        ...raw,
        twoFactorEnabled: raw.twoFactorEnabled === true,
        mustChangePassword: raw.mustChangePassword === true,
      }
    : null;
}
