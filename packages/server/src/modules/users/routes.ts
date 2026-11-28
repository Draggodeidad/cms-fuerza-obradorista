import { Hono } from 'hono';
import {
  changeUserRoleSchema,
  createUserSchema,
  emptyUsersBodySchema,
  emptyUsersQuerySchema,
  resetUserPasswordSchema,
  userParamsSchema,
  usersQuerySchema,
} from '@fo/shared/schemas/users';
import { requireRole } from '../../auth/require-role';
import type { AppEnv } from '../../env';
import { validator } from '../../http/validator';
import {
  banUser,
  changeUserRole,
  createUser,
  listUsers,
  resetUserPassword,
  unbanUser,
} from './service';

export function createUsersRoutes() {
  return new Hono<AppEnv>()
    .get(
      '/',
      requireRole('admin'),
      validator('query', usersQuerySchema),
      async (c) =>
        c.json(await listUsers(c.var.deps, c.var.user!, c.req.valid('query'))),
    )
    .post(
      '/',
      requireRole('admin'),
      validator('query', emptyUsersQuerySchema),
      validator('json', createUserSchema),
      async (c) =>
        c.json(
          await createUser(
            c.var.deps,
            c.var.user!,
            c.req.valid('json'),
            c.req.raw.headers,
          ),
          201,
        ),
    )
    .put(
      '/:id/role',
      requireRole('admin'),
      validator('param', userParamsSchema),
      validator('query', emptyUsersQuerySchema),
      validator('json', changeUserRoleSchema),
      async (c) =>
        c.json(
          await changeUserRole(
            c.var.deps,
            c.var.user!,
            c.req.valid('param').id,
            c.req.valid('json'),
            c.req.raw.headers,
          ),
        ),
    )
    .post(
      '/:id/ban',
      requireRole('admin'),
      validator('param', userParamsSchema),
      validator('query', emptyUsersQuerySchema),
      validator('json', emptyUsersBodySchema),
      async (c) =>
        c.json(
          await banUser(
            c.var.deps,
            c.var.user!,
            c.req.valid('param').id,
            c.req.raw.headers,
          ),
        ),
    )
    .post(
      '/:id/unban',
      requireRole('admin'),
      validator('param', userParamsSchema),
      validator('query', emptyUsersQuerySchema),
      validator('json', emptyUsersBodySchema),
      async (c) =>
        c.json(
          await unbanUser(
            c.var.deps,
            c.var.user!,
            c.req.valid('param').id,
            c.req.raw.headers,
          ),
        ),
    )
    .post(
      '/:id/password',
      requireRole('admin'),
      validator('param', userParamsSchema),
      validator('query', emptyUsersQuerySchema),
      validator('json', resetUserPasswordSchema),
      async (c) =>
        c.json(
          await resetUserPassword(
            c.var.deps,
            c.var.user!,
            c.req.valid('param').id,
            c.req.valid('json'),
            c.req.raw.headers,
          ),
        ),
    );
}
