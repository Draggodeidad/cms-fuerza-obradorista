import { zValidator } from '@hono/zod-validator';
import type { ValidationTargets } from 'hono';
import type { z } from 'zod';
import { AppError } from './errors';

export function validator<
  Target extends keyof ValidationTargets,
  Schema extends z.ZodType,
>(target: Target, schema: Schema) {
  return zValidator(target, schema, (result) => {
    if (!result.success) {
      // Only field locations and public messages; never echo input values.
      throw new AppError(
        'VALIDATION_ERROR',
        undefined,
        result.error.issues.map(({ path, code, message }) => ({
          path,
          code,
          message,
        })),
      );
    }
  });
}
