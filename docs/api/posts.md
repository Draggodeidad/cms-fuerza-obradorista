# Notas y categorías

Contrato de T10 (CA-12). Base `/api/admin`, JSON y sesión por cookie.
Esquemas y DTOs: `@fo/shared/schemas/posts`. Convenciones y catálogo completo:
[README](./README.md); autenticación y gates: [auth](./auth.md).

Todas las rutas requieren sesión. Sin sesión: 401 `UNAUTHENTICATED`;
rol insuficiente: 403 `FORBIDDEN`; admin sin 2FA: 403 `TWO_FACTOR_REQUIRED`;
contraseña temporal pendiente: 403 `PASSWORD_CHANGE_REQUIRED`.
Una entrada inválida produce 400 `VALIDATION_ERROR` con detalles; los fallos
inesperados producen 500 `INTERNAL_ERROR`. Se aplican las cabeceras comunes de
seguridad, `x-request-id` y `Cache-Control: private, no-store`.

## GET /api/admin/categories

Rol: editor o admin. Sin cuerpo ni query. Devuelve 200, un array de las tres
categorías fijas, ordenado por `sortOrder` e ID. Sus IDs conservan el seed:
`cat_noticia`, `cat_comunicado`, `cat_actualizacion`.

Ejemplo de elemento (el array contiene las tres):

```json
[
  {
    "id": "cat_noticia",
    "slug": "noticias",
    "name": "Noticia",
    "sortOrder": 1,
    "createdAt": "1970-01-01T00:00:00.000Z",
    "updatedAt": "1970-01-01T00:00:00.000Z"
  }
]
```

Errores: los comunes anteriores. No se pueden crear ni borrar categorías.

## PATCH /api/admin/categories/:id

Rol: admin. `id` es el ID fijo de la categoría. Sin query. Solo permite cambiar
`name` (1–100 caracteres, se recortan espacios). `slug`, `sortOrder` e ID se
conservan. Cuerpo:

```json
{ "name": "Noticias del movimiento", "updatedAt": "1970-01-01T00:00:00.000Z" }
```

Respuesta 200: categoría completa con la forma anterior y el nombre nuevo.
Ejemplo:

```json
{
  "id": "cat_noticia",
  "slug": "noticias",
  "name": "Noticias del movimiento",
  "sortOrder": 1,
  "createdAt": "1970-01-01T00:00:00.000Z",
  "updatedAt": "1970-01-01T00:00:00.001Z"
}
```

Además de los errores comunes: 404 `NOT_FOUND`; 409 `EDIT_CONFLICT` si falta
`updatedAt` o ya cambió. Campos desconocidos o fecha mal formada: 400
`VALIDATION_ERROR`. Audita `update` sobre `category` con autor y campos cambiados.

## POST /api/admin/posts

Rol: editor o admin. Sin query. Crea siempre un borrador (`draft`). Cuerpo
mínimo de ejemplo:

```json
{ "title": "Asamblea en México" }
```

Todos los campos son opcionales, también se acepta `{}`:

| Campo | Regla / valor por defecto |
| --- | --- |
| `title` | Texto de hasta 300 caracteres, sin espacios extremos; `""` |
| `slug` | 1–300 caracteres, letras minúsculas ASCII, números y guiones internos; generado si se omite |
| `excerpt` | Texto hasta 2000 caracteres; `""` |
| `contentJson` | Documento validado de [contenido](./content.md); `{ "type": "doc", "content": [] }` |
| `coverMediaId` | UUID v7 de medio existente o `null`; `null` |
| `categoryId` | ID de categoría existente; `cat_noticia` |
| `isFeatured` | Booleano; `false` |
| `seoTitle` | Texto hasta 300 caracteres o `null`; `null` |
| `seoDescription` | Texto hasta 2000 caracteres o `null`; `null` |

Un slug generado usa `slugify(title)` sin acentos; si queda vacío usa `nota`.
Las colisiones agregan `-2`, `-3`, etc. Un slug explícito ocupado produce 409
`SLUG_TAKEN`. Los slugs históricos de redirección también quedan reservados.
El cliente nunca envía HTML, estado, autor, IDs propios ni fechas de creación.

Respuesta 201: `PostDetail` (ejemplo con reloj ilustrativo):

```json
{
  "id": "019ab4d5-1234-7000-8000-000000000001",
  "slug": "asamblea-en-mexico",
  "title": "Asamblea en México",
  "excerpt": "",
  "status": "draft",
  "isFeatured": false,
  "cover": null,
  "category": {
    "id": "cat_noticia",
    "slug": "noticias",
    "name": "Noticia",
    "sortOrder": 1,
    "createdAt": "1970-01-01T00:00:00.000Z",
    "updatedAt": "1970-01-01T00:00:00.000Z"
  },
  "author": {
    "id": "id-generado-por-better-auth",
    "email": "editor@example.test",
    "name": "Persona de prueba",
    "role": "editor"
  },
  "publishedAt": null,
  "createdAt": "1970-01-01T00:00:00.000Z",
  "updatedAt": "1970-01-01T00:00:00.000Z",
  "contentJson": { "type": "doc", "content": [] },
  "contentHtml": "",
  "coverMediaId": null,
  "categoryId": "cat_noticia",
  "authorId": "id-generado-por-better-auth",
  "updatedBy": "id-generado-por-better-auth",
  "seoTitle": null,
  "seoDescription": null
}
```

