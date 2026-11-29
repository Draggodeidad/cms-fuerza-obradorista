# Biblioteca de medios

Las respuestas usan las convenciones de [la API](README.md) y los gates de
[autenticación](auth.md). `E+` permite editor y admin con la cuenta configurada;
`A` permite únicamente admin con 2FA. Todas las rutas administrativas requieren
sesión. Las fechas son ISO UTC y los IDs son UUID v7.

## Objeto de medio

Los endpoints de creación y lectura devuelven un `MediaItem`; el PATCH añade
`staleContent` en la misma raíz (`MediaPatchResult`):

```json
{
  "id": "01900000-0000-7000-8000-000000000001",
  "r2Key": "media/2026/11/01900000-0000-7000-8000-000000000001.webp",
  "thumbR2Key": "media/2026/11/01900000-0000-7000-8000-000000000001_thumb.webp",
  "url": "/media/2026/11/01900000-0000-7000-8000-000000000001.webp",
  "thumbUrl": "/media/2026/11/01900000-0000-7000-8000-000000000001_thumb.webp",
  "originalName": "asamblea.webp",
  "mimeType": "image/webp",
  "sizeBytes": 84000,
  "width": 1920,
  "height": 1080,
  "altText": "Participantes en la asamblea",
  "credit": "Equipo local",
  "uploadedBy": "01900000-0000-7000-8000-000000000002",
  "createdAt": "2026-11-28T18:00:00.000Z",
  "updatedAt": "2026-11-28T18:00:00.000Z"
}
```

Las URLs usan `MEDIA_BASE_URL`; el ejemplo supone una raíz vacía. El nombre
original es metadato: nunca determina una clave. `originalName`, `credit` y
`uploadedBy` pueden ser `null`. El tamaño y MIME describen la imagen principal;
la miniatura puede tener otro formato permitido. Las claves son inmutables.

## GET /api/admin/media

Rol **E+**. Query: `page` ≥ 1 (default 1), `pageSize` 1–50 (default 20),
`q` opcional de hasta 200 caracteres (se recortan espacios de los extremos).
Busca literalmente en nombre original, texto alternativo y crédito; `%` y `_`
no actúan como comodines. Orden: creación descendente, ID descendente como desempate.

Ejemplo: `GET /api/admin/media?q=asamblea&page=1&pageSize=20` → **200**:

```json
{ "items": [], "page": 1, "pageSize": 20, "total": 0 }
```

`items` contiene objetos `MediaItem`. Una página sin resultados conserva `total`.
Errores: 400 `VALIDATION_ERROR` por query inválida; los errores de sesión y
servidor descritos al final.

## POST /api/admin/media

Rol **E+**. Cuerpo `multipart/form-data`; sin query. Campos:

| Campo             | Requerido | Valor                                             |
| ----------------- | --------- | ------------------------------------------------- |
| `image`           | sí        | Archivo principal                                 |
| `thumbnail`       | sí        | Archivo de miniatura                              |
| `width`, `height` | no        | Enteros positivos ≤ 4294967295; se ignoran        |
| `altText`         | no        | Texto de hasta 1000 caracteres; por defecto `""`  |
| `credit`          | no        | Texto de hasta 500 caracteres; por defecto `null` |

Cada archivo debe declarar `image/webp`, `image/jpeg`, `image/png` o
`image/avif`, coincidir con sus magic bytes y pesar **≤ 5 × 1024 × 1024 bytes**.
Se validan ambos archivos antes de escribir. SVG y otros formatos se rechazan,
aunque el nombre termine en una extensión permitida.

Se leen hasta 64 KiB de la cabecera para comprobar firma y dimensiones
en ambos archivos: PNG con IHDR completo, JPEG con SOFn y segmentos de
longitudes coherentes, WebP con cabecera VP8/VP8L/VP8X completa o AVIF con
`ispe` dentro de `meta/iprp/ipco`. Si no se detectan dimensiones positivas
dentro de esos 64 KiB, responde 415 `UNSUPPORTED_MEDIA_TYPE` antes de escribir.
Los campos opcionales `width`/`height` siguen sujetos a validación de enteros
positivos, pero se ignoran: las dimensiones guardadas siempre son las de la
cabecera principal. El servidor no recodifica ni decodifica la imagen completa.

