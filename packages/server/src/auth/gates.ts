import { createMiddleware } from 'hono/factory';
import type { AppEnv } from '../env';
import { AppError } from '../http/errors';

export function accountGates() {
  return createMiddleware<AppEnv>(async (c, next) => {
    const user = c.var.user;
    if (user?.role === 'admin' && !user.twoFactorEnabled)
      throw new AppError('TWO_FACTOR_REQUIRED');
    if (user?.mustChangePassword)
      throw new AppError('PASSWORD_CHANGE_REQUIRED');
    await next();
  });
}
