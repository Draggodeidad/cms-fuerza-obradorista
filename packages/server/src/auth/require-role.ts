import type { Role } from '@fo/shared/enums';
import { createMiddleware } from 'hono/factory';
import type { AppEnv } from '../env';
import { AppError } from '../http/errors';

/** Minimum role: admin also satisfies editor. Declare on every module route. */
export function requireRole(minimum: Role) {
  return createMiddleware<AppEnv>(async (c, next) => {
    const user = c.var.user;
    if (!user) throw new AppError('UNAUTHENTICATED');
    if (minimum === 'admin' && user.role !== 'admin')
      throw new AppError('FORBIDDEN');
    await next();
  });
}