El cuerpo completo tiene un límite adicional de 10 MiB + 64 KiB para el
multipart y sus metadatos. Se rechaza un `Content-Length` excesivo antes de
parsear; sin esa cabecera se cuentan bytes antes de parsear, con memoria
acotada. El parser multipart de Hono almacena el cuerpo dentro de ese límite.
Los archivos se entregan a R2 como Blob, sin una segunda lectura completa.

Ejemplo con el navegador (no fijes manualmente `Content-Type`, necesita boundary):

```ts
const body = new FormData();
body.set('image', imageFile);
body.set('thumbnail', thumbnailFile);
body.set('altText', 'Participantes en la asamblea');
body.set('width', '1920');
body.set('height', '1080');
await fetch('/api/admin/media', { method: 'POST', body });
```

Respuesta **201**: el objeto `MediaItem` del ejemplo. Las claves se generan con
el año/mes UTC del servidor y un UUID v7; cada archivo usa la extensión de su
MIME validado (`.webp`, `.jpg`, `.png`, `.avif`), la miniatura añade `_thumb`.
La fila de medios y `create media` se confirman juntas en un batch de D1.
Si falla cualquier escritura en R2 o el batch (incluida la auditoría), se espera
el borrado compensatorio de ambas claves. Si esa limpieza falla, se registra
el fallo y se conserva el error original; pueden quedar objetos huérfanos.
El rollback solo cubre D1: R2 no comparte su transacción.

Errores: 400 `VALIDATION_ERROR` por campos ausentes, duplicados, desconocidos,
metadatos inválidos; 413 `PAYLOAD_TOO_LARGE`;
415 `UNSUPPORTED_MEDIA_TYPE` por formato, cabecera incompleta o dimensiones
indeterminadas; errores de sesión y servidor.

## GET /api/admin/media/:id

Rol **E+**. Params: `id` UUID v7. Sin query ni cuerpo.
Respuesta **200**: el objeto `MediaItem` del ejemplo.
Errores: 400 `VALIDATION_ERROR`, 404 `NOT_FOUND`, errores de sesión y servidor.

## PATCH /api/admin/media/:id

Rol **E+**. Params: `id` UUID v7. Sin query. JSON con al menos uno de
`altText` (string ≤ 1000) o `credit` (string ≤ 500 o `null` para limpiarlo):

```json
{ "altText": "Participantes en la asamblea", "credit": "Equipo local" }
```

Respuesta **200**: `MediaPatchResult`, con todos los campos de `MediaItem` en
la raíz, metadatos y `updatedAt` actualizados, y `staleContent` siempre presente.
Ejemplo de los campos relevantes (se conservan los demás campos de `MediaItem`):

```json
{
  "id": "01900000-0000-7000-8000-000000000001",
  "altText": "Participantes en la asamblea",
  "staleContent": [
    { "type": "post_content", "id": "01900000-0000-7000-8000-000000000003", "title": "Asamblea local" },
    { "type": "settings_about_content", "id": "1", "title": "Quiénes somos" },
    { "type": "settings_privacy_content", "id": "1", "title": "Aviso de privacidad" }
  ]
}
```

Solo se llena cuando `altText` viene y difiere del valor que reemplazó el CAS.
Crédito solo, alt idéntico o sin usos de cuerpo devuelve `staleContent: []`.
La lista incluye una entrada por nota **publicada** y por documento de ajustes,
ordenada por tipo/ID. Busca el UUID completo en JSON canónico compacto; excluye
portadas, álbumes, hero, imagen de about y OG. Para about usa `aboutTitle`.
La consulta de solo lectura sucede después del batch exitoso: el aviso es
informativo y alguien puede editar los documentos después. El PATCH no cambia
HTML. Un editor también ve los documentos de ajustes para avisar al admin.
El panel puede ofrecer `POST /api/admin/posts/rerender` para las notas (E+) y
`POST /api/admin/settings/rerender` para ambos textos del sitio (A).
No exige `updatedAt` de entrada: el servidor lee la versión y la comprueba en
el UPDATE del batch. Si el medio ya no existe al leer, responde 404 `NOT_FOUND`.
Si otra petición lo cambia o lo borra después de una lectura válida y antes de
guardar, responde 409 `EDIT_CONFLICT` sin auditar al perdedor.
La versión aumenta al menos 1 ms.
Los campos omitidos se conservan; no acepta cambios de claves,
archivo, autor ni dimensiones. Se registra `update media` con los nombres de
los campos cambiados. La edición y su auditoría se confirman juntas en D1;
si falla la auditoría, los metadatos y la versión permanecen intactos.
Errores: 400 `VALIDATION_ERROR`, 404 `NOT_FOUND`, 409 `EDIT_CONFLICT`,
errores de sesión y servidor.

