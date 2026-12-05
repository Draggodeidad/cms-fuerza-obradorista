export const uploadText = {
  title: 'Subir imágenes',
  help: 'Arrastra imágenes aquí o selecciónalas desde tu dispositivo.',
  choose: 'Seleccionar imágenes',
  formats: 'JPEG, PNG, WebP, AVIF o HEIC; máximo 5 MiB por imagen.',
  singleWarning: 'Solo se usará la primera imagen.',
  queued: 'En cola',
  compressing: 'Preparando imagen',
  uploading: 'Subiendo',
  done: 'Lista',
  unconfirmed:
    'La imagen pudo guardarse, pero no se pudo confirmar. Búscala en Imágenes por su nombre:',
  cancelled: 'Cancelada',
  cancel: 'Cancelar',
  retry: 'Reintentar',
  remove: 'Quitar',
  invalid: 'No se pudo abrir esta imagen. Si es HEIC, prueba con otro formato.',
  tooLarge: 'La imagen es demasiado grande.',
  network: 'No hay conexión. Revisa tu internet e inténtalo de nuevo.',
  session: 'Tu sesión terminó. Inicia sesión de nuevo.',
  unexpected: 'No se pudo subir la imagen. Inténtalo de nuevo.',
  limited: 'Demasiados intentos. Espera un momento.',
  progress: 'Progreso de subida',
} as const;

export const uploadDemoText = { heading: 'Subida de imágenes' } as const;
