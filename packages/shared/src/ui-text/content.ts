export const contentText = {
  original: 'Ver publicación original',
  widgetError: 'No se pudo cargar la publicación. Abre el enlace original.',
  open: (platform: string) => `Abrir en ${platform}`,
  frame: (platform: string) => `Contenido de ${platform}`,
} as const;

// Datos fijos del catálogo de desarrollo; no forman parte del contenido publicado.
export const contentDemoText = {
  heading: 'Vista de lectura',
  title: 'La comunidad se organiza para transformar su entorno',
  category: 'Comunicado',
} as const;
