# Notas y categorías

Contrato de T10 y T11 (CA-12, CA-13). Base `/api/admin`, JSON y sesión por cookie.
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

| Campo            | Regla / valor por defecto                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------- |
| `title`          | Texto de hasta 300 caracteres, sin espacios extremos; `""`                                  |
| `slug`           | 1–200 caracteres, letras minúsculas ASCII, números y guiones internos; generado si se omite |
| `excerpt`        | Texto hasta 2000 caracteres; `""`                                                           |
| `contentJson`    | Documento validado de [contenido](./content.md); `{ "type": "doc", "content": [] }`         |
| `coverMediaId`   | UUID v7 de medio existente o `null`; `null`                                                 |
| `categoryId`     | ID de categoría existente; `cat_noticia`                                                    |
| `isFeatured`     | Booleano; `false`                                                                           |
| `seoTitle`       | Texto hasta 300 caracteres o `null`; `null`                                                 |
| `seoDescription` | Texto hasta 2000 caracteres o `null`; `null`                                                |

Un slug generado usa `slugify(title)` sin acentos; si queda vacío usa `nota`.
Las colisiones agregan `-2`, `-3`, etc. La base se recorta para reservar el
sufijo, sin guiones finales: el slug completo nunca supera 200 caracteres. Un slug explícito ocupado produce 409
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

| Campo      | Regla                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------ |
| `q`        | Busca una subcadena literal en título o resumen, sin distinguir mayúsculas ASCII; hasta 200 caracteres |
| `status`   | `draft`, `published` o `archived`                                                                      |
| `category` | ID de categoría, por ejemplo `cat_comunicado`                                                          |
| `page`     | Entero ≥ 1, por defecto 1                                                                              |
| `pageSize` | Entero 1–50, por defecto 20                                                                            |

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
de POST, todos opcionales, más `publishedAt` y el `updatedAt` de la última lectura. Ejemplo:

