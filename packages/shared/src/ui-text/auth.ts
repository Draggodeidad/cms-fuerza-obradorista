export const authText = {
  generic: 'No pudimos completar la operación. Inténtalo de nuevo.',
  INVALID_EMAIL_OR_PASSWORD: 'El correo o la contraseña son incorrectos.',
  BANNED_USER: 'Tu cuenta está bloqueada. Comunícate con un administrador.',
  MISSING_RESPONSE: 'Completa la verificación para continuar.',
  VERIFICATION_FAILED: 'No se pudo verificar. Inténtalo de nuevo.',
  INVALID_CODE: 'El código no es correcto.',
  INVALID_BACKUP_CODE: 'El código de respaldo no es correcto.',
  INVALID_TWO_FACTOR_COOKIE: 'La verificación expiró. Inicia sesión de nuevo.',
  ACCOUNT_TEMPORARILY_LOCKED:
    'La cuenta está bloqueada temporalmente. Inténtalo más tarde.',
  TOO_MANY_ATTEMPTS: 'Demasiados intentos. Espera un momento.',
  INVALID_PASSWORD: 'La contraseña no es correcta.',
  PASSWORD_TOO_SHORT: 'La contraseña es demasiado corta.',
  PASSWORD_TOO_LONG: 'La contraseña es demasiado larga.',
  TOTP_ALREADY_ENABLED: 'La verificación en dos pasos ya está activa.',
  TWO_FACTOR_REQUIRED: 'Activa la verificación en dos pasos para continuar.',
} as const;