`cover` es un `MediaItem` completo cuando hay portada; `author` contiene solo
`id`, `email`, `name`, `role`, o es `null` si no hay autor. El autor se asigna a
la persona que crea el borrador. Los medios se resuelven mediante
`getMediaByIds`; `contentHtml` se genera con `renderContent`. El JSON se guarda
compacto mediante `JSON.stringify`, conservando `attrs.mediaId` para la búsqueda
de usos. Portada e imágenes del cuerpo deben existir; el texto alternativo
puede estar vacío en borradores.

Además de los errores comunes: 409 `SLUG_TAKEN`; 400 `VALIDATION_ERROR` por
categoría inexistente, contenido inválido o medios inexistentes. Ejemplo:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Una o más imágenes ya no existen en la biblioteca.",
    "details": { "mediaIds": ["019ab4d5-1234-7000-8000-000000000099"] }
  }
}
```

Audita `create` sobre `post` antes de responder.

## GET /api/admin/posts

Rol: editor o admin. Sin cuerpo. Query:

| Campo | Regla |
| --- | --- |
| `q` | Busca una subcadena literal en título o resumen, sin distinguir mayúsculas ASCII; hasta 200 caracteres |
| `status` | `draft`, `published` o `archived` |
| `category` | ID de categoría, por ejemplo `cat_comunicado` |
| `page` | Entero ≥ 1, por defecto 1 |
| `pageSize` | Entero 1–50, por defecto 20 |

Los filtros se combinan; orden por `updatedAt` descendente y luego ID
descendente. `total` cuenta todas las coincidencias antes de paginar. `q` trata
`%` y `_` como caracteres literales. Query desconocida o paginación inválida:
400 `VALIDATION_ERROR`.

Ejemplo: `GET /api/admin/posts?q=asamblea&status=draft&category=cat_comunicado&page=1&pageSize=20`.
Respuesta 200, aquí sin coincidencias:

```json
{ "items": [], "page": 1, "pageSize": 20, "total": 0 }
```

Cada elemento es `PostSummary`: `id`, `slug`, `title`, `excerpt`, `status`,
`isFeatured`, `cover`, `category`, `author`, `publishedAt`, `createdAt`,
`updatedAt`, con los mismos valores y formas del detalle anterior.
Errores: los comunes.

## GET /api/admin/posts/:id

Rol: editor o admin. `id`: UUID v7. Sin cuerpo ni query. Respuesta 200:
`PostDetail`, como en el ejemplo de creación. Permite leer cualquier estado.
Errores adicionales: 404 `NOT_FOUND`; ID inválido: 400 `VALIDATION_ERROR`.

## PATCH /api/admin/posts/:id

Rol: editor o admin. `id`: UUID v7. Sin query. Acepta los mismos campos editables
de POST, todos opcionales, más el `updatedAt` de la última lectura. Ejemplo:

```json
{
  "title": "Asamblea de la comunidad",
  "contentJson": {
    "type": "doc",
    "content": [
      { "type": "paragraph", "content": [{ "type": "text", "text": "Bienvenidas y bienvenidos" }] }
    ]
  },
  "updatedAt": "1970-01-01T00:00:00.000Z"
}
```

Respuesta 200: `PostDetail` completo; para este ejemplo, `title` cambia,
`contentHtml` es `<p>Bienvenidas y bienvenidos</p>` y `updatedAt` avanza.
Los campos omitidos se conservan; `coverMediaId: null` quita la portada.
No se regenera el slug al editar el título; se cambia enviando `slug`.
El contenido y los medios se comprueban de nuevo al guardar. Solo cambia
`updatedBy`; el autor original permanece.

Sin `updatedAt` o con un token viejo: 409 `EDIT_CONFLICT`. Una fecha mal formada
produce 400 `VALIDATION_ERROR`. La escritura comprueba el token en BD y lo
incrementa incluso cuando el reloj mantiene el mismo milisegundo. Si dos
escritores parten del mismo token, solo uno guarda.

Cambiar el slug de una nota publicada añade el slug anterior a
`post_slug_redirect`, asociado al ID de la nota, en el mismo lote atómico de
D1 que la edición. Una edición rechazada por concurrencia no deja redirección.
Los borradores y archivadas no crean redirecciones al cambiar su slug.

Además de los errores comunes: 404 `NOT_FOUND`, 409 `EDIT_CONFLICT`, 409
`SLUG_TAKEN`, 400 `VALIDATION_ERROR` (contenido, medios, categoría o campos
inválidos). Audita `update` sobre `post` con los campos cambiados. Los rechazos
no registran una actualización exitosa.

Las transiciones y el borrado definitivo corresponden a T11; este contrato T10
no añade esas rutas ni permite cambiar `status` o `publishedAt` mediante PATCH.
