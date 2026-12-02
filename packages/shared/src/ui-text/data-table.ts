export const dataTableText = {
  search: 'Buscar',
  actionsHeading: 'Acciones',
  filters: 'Filtros',
  filtersDescription: 'Elige los filtros para el listado.',
  clear: 'Quitar filtros',
  close: 'Listo',
  empty: 'Aún no hay resultados.',
  filteredEmpty: 'No hay resultados con estos filtros.',
  loading: 'Cargando resultados',
  error: 'No se pudieron cargar los resultados.',
  retry: 'Reintentar',
  requestId: 'Identificador de solicitud',
  previous: 'Anterior',
  next: 'Siguiente',
  pageSize: 'Resultados por página',
  page: (current: number, total: number) => `Página ${current} de ${total}`,

  actions: (title: string) => `Acciones para ${title}`,
  range: (start: number, end: number, total: number) =>
    `Mostrando ${start}–${end} de ${total}`,
};

export const dataTableDemoText = {
  heading: 'Tabla con filtros y paginación',
  name: 'Título',
  status: 'Estado',
  all: 'Todos',
  draft: 'Borrador',
  published: 'Publicada',
  action: 'Ver detalle',
  search: 'Buscar notas',
  state: 'Estado de demostración',
  ready: 'Con datos',
  loading: 'Carga',
  empty: 'Vacío',
  error: 'Error',
  title: (n: number) => `Asamblea ${n}`,
};
