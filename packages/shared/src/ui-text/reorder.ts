export const reorderText = {
  before: 'Mover antes',
  after: 'Mover después',
  instructions:
    'Arrastra desde el asa o usa los botones para cambiar el orden.',
  saving: 'Guardando orden…',
  failure: 'No se pudo guardar el orden. Se restableció el orden anterior.',
  position: (position: number, total: number) =>
    `Posición ${position} de ${total}.`,
  button: (action: string, label: string) => `${action}: ${label}`,
} as const;

export const reorderDemoText = {
  title: 'Lista reordenable',
  grid: 'Rejilla reordenable',
  failure: 'Simular error al guardar',
  items: [
    'Asamblea',
    'Recorrido',
    'Comunicado con una etiqueta especialmente larga para comprobar su presentación en pantallas pequeñas',
  ],
  action: 'Ver detalle',
  photo: 'Foto',
  update: 'Actualizar elementos',
  hide: 'Ocultar lista',
  show: 'Mostrar lista',
  disabled: 'Lista deshabilitada',
  empty: 'Lista vacía',
} as const;