```json
{
  "title": "Asamblea de la comunidad",
  "contentJson": {
    "type": "doc",
    "content": [
      {
        "type": "paragraph",
        "content": [{ "type": "text", "text": "Bienvenidas y bienvenidos" }]
      }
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

`publishedAt` permite corregir la fecha solo cuando la nota ya tiene una fecha
asignada por su primera publicación. Se admite en cualquier estado posterior
(publicada, borrador o archivada); se conserva al republicar. Debe ser ISO 8601
UTC con milisegundos y `Z`, sin `null`. Una nota nunca publicada devuelve 400
`VALIDATION_ERROR`, con `details: { "fields": ["publishedAt"] }`; un token
omitido o viejo tiene prioridad y devuelve 409 `EDIT_CONFLICT`. POST no permite
asignarla. PATCH tampoco permite cambiar `status`.

Ejemplo de corrección (usar el `updatedAt` recién leído):

```json
{
  "publishedAt": "1970-01-01T00:00:00.000Z",
  "updatedAt": "1970-01-01T00:00:00.001Z"
}
```

Respuesta 200: `PostDetail` completo con la fecha corregida y un nuevo
`updatedAt`; se audita `update` con `metadata.fields` que incluye `publishedAt`.

## Estados de las notas

```text
draft     --publish-->   published
published --unpublish--> draft
draft     --archive-->   archived
published --archive-->   archived
archived  --restore-->   draft
```

El resto de combinaciones, incluida repetir la misma acción, produce 409
`INVALID_TRANSITION`. Las transiciones comparan atómicamente en BD el estado y
`updatedAt` leídos. Si la nota cambia mientras se valida, la operación responde
409 `INVALID_TRANSITION`: recarga antes de reintentar. No se recibe token del
cliente en estas acciones. Cada transición avanza `updatedAt` y asigna
`updatedBy`; solo los éxitos se auditan antes de responder.

## POST /api/admin/posts/:id/publish

Rol: editor o admin. `id`: UUID v7. Sin query. Cuerpo JSON: `{}` (sin campos).
Solo pasa de `draft` a `published`. Exige título y resumen no vacíos tras
recortar espacios, categoría existente, portada y texto alternativo no vacío
en portada y **todas** las imágenes del cuerpo, incluidas las anidadas. El texto
alternativo se consulta en la biblioteca de medios al publicar. Con esos mismos
medios se regenera `contentHtml` y se guarda junto al estado en el mismo UPDATE
condicionado al estado y `updatedAt`; así el HTML administrativo y público
incorpora las correcciones de texto alternativo de la biblioteca.

Respuesta 200: `PostDetail` completo, como el ejemplo de creación, con
`status: "published"`, `publishedAt` ISO UTC y nuevo `updatedAt`.
`publishedAt` se asigna solo la primera vez; republicar conserva su valor,
incluidas las correcciones por PATCH. Se audita `publish` sobre `post`.

Además de los errores comunes: 404 `NOT_FOUND`; 409 `INVALID_TRANSITION`;
400 `PUBLISH_REQUIREMENTS`, con todos los faltantes:

```json
{
  "error": {
    "code": "PUBLISH_REQUIREMENTS",
    "message": "Completa los requisitos de la nota antes de publicarla.",
    "details": {
      "missing": [
        { "field": "title" },
        { "field": "excerpt" },
        { "field": "coverMediaId" },
        {
          "field": "contentJson.images.altText",
          "mediaId": "019ab4d5-1234-7000-8000-000000000099"
        }
      ]
    }
  }
}
```

Formato estable: `details.missing` es una lista de objetos `{ field, mediaId? }`.
Orden: `title`, `excerpt`, `categoryId`, `coverMediaId` (sin portada) o
`cover.altText` (con portada sin texto), y `contentJson.images.altText` por cada
medio del cuerpo sin texto. Los dos campos de texto alternativo incluyen
`mediaId`; los demás no. Los medios del cuerpo se deduplican por ID en orden
de aparición en el documento. Un mismo medio usado en portada y cuerpo puede
aparecer una vez en cada función. Si un medio desaparece, su referencia se
considera faltante con el mismo campo. Categoría y existencia de medios también
se validan al guardar; los borradores usan `cat_noticia` si no se indica otra.
El estado se valida antes que los requisitos.

## POST /api/admin/posts/:id/unpublish

Rol: editor o admin. `id`: UUID v7. Sin query. Cuerpo JSON: `{}`.
Solo pasa de `published` a `draft`; conserva `publishedAt`.
Respuesta 200 de ejemplo: `PostDetail` completo con `status: "draft"`, la misma
fecha de publicación y un nuevo `updatedAt`. Se audita `unpublish` sobre `post`.
Errores: los comunes, 404 `NOT_FOUND`, 409 `INVALID_TRANSITION`.

## POST /api/admin/posts/:id/archive

Rol: editor o admin. `id`: UUID v7. Sin query. Cuerpo JSON: `{}`.
Pasa de `draft` o `published` a `archived`; conserva contenido y `publishedAt`
(incluso `null` si nunca se publicó). El público deja de verla.
Respuesta 200 de ejemplo: `PostDetail` completo con `status: "archived"` y nuevo
`updatedAt`. Se audita `archive` sobre `post`.
Errores: los comunes, 404 `NOT_FOUND`, 409 `INVALID_TRANSITION`.

## POST /api/admin/posts/:id/restore

Rol: editor o admin. `id`: UUID v7. Sin query. Cuerpo JSON: `{}`.
Solo pasa de `archived` a `draft`; conserva `publishedAt` y el contenido.
Respuesta 200 de ejemplo: `PostDetail` completo con `status: "draft"` y nuevo
`updatedAt`. Se audita `update` sobre `post` con
`metadata.transition = "restore"` (S-8).
Errores: los comunes, 404 `NOT_FOUND`, 409 `INVALID_TRANSITION`.

Todas las transiciones guardan `metadata: { transition, from, to }`, por ejemplo
`{ "transition": "restore", "from": "archived", "to": "draft" }`.

## DELETE /api/admin/posts/:id

Rol: **admin**. `id`: UUID v7. Sin cuerpo ni query. Borra definitivamente la
nota en cualquier estado y sus filas `post_slug_redirect` por la FK con cascade.
Conserva todos los medios (biblioteca y R2) y la bitácora previa.
Respuesta de ejemplo: HTTP **204**, sin cuerpo. Se audita `delete` sobre `post`
con el ID eliminado, autor y copia de su correo.
Errores: los comunes (editor: 403 `FORBIDDEN`), 404 `NOT_FOUND` si no existe o
ya se borró. No se exige `updatedAt` para el borrado definitivo.


## POST /api/admin/posts/rerender

Rol: editor o admin. Sin query. Cuerpo JSON estricto `{ "ids": ["<uuid>"] }`:
entre 1 y 50 UUID válidos, sin duplicados. No acepta HTML, contenido JSON ni
versiones del cliente. Responde **200** con `RerenderPostsResult`:

```json
{ "updated": [{ "id": "01900000-0000-7000-8000-000000000003", "updatedAt": "1970-01-01T00:00:00.001Z" }], "skipped": [] }
```

Cada array conserva el orden de entrada. `skipped` contiene solo notas ausentes
o que ya no están publicadas (borrador/archivada). No las publica ni restaura.
Valida el JSON guardado y resuelve sus imágenes actuales con el servicio de
medios; usa el render existente para escapar alt, URL y dimensiones vigentes.
Solo modifica `contentHtml`, `updatedBy` y `updatedAt` (al menos +1 ms, incluso
con reloj fijo). Conserva JSON, slug, fechas de publicación y demás campos.

Cada nota compara ID, versión leída y estado publicado en SQL y confirma un
batch junto a `update post`, `metadata.change = "content_rerendered"`. Si pierde
el CAS, relee para omitir ausentes/no publicadas o reintenta una vez desde el
JSON vigente; una segunda pérdida aún publicada devuelve 409 `EDIT_CONFLICT`
sin evento del intento perdedor. No audita los `skipped`.

La atomicidad es **por nota**, no por la lista. Un fallo posterior puede dejar
notas anteriores ya actualizadas y auditadas. Se puede repetir la lista completa:
no duplica entidades ni publica contenido, aunque cada éxito crea otra versión
y otro evento. Un fallo de auditoría responde 500 `INTERNAL_ERROR` y revierte el
HTML y versión de esa nota. Una imagen de cuerpo desaparecida causa 400
`VALIDATION_ERROR`, nunca `skipped`. También aplican los errores de sesión,
permisos, cuerpo/query inválidos y servidor descritos al inicio.

Una edición abierta antes del re-render obtiene 409 `EDIT_CONFLICT` al intentar
PATCH con su versión vieja: «Este contenido cambió por otra persona o por una
actualización automática. Recarga antes de guardar.» El sitio público conserva
el HTML anterior hasta guardar el contenido o ejecutar esta acción explícita.
