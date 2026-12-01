export const reorderText = {
  before: 'Mover antes',
  after: 'Mover después',
  handle: 'Arrastrar',
  instructions:
    'Arrastra desde el asa o usa los botones para cambiar el orden.',
  saving: 'Guardando orden…',
  failure: 'No se pudo guardar el orden. Se restableció el orden anterior.',
  position: (position: number, total: number) =>
    `Posición ${position} de ${total}.`,
  button: (action: string, label: string) => `${action}: ${label}`,
  demoTitle: 'Lista reordenable',
  demoGrid: 'Rejilla reordenable',
  demoFailure: 'Simular error al guardar',
  demoItems: ['Asamblea', 'Recorrido', 'Comunicado'],
} as const;
