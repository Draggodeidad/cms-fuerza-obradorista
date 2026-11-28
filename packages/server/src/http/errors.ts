import {
  createErrorEnvelope,
  ERROR_STATUS,
  type ErrorCode,
} from '@fo/shared/errors';
import type { ErrorHandler, NotFoundHandler } from 'hono';
import { createMiddleware } from 'hono/factory';
import { HTTPException } from 'hono/http-exception';
import type { AppEnv } from '../env';

/** message and details must contain only public, user-facing information. */
export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message?: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const onError: ErrorHandler<AppEnv> = (error, c) => {
  if (error instanceof AppError) {
    return c.json(
      createErrorEnvelope(error.code, {
        ...(error.message ? { message: error.message } : {}),
        ...(error.details === undefined ? {} : { details: error.details }),
      }),
      ERROR_STATUS[error.code],
    );
  }
  // Hono parses JSON/form input before the Zod hook is reached.
  if (error instanceof HTTPException && error.status === 400) {
    return c.json(
      createErrorEnvelope('VALIDATION_ERROR', {
        details: [
          {
            code: 'invalid_body',
            message: 'El cuerpo de la petición no es válido.',
          },
        ],
      }),
      400,
    );
  }
  // logger emits this failure with its request ID, once per request.
  return c.json(createErrorEnvelope('INTERNAL_ERROR'), 500);
};

export const notFound: NotFoundHandler<AppEnv> = (c) =>
  c.json(createErrorEnvelope('NOT_FOUND'), 404);

// Hono's onError only catches Error instances. Normalize other thrown values
// without serializing them (they may themselves contain private request data).
export function errorBoundary() {
  return createMiddleware<AppEnv>(async (_c, next) => {
    try {
      await next();
    } catch (error) {
      if (error instanceof Error) throw error;
      throw new Error('Unhandled non-Error exception', { cause: error });
    }
  });
}
