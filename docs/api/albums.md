# Álbumes y fotos

Base `/api/admin/albums`. Contratos Zod y DTOs en
`@fo/shared/schemas/albums`. Todas las rutas requieren sesión y los gates de
[auth](auth.md). E+ significa editor o admin; A significa solo admin.

## Respuestas y errores comunes

`AlbumSummary` contiene `id`, `slug`, `title`, `description`, `status`, `cover`
(`MediaItem` completo o `null`), `eventDate`, `location`, `publishedAt`,
`createdAt` y `updatedAt`. `AlbumDetail` agrega `coverMediaId`, `createdBy`,
`updatedBy` y `photos`: cada foto tiene todos los campos de `MediaItem`, además
de `caption` y `sortOrder`. Las fotos están ordenadas por `sortOrder`.

Ejemplo completo de `AlbumDetail` vacío (respuesta de creación, lectura,
actualización y transiciones; las mutaciones de fotos devuelven este mismo DTO):

```json
{
  "id": "01900000-0000-7000-8000-000000000001",
  "slug": "asamblea-en-tabasco",
  "title": "Asamblea en Tabasco",
  "description": "Encuentro de la comunidad",
  "status": "draft",
  "cover": null,
  "eventDate": null,
  "location": "Tabasco",
  "publishedAt": null,
  "createdAt": "2026-11-28T17:58:37.000Z",
  "updatedAt": "2026-11-28T17:58:37.000Z",
  "coverMediaId": null,
  "createdBy": "id-de-better-auth",
  "updatedBy": "id-de-better-auth",
  "photos": []
}
```

Ejemplo de foto dentro de `photos`; `cover` contiene el mismo `MediaItem`,
sin `caption` ni `sortOrder`:

```json
{
  "id": "01900000-0000-7000-8000-000000000002",
  "r2Key": "media/ejemplo.webp",
  "thumbR2Key": "media/ejemplo_thumb.webp",
  "url": "/media/ejemplo.webp",
  "thumbUrl": "/media/ejemplo_thumb.webp",
  "originalName": "asamblea.webp",
  "mimeType": "image/webp",
  "sizeBytes": 1200,
  "width": 100,
  "height": 80,
  "altText": "Participantes de la asamblea",
  "credit": null,
  "uploadedBy": "id-de-better-auth",
  "createdAt": "2026-11-28T17:58:37.000Z",
  "updatedAt": "2026-11-28T17:58:37.000Z",
  "caption": "Encuentro de la comunidad",
  "sortOrder": 0
}
```

Todas las rutas pueden responder 401 `UNAUTHENTICATED`, 403
`TWO_FACTOR_REQUIRED` o `PASSWORD_CHANGE_REQUIRED`, 400 `VALIDATION_ERROR`
(entrada inválida) y 500 `INTERNAL_ERROR`. Los parámetros `id` y `mediaId`
son UUID v7. Las rutas de un álbum inexistente responden 404 `NOT_FOUND`.
Cada query y cuerpo es estricto: campos no declarados producen 400.
En las rutas sin query documentada, solo se acepta query vacía. Las fechas
son ISO 8601 UTC con tres dígitos de milisegundos y `Z`.

Ejemplo de error:

```json
{
  "error": {
    "code": "EDIT_CONFLICT",
    "message": "Otra persona modificó este contenido. Recarga antes de guardar."
  }
}
```

## GET /api/admin/albums

Rol E+. Query: `q` (hasta 200 caracteres, busca título, descripción y lugar),
`status` (`draft`, `published`, `archived`), `page` (≥1, default 1),
`pageSize` (1–50, default 20). Sin cuerpo. Orden: modificación más reciente,
y luego ID descendente.

Respuesta 200; `items` contiene `AlbumSummary`:

```json
{ "items": [], "page": 1, "pageSize": 20, "total": 0 }
```

Errores: comunes; paginación o filtros inválidos → 400 `VALIDATION_ERROR`.

## POST /api/admin/albums

Rol E+. Sin query. Cuerpo: todos los campos son opcionales: `title` (hasta
300), `slug` (1–200, minúsculas ASCII, números y guiones), `description`
(hasta 10000), `eventDate` (ISO UTC o `null`), `location` (hasta 500 o `null`),
`coverMediaId` (`null` al crear, pues aún no hay fotos).