## GET /api/admin/media/:id/usage

Rol **E+**. Params: `id` UUID v7. Sin query ni cuerpo.
Respuesta **200**, lista de `{ type, id, title }`:

```json
[
  {
    "type": "post_cover",
    "id": "01900000-0000-7000-8000-000000000003",
    "title": "Asamblea local"
  },
  { "type": "settings_hero", "id": "1", "title": "Portada del sitio" }
]
```

| `type`                     | Referencia                          |
| -------------------------- | ----------------------------------- |
| `post_cover`               | Portada de nota                     |
| `post_content`             | Imagen en el cuerpo de nota         |
| `album_cover`              | Portada de álbum                    |
| `album_photo`              | Foto en un álbum                    |
| `settings_hero`            | Hero del sitio                      |
| `settings_about`           | Imagen de quiénes somos             |
| `settings_og`              | Imagen para compartir por defecto   |
| `settings_about_content`   | Imagen en el texto de quiénes somos |
| `settings_privacy_content` | Imagen en el aviso de privacidad    |

Incluye borradores y archivados; una imagen también usada en portada y cuerpo
aparece una vez por tipo y recurso. Los textos JSON se buscan con el patrón
canónico compacto `"mediaId":"<id>"` de ADR-0022/T03. No modifica las tablas
consultadas. Un medio existente sin usos devuelve `[]`.
Errores: 400 `VALIDATION_ERROR`, 404 `NOT_FOUND`, errores de sesión y servidor.

## DELETE /api/admin/media/:id

Rol **A**. Params: `id` UUID v7. Sin query ni cuerpo.
Sin usos: borra primero ambos objetos R2, después confirma la eliminación de
la fila y `delete media` juntas en un batch de D1; responde **204**, sin cuerpo.
Si R2 falla, responde 500
`INTERNAL_ERROR` y conserva la fila con sus claves: un nuevo `DELETE` puede
completar la limpieza aunque un objeto ya se haya borrado. Si falla el batch o
la auditoría después de borrar R2, responde 500 y conserva la fila D1 sin
evento, pero los objetos pueden faltar hasta reintentar el `DELETE`.
El rollback de D1 no restaura R2. La comprobación de usos tampoco impide que
otra petición cree una referencia mientras se borran los objetos.
Con usos: **409**, conservando la fila y los objetos:

```json
{
  "error": {
    "code": "MEDIA_IN_USE",
    "message": "Esta imagen está en uso y no se puede borrar.",
    "details": [
      {
        "type": "post_cover",
        "id": "01900000-0000-7000-8000-000000000003",
        "title": "Asamblea local"
      }
    ]
  }
}
```

`details` tiene exactamente el formato de `usage`. Retira las referencias antes
de reintentar. Errores: 400 `VALIDATION_ERROR`, 404 `NOT_FOUND`,
409 `MEDIA_IN_USE`, errores de sesión y servidor (editor → 403 `FORBIDDEN`).

## GET /media/*

**Público**, sin sesión, query ni cuerpo. El router usa el parámetro capturador
`/media/:key{.+}` para validar la ruta completa, incluidos sus segmentos.
La URL coincide con la clave completa R2: `media/AAAA/MM/id.webp` se pide como
`GET /media/AAAA/MM/id.webp`.

Respuesta **200**: bytes del objeto, transmitidos como stream desde R2, con:

```http
Content-Type: image/webp
ETag: "<etag-del-objeto>"
Cache-Control: public, max-age=31536000, immutable
```

Un objeto inexistente devuelve **404** con el envelope:

```json
{ "error": { "code": "NOT_FOUND", "message": "No encontramos lo que buscas." } }
```

Errores: 400 `VALIDATION_ERROR` por ruta/query inválida, 404 `NOT_FOUND`,
500 `INTERNAL_ERROR`. Esta ruta está fuera del `no-store` de `/api/*`.

## Errores comunes de administración

Todas las rutas `/api/admin/media` y sus descendientes pueden devolver
401 `UNAUTHENTICATED`, 403 `TWO_FACTOR_REQUIRED`,
403 `PASSWORD_CHANGE_REQUIRED` y 500 `INTERNAL_ERROR`, con envelope y mensaje
en español. `requireRole` se aplica antes de validar el cuerpo de la subida.
