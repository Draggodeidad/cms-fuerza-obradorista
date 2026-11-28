import { z } from 'zod';
import { roleSchema } from '../enums';
import { MIN_PASSWORD_LENGTH } from '../limits';
import { paginationQuerySchema } from '../pagination';
import { isoDateSchema } from '../dto';

// Better Auth identifiers are opaque strings, not application UUIDs.
export const userIdSchema = z.string().min(1).max(256);
export const userParamsSchema = z.strictObject({ id: userIdSchema });
export const emptyUsersQuerySchema = z.strictObject({});
export const emptyUsersBodySchema = z.strictObject({});
export const usersQuerySchema = paginationQuerySchema
  .extend({
    q: z.string().trim().max(200).optional(),
    role: roleSchema.optional(),
    banned: z
      .enum(['true', 'false'])
      .transform((value) => value === 'true')
      .optional(),
  })
  .strict();
export const temporaryPasswordSchema = z
  .string()
  .min(
    MIN_PASSWORD_LENGTH,
    'La contraseña temporal debe tener al menos 12 caracteres.',
  )
  .max(128, 'La contraseña temporal debe tener como máximo 128 caracteres.');
export const createUserSchema = z.strictObject({
  name: z.string().trim().min(1).max(200),
  email: z
    .email()
    .max(254)
    .transform((value) => value.toLowerCase()),
  role: roleSchema,
  password: temporaryPasswordSchema,
});
export const changeUserRoleSchema = z.strictObject({ role: roleSchema });
export const resetUserPasswordSchema = z.strictObject({
  password: temporaryPasswordSchema,
});
export const userItemSchema = z.strictObject({
  id: userIdSchema,
  name: z.string(),
  email: z.email(),
  role: roleSchema,
  banned: z.boolean(),
  twoFactorEnabled: z.boolean(),
  mustChangePassword: z.boolean(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
});
export type UsersQuery = z.infer<typeof usersQuerySchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type ChangeUserRoleInput = z.infer<typeof changeUserRoleSchema>;
export type ResetUserPasswordInput = z.infer<typeof resetUserPasswordSchema>;
export type UserItem = z.infer<typeof userItemSchema>;
