export const dialogsText = {
  cancel: 'Cancelar',
  close: 'Cerrar',
  confirmNameHelp:
    'Escribe el nombre exactamente como aparece, con mayúsculas y espacios.',
  confirmNameLabel: 'Nombre exacto',
  enabled: 'La acción ya está disponible.',
  disabled: 'La acción estará disponible cuando escribas el nombre exacto.',
  reload: 'Recargar',
  copy: 'Copiar mis cambios',
  copied: 'Cambios copiados.',
  copyFallback: 'No se pudo copiar. Selecciona y copia tus cambios aquí:',
  conflictTitle: 'Hay cambios más recientes',
  conflictDescription:
    'Otra persona guardó cambios. Copia los tuyos antes de recargar para no perderlos.',
  sessionTitle: 'Tu sesión expiró',
  sessionDescription:
    'Inicia sesión de nuevo para guardar. Tus cambios seguirán aquí.',
  login: 'Iniciar sesión en otra pestaña',
  sessionError: 'No se pudo comprobar la sesión. Inténtalo de nuevo.',
  draftError:
    'No se pudo guardar el respaldo local. Mantén esta pestaña abierta.',
  unsaved: 'Tienes cambios sin guardar',
  leaveTitle: '¿Salir sin guardar?',
  leaveDescription:
    'Si sales ahora, perderás los cambios que no hayas guardado.',
  leave: 'Salir sin guardar',
  recover: 'Recuperar la versión local',
  draftChanged: 'El respaldo local cambió en otra pestaña.',
} as const;

export const dialogsDemoText = {
  heading: 'Diálogos y cambios sin guardar',
  simple: 'Abrir confirmación',
  destructive: 'Abrir eliminación',
  conflict: 'Abrir conflicto',
  session: 'Simular sesión expirada',
  simpleTitle: '¿Continuar?',
  simpleDescription: 'Confirma que quieres continuar.',
  confirm: 'Continuar',
  destructiveTitle: '¿Eliminar este elemento?',
  destructiveDescription: 'Esta acción no se puede deshacer.',
  delete: 'Eliminar',
  name: 'Nota de ejemplo',
  field: 'Contenido de ejemplo',
  save: 'Guardar',
  restore: 'Recuperar la versión local',
  changed: 'El respaldo cambió en otra pestaña.',
} as const;