```json
{ "title": "Asamblea en Tabasco", "location": "Tabasco" }
```

Respuesta 201: el ejemplo `AlbumDetail` anterior. Crea siempre un borrador;
se permite título vacío. El slug generado usa `slugify(title)` recortado a
200 caracteres sin guiones finales, o `album` si queda vacío. Ante colisiones
añade sufijos `-2`, `-3`, etc., recortando la base sin guiones finales para que
el total siga siendo de hasta 200 caracteres. Un slug explícito no recibe
sufijos; más de 200 caracteres → 400 `VALIDATION_ERROR`, también en `PATCH`.

Errores: comunes; 409 `SLUG_TAKEN`; 400 `VALIDATION_ERROR` si se intenta
asignar una portada antes de agregar fotos.

## GET /api/admin/albums/:id

Rol E+. Params `{ id }`. Sin query ni cuerpo. Respuesta 200: ejemplo
`AlbumDetail`, con fotos ordenadas y portada completa si existe.
Errores: comunes y 404 `NOT_FOUND`.

## PATCH /api/admin/albums/:id

Rol E+. Params `{ id }`. Sin query. Campos de creación más `updatedAt`:

```json
{
  "title": "Asamblea comunitaria",
  "coverMediaId": "01900000-0000-7000-8000-000000000002",
  "updatedAt": "2026-11-28T17:58:37.000Z"
}
```

Respuesta 200: ejemplo `AlbumDetail` con los campos corregidos y un
`updatedAt` nuevo. `eventDate`, `location` y `coverMediaId` aceptan `null`.
La portada debe pertenecer a las fotos del álbum. `status` y `publishedAt`
se asignan mediante transiciones; no son campos editables por este endpoint.

Errores: comunes; 404 `NOT_FOUND`, 409 `EDIT_CONFLICT` si falta `updatedAt`
o no está vigente, 409 `SLUG_TAKEN`, 400 `VALIDATION_ERROR` para portada ajena.

## DELETE /api/admin/albums/:id

Rol A. Params `{ id }`. Sin query. Cuerpo ausente o `{}`. Respuesta **204 sin
cuerpo**. Borra definitivamente el álbum y sus asociaciones `album_photo`;
conserva los medios y la bitácora.
Errores: comunes; editor → 403 `FORBIDDEN`; 404 `NOT_FOUND`;
409 `EDIT_CONFLICT` si una edición simultánea cambia el álbum.

## POST /api/admin/albums/:id/publish

Rol E+. Params `{ id }`. Sin query. Cuerpo ausente o `{}`. Borrador → publicado.
Exige al menos una foto y `altText` no vacío en todas. Asigna `publishedAt`
solo la primera vez. Respuesta 200: ejemplo `AlbumDetail` con
`"status": "published"` y `publishedAt` ISO UTC.

Errores: comunes; 404 `NOT_FOUND`, 409 `INVALID_TRANSITION`,
409 `EDIT_CONFLICT` ante una edición simultánea, 400 `PUBLISH_REQUIREMENTS`.
Ejemplo de requisitos faltantes:

```json
{
  "error": {
    "code": "PUBLISH_REQUIREMENTS",
    "message": "Agrega al menos una foto y texto alternativo en todas las imágenes.",
    "details": {
      "missing": [
        { "field": "altText", "mediaId": "01900000-0000-7000-8000-000000000002" }
      ]
    }
  }
}
```

Sin fotos, `missing` es `[{ "field": "photos" }]`. Se listan todas las fotos
sin texto alternativo; el texto se edita en la biblioteca de medios.

## POST /api/admin/albums/:id/unpublish

Rol E+. Params `{ id }`. Sin query. Cuerpo ausente o `{}`. Publicado → borrador.
Respuesta 200: ejemplo `AlbumDetail` con `"status": "draft"`; conserva
`publishedAt`. Errores: comunes; 404 `NOT_FOUND`, 409 `INVALID_TRANSITION`
y 409 `EDIT_CONFLICT` ante una edición simultánea.

## POST /api/admin/albums/:id/archive

