export const loginText = {
  title: 'Iniciar sesión',
  intro: 'Entra al panel de Fuerza Obradorista.',
  email: 'Correo electrónico',
  password: 'Contraseña',
  showPassword: 'Mostrar contraseña',
  hidePassword: 'Ocultar contraseña',
  help: 'Si olvidaste tu contraseña, pide a un administrador que la restablezca.',
  submit: 'Entrar',
  loading: 'Entrando…',
  challenge: 'Verificación en dos pasos',
  challengeHelp:
    'Escribe el código de seis dígitos de tu aplicación de autenticación.',
  code: 'Código de verificación',
  codeHelp: 'El código se envía automáticamente al completar los seis dígitos.',
  retryReady: 'Ya puedes intentar de nuevo.',
  verify: 'Verificar',
  verifying: 'Verificando…',
  backup: 'Usar un código de respaldo',
  backupTitle: 'Código de respaldo',
  backupHelp:
    'Escribe uno de los códigos que guardaste al activar la verificación.',
  backupCode: 'Código de respaldo',
  useTotp: 'Usar código de la aplicación',
  back: 'Volver',
  blocked: 'Cuenta bloqueada',
  backupUsed: 'Usaste un código de respaldo. Te quedan menos códigos.',
  continue: 'Continuar',
  retrySession: 'Reintentar acceso',
  network: 'No hay conexión. Revisa tu red e inténtalo de nuevo.',
  unexpected: 'Ocurrió un error. Inténtalo de nuevo más tarde.',
  retryAfter: (seconds: number) =>
    `Has realizado demasiados intentos. Espera ${seconds} segundos.`,
} as const;

export const loginDemoText = {
  title: 'Inicio de sesión',
  open: 'Mostrar formulario',
} as const;
