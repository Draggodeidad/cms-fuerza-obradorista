export const editorialText = {
  actions: {
    publish: 'Publicar',
    unpublish: 'Retirar de publicación',
    archive: 'Archivar',
    restore: 'Restaurar a borrador',
  },
  confirm: {
    unpublish: 'Dejará de estar disponible al público.',
    archive: 'Se moverá al archivo y dejará de estar disponible al público.',
  },
  requirements: 'Antes de publicar',
  fields: {
    title: 'Agrega un título',
    excerpt: 'Agrega un resumen',
    categoryId: 'Selecciona una categoría',
    coverMediaId: 'Selecciona una portada',
    'cover.altText': 'Agrega texto alternativo a la portada',
    'contentJson.images.altText': 'Agrega texto alternativo a la imagen',
    photos: 'Agrega al menos una foto',
    altText: 'Agrega texto alternativo a la foto',
  },
  slug: {
    post: 'Dirección de la nota',
    album: 'Dirección del álbum',
    generate: 'Generar del título',
    invalid: 'Usa letras minúsculas sin acentos, números y guiones.',
    postHelp: 'El enlace anterior de una nota publicada seguirá funcionando.',
    albumHelp: 'Esta dirección identifica al álbum en la galería.',
    albumWarning:
      'Cambiar la dirección de un álbum publicado rompe los enlaces anteriores.',
  },
};

export const editorialDemoText = {
  type: 'Tipo',
  state: 'Estado',
  draft: 'Borrador',
  published: 'Estado publicado',
  archived: 'Archivado',
  simulate: 'Error de dirección',
  title: 'Estado editorial',
  post: 'Nota',
  album: 'Álbum',
  example: 'Asamblea comunitaria',
  field: 'Campo de ejemplo',
  error: 'La dirección ya está ocupada.',
};