Rol E+. Params `{ id }`. Sin query. Cuerpo ausente o `{}`. Borrador o publicado
→ archivado. Respuesta 200: ejemplo `AlbumDetail` con `"status": "archived"`;
conserva `publishedAt`. Errores: comunes; 404 `NOT_FOUND`,
409 `INVALID_TRANSITION` y 409 `EDIT_CONFLICT` ante una edición simultánea.

## POST /api/admin/albums/:id/restore

Rol E+. Params `{ id }`. Sin query. Cuerpo ausente o `{}`. Archivado → borrador.
Respuesta 200: ejemplo `AlbumDetail` con `"status": "draft"`; conserva
`publishedAt`. Errores: comunes; 404 `NOT_FOUND`, 409 `INVALID_TRANSITION`
y 409 `EDIT_CONFLICT` ante una edición simultánea.

## POST /api/admin/albums/:id/photos

Rol E+. Params `{ id }`. Sin query. Cuerpo:

```json
{ "mediaIds": ["01900000-0000-7000-8000-000000000002"] }
```

Lista no vacía de IDs distintos, existentes en la biblioteca y ausentes del álbum.
Se agregan al final, en el orden recibido y con pie vacío. Respuesta 200:
ejemplo `AlbumDetail` con las nuevas fotos (ejemplo de foto anterior) y nuevo
`updatedAt`. Errores: comunes; 404 `NOT_FOUND`, 409 `EDIT_CONFLICT` ante una
edición simultánea, 400 `VALIDATION_ERROR` si faltan medios
(`details.mediaIds`), hay repetidos o una foto ya pertenece al álbum.

## PATCH /api/admin/albums/:id/photos/order

Rol E+. Params `{ id }`. Sin query. Cuerpo:

```json
{ "mediaIds": ["01900000-0000-7000-8000-000000000002"] }
```

La lista, sin duplicados, debe ser exactamente el conjunto de fotos actual;
`[]` es válido para álbumes vacíos. Respuesta 200: ejemplo `AlbumDetail`, con
`photos` en el orden recibido, `sortOrder` consecutivo desde cero y nuevo
`updatedAt`. Errores: comunes; 404 `NOT_FOUND`, 409 `EDIT_CONFLICT` ante una
edición simultánea, 400 `VALIDATION_ERROR` por lista incompleta, ajena o repetida.

## PATCH /api/admin/albums/:id/photos/:mediaId

Rol E+. Params `{ id, mediaId }`. Sin query. Cuerpo:

```json
{ "caption": "Encuentro de la comunidad" }
```

`caption`: string de hasta 2000 caracteres; admite vacío. Respuesta 200:
ejemplo `AlbumDetail` con el pie actualizado y nuevo `updatedAt`.
Errores: comunes; 404 `NOT_FOUND` para álbum o foto que no pertenece al álbum,
409 `EDIT_CONFLICT` ante una edición simultánea, 400 `VALIDATION_ERROR` por pie
inválido o campos adicionales.

## DELETE /api/admin/albums/:id/photos/:mediaId

Rol E+. Params `{ id, mediaId }`. Sin query. Cuerpo ausente o `{}`. Respuesta
200: ejemplo `AlbumDetail` sin la foto y con nuevo `updatedAt`; si era portada,
`coverMediaId` y `cover` pasan a `null`. Se conserva el medio en la biblioteca.
Errores: comunes; 404 `NOT_FOUND` para álbum o foto que no pertenece al álbum,
409 `EDIT_CONFLICT` ante una edición simultánea.

## Auditoría y concurrencia

Cada mutación exitosa espera `audit.record` en la misma petición. Crear →
`create`; editar álbum y fotos → `update`; transiciones → `publish`, `unpublish`,
`archive`; restaurar → `update` con `metadata.transition = "restore"`;
borrar definitivamente → `delete`. Se copia ID y correo del actor. Los cambios
de fotos incluyen `metadata.change` y los IDs afectados. Los rechazos no
registran mutaciones exitosas.

Todas las mutaciones avanzan la versión del álbum, incluso si el reloj no
avanza. El PATCH del álbum exige la versión leída por el cliente. Las acciones
de fotos, las transiciones y el borrado verifican además la versión durante la
escritura: una carrera responde `EDIT_CONFLICT` y se puede volver a leer antes
de reintentar. Cambiar fotos y anular una portada se ejecuta en un batch atómico
con D1. El cliente debe usar el `updatedAt` de cada respuesta nueva.
