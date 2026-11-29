import { z } from 'zod';

export const errorCodes = [
  'VALIDATION_ERROR',
  'PUBLISH_REQUIREMENTS',
  'UNAUTHENTICATED',
  'FORBIDDEN',
  'TWO_FACTOR_REQUIRED',
  'PASSWORD_CHANGE_REQUIRED',
  'SELF_ACTION_FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'SLUG_TAKEN',
  'EDIT_CONFLICT',
  'INVALID_TRANSITION',
  'MEDIA_IN_USE',
  'LAST_ADMIN',
  'PAYLOAD_TOO_LARGE',
  'UNSUPPORTED_MEDIA_TYPE',
  'RATE_LIMITED',
  'INTERNAL_ERROR',
] as const;

export const errorCodeSchema = z.enum(errorCodes);
export type ErrorCode = z.infer<typeof errorCodeSchema>;

export const ERROR_STATUS = {
  VALIDATION_ERROR: 400,
  PUBLISH_REQUIREMENTS: 400,
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  TWO_FACTOR_REQUIRED: 403,
  PASSWORD_CHANGE_REQUIRED: 403,
  SELF_ACTION_FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  SLUG_TAKEN: 409,
  EDIT_CONFLICT: 409,
  INVALID_TRANSITION: 409,
  MEDIA_IN_USE: 409,
  LAST_ADMIN: 409,
  PAYLOAD_TOO_LARGE: 413,
  UNSUPPORTED_MEDIA_TYPE: 415,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
} as const satisfies Record<ErrorCode, number>;

export const ERROR_MESSAGES = {
  VALIDATION_ERROR: 'Revisa los datos e inténtalo de nuevo.',
  PUBLISH_REQUIREMENTS: 'Completa los requisitos antes de publicar.',
  UNAUTHENTICATED: 'Inicia sesión para continuar.',
  FORBIDDEN: 'No tienes permiso para realizar esta acción.',
  TWO_FACTOR_REQUIRED: 'Activa la verificación en dos pasos para continuar.',
  PASSWORD_CHANGE_REQUIRED: 'Cambia tu contraseña para continuar.',
  SELF_ACTION_FORBIDDEN:
    'No puedes realizar esta acción sobre tu propia cuenta.',
  NOT_FOUND: 'No encontramos lo que buscas.',
  CONFLICT: 'Los datos entran en conflicto con un registro existente.',
  SLUG_TAKEN: 'Esta dirección ya está en uso. Elige otra.',
  EDIT_CONFLICT:
    'Este contenido cambió por otra persona o por una actualización automática. Recarga antes de guardar.',
  INVALID_TRANSITION: 'No puedes cambiar al estado solicitado.',
  MEDIA_IN_USE: 'Esta imagen está en uso y no se puede borrar.',
  LAST_ADMIN: 'Debe quedar al menos una cuenta administradora activa.',
  PAYLOAD_TOO_LARGE: 'El archivo supera el tamaño máximo de 5 MB.',
  UNSUPPORTED_MEDIA_TYPE: 'Solo se permiten imágenes WebP, JPEG, PNG o AVIF.',
  RATE_LIMITED: 'Has realizado demasiados intentos. Espera un minuto.',
  INTERNAL_ERROR: 'Ocurrió un error. Inténtalo de nuevo más tarde.',
} as const satisfies Record<ErrorCode, string>;

export interface ErrorEnvelope<Details = unknown> {
  error: {
    code: ErrorCode;
    message: string;
    details?: Details;
  };
}

export const errorEnvelopeSchema = z.object({
  error: z.object({
    code: errorCodeSchema,
    message: z.string().min(1),
    details: z.unknown().optional(),
  }),
});

/** Only pass public, user-facing information in message and details. */
export function createErrorEnvelope<Details = unknown>(
  code: ErrorCode,
  options: { message?: string; details?: Details } = {},
): ErrorEnvelope<Details> {
  return {
    error: {
      code,
      message: options.message ?? ERROR_MESSAGES[code],
      ...(options.details === undefined ? {} : { details: options.details }),
    },
  };
}
