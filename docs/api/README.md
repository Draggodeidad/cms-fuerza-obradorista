# Convenciones de la API

Contrato normativo: [spec 001](../../specs/001-api-mvp/spec.md),
[ADR-0016](../adr/0016-convenciones-de-la-api-http.md) y
[ADR-0017](../adr/0017-formato-de-error-de-auth.md).
Base `/api`; cuerpos y respuestas JSON con `Content-Type: application/json`.
La subida de imágenes usa `multipart/form-data` (el navegador genera su boundary).
Toda entrada, incluidos params, query y body, se valida con Zod.

Los contratos compartidos se importan por subruta: `@fo/shared/errors`,
`@fo/shared/pagination`, `@fo/shared/enums`, `@fo/shared/ids`, `@fo/shared/slug`,
`@fo/shared/media`, `@fo/shared/dto`, `@fo/shared/auth` y `@fo/shared/limits`.

## Errores propios

`/api/admin/*`, `/api/health` y los errores de `/media/*` usan
`ErrorEnvelope<Details>` de `@fo/shared/errors`:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Revisa los datos e inténtalo de nuevo.",
    "details": { "fields": ["title"] }
  }
}
```

`code` es estable; `message` está en español y se puede mostrar directamente.
`details` es opcional y contiene datos públicos específicos del error (campos
inválidos, requisitos para publicar o usos de una imagen). Nunca incluye trazas,
secretos ni información interna de excepciones. Un fallo desconocido responde
500 `INTERNAL_ERROR` con el mensaje genérico del catálogo.

```ts
import { createErrorEnvelope, ERROR_STATUS } from '@fo/shared/errors';

const body = createErrorEnvelope('NOT_FOUND');
const status = ERROR_STATUS.NOT_FOUND; // 404
// body: { error: { code: 'NOT_FOUND', message: 'No encontramos lo que buscas.' } }
```

El catálogo completo exporta `errorCodes`, `errorCodeSchema`, `ErrorCode`,
`ERROR_STATUS`, `ERROR_MESSAGES`, `errorEnvelopeSchema` y `createErrorEnvelope`.

| HTTP | Códigos                                                                                       |
| ---- | --------------------------------------------------------------------------------------------- |
| 400  | `VALIDATION_ERROR`, `PUBLISH_REQUIREMENTS`                                                    |
| 401  | `UNAUTHENTICATED`                                                                             |
| 403  | `FORBIDDEN`, `TWO_FACTOR_REQUIRED`, `PASSWORD_CHANGE_REQUIRED`, `SELF_ACTION_FORBIDDEN`       |
| 404  | `NOT_FOUND`                                                                                   |
| 409  | `CONFLICT`, `SLUG_TAKEN`, `EDIT_CONFLICT`, `INVALID_TRANSITION`, `MEDIA_IN_USE`, `LAST_ADMIN` |
| 413  | `PAYLOAD_TOO_LARGE`                                                                           |
| 415  | `UNSUPPORTED_MEDIA_TYPE`                                                                      |
| 429  | `RATE_LIMITED`                                                                                |
| 500  | `INTERNAL_ERROR`                                                                              |

Los éxitos usan 200 (lectura o cambio), 201 (creación) o 204 (borrado sin cuerpo).

## Paginación

`paginationQuerySchema` acepta strings de query o números. `page` es entero ≥ 1
(por defecto 1); `pageSize` es entero de 1 a 50 (por defecto 20). Los valores
inválidos producen 400 `VALIDATION_ERROR`; no se recortan silenciosamente.

```http
GET /api/admin/posts?page=2&pageSize=20
```

```json
{
  "items": [],
  "page": 2,
  "pageSize": 20,
  "total": 0
}
```

`total` cuenta todos los resultados que coinciden con los filtros, antes de
paginar. Una página fuera de los resultados devuelve `items: []` conservando
`page` y `pageSize`. La respuesta lleva números, no strings.
`PaginatedResponse<Item>` y `paginatedResponseSchema(itemSchema)` describen esa
forma genérica; el esquema valida también cada elemento.

## Fechas, IDs y concurrencia

Todas las fechas JSON son ISO 8601 UTC con exactamente tres dígitos de
milisegundos y sufijo `Z`. `isoDate(dateOrUnixMilliseconds)` serializa una fecha;
`isoDateSchema` valida el formato recibido. Los IDs propios son strings UUID v7
generados por `uuidv7()` de `@fo/shared/ids`; `uuidSchema` los valida. Better Auth
genera sus propios IDs. Las categorías del seed conservan sus IDs fijos.

Los `PATCH`/`PUT` de notas, álbumes, ajustes y categorías reciben el `updatedAt`
de la última lectura. Ejemplo ilustrativo: `isoDate(0)` produce
`1970-01-01T00:00:00.000Z`, con el mismo formato que este cuerpo:

```json
{ "title": "Título corregido", "updatedAt": "1970-01-01T00:00:00.000Z" }
```

El servidor compara el valor con la BD. Si ya cambió, responde **409**:

```json
{
  "error": {
    "code": "EDIT_CONFLICT",
    "message": "Este contenido cambió por otra persona o por una actualización automática. Recarga antes de guardar."
  }
}
```

El cliente conserva la edición local y permite recargar el recurso para
reconciliar los cambios antes de volver a enviarlos.

## Cabeceras y sesión

Cada respuesta de `/api/*`, incluidos los errores y las rutas de autenticación,
lleva `x-request-id`, `Cache-Control: private, no-store` y las cabeceras de
seguridad de `secureHeaders`. El request ID permite localizar el registro de la
petición sin exponer detalles de una excepción al cliente.

La sesión viaja en cookie `HttpOnly`, `Secure` en producción, `SameSite=Lax`.
Las peticiones del panel son del mismo origen y envían la cookie. El cliente no
puede leerla con JavaScript. Para JSON enviado se usa `Content-Type:
application/json`; para login/cambio de contraseña se envía el token Turnstile
en `x-captcha-response` mediante el cliente de Better Auth.

`GET /media/*` sirve imágenes con `Content-Type` del objeto, `ETag` y
`Cache-Control: public, max-age=31536000, immutable`.

## Cliente tipado del panel

El panel usa `hc` de Hono con el `AppType` exportado por `@fo/server`. El import
de tipo se elimina al compilar y no incluye código de servidor en el navegador:

```ts
import { hc } from 'hono/client';
import type { AppType } from '@fo/server';

const api = hc<AppType>(window.location.origin);
const response = await api.api.health.$get();
if (response.ok) {
  const health = await response.json(); // { status: 'ok' }
}
```

Se pasa el origen completo a `hc`, pues las rutas tipadas ya incluyen `/api`.
Las rutas de cada módulo amplían `AppType` al implementarse. Para un listado,
la query tiene la forma `{ query: { page: '1', pageSize: '20' } }`; para una
mutación JSON, `{ json: { ...campos, updatedAt } }`. El cliente comprueba
`response.ok` y trata los errores según su código estable.

## Excepción de autenticación

`/api/auth/*` conserva el formato de Better Auth, `{ code, message }` (sin
`error` envolvente), según ADR-0017. El panel usa `better-auth/svelte` para
login, 2FA, sesión, contraseña y cierre de sesiones. Traduce sus códigos a
textos en español en el archivo de textos de la UI; no muestra el `message`
en inglés de la librería. El contrato detallado corresponde a `docs/api/auth.md`
(T05).

Los gates de `/api/admin/*` responden con el envelope propio:
`TWO_FACTOR_REQUIRED` para admin sin 2FA y `PASSWORD_CHANGE_REQUIRED` cuando
debe cambiar su contraseña temporal. `AuthUser` incluye `id`, `email`, `name`,
`role`, `twoFactorEnabled` y `mustChangePassword`.

## Medios, DTOs y límites compartidos

`MediaItem` incluye las claves `r2Key`/`thumbR2Key`, `url`/`thumbUrl`, dimensiones,
MIME, tamaño, texto alternativo, crédito, autor de subida y fechas ISO. Los
metadatos opcionales en BD se representan como `null`. `UserSummary` contiene
`id`, `email`, `name` y `role`.

`mediaUrl(key, baseUrl)` une la raíz de entrega configurada con la **clave R2
completa sin codificar**, respetando sus segmentos y codificándolos para URL.
No añade otro prefijo. Por ejemplo,
`mediaUrl('media/sample.webp', 'https://portal.example')` devuelve
`https://portal.example/media/sample.webp`; con `baseUrl = ''` devuelve la ruta
relativa al origen `/media/sample.webp`. La raíz puede cambiarse por la del CDN
sin cambiar las claves ni los DTOs. El servidor genera las claves inmutables.

`allowedImageMimeTypes` y `imageMimeTypeSchema` permiten solo WebP, JPEG, PNG y
AVIF; SVG se rechaza. La subida además debe comprobar los magic bytes.
`MAX_UPLOAD_BYTES` equivale a 5 × 1024 × 1024 bytes (5 MB operativos) **por
archivo**, tanto imagen como miniatura. `LOGIN_RATE_LIMIT_ATTEMPTS` = 5 y
`LOGIN_RATE_LIMIT_WINDOW_SECONDS` = 60 por IP (`cf-connecting-ip`), almacenados
en BD; el límite cubre también `two-factor/*` (S-6). `MIN_PASSWORD_LENGTH` = 12;
`DEFAULT_PAGE_SIZE` = 20 y `MAX_PAGE_SIZE` = 50.

Los enums comparten los valores de los `CHECK` SQL; los proveedores de embed
son `youtube`, `x`, `facebook`, `instagram`, `tiktok`. Según S-8, restaurar se
audita como `update` con `metadata.transition = "restore"`, y restablecer una
contraseña como `update` sobre `user` con `metadata.change = "password_reset"`.
`slugify('Asamblea en Tabasco')` devuelve `asamblea-en-tabasco`; elimina acentos,
convierte ñ a n y agrupa separadores. Una entrada vacía o sin letras latinas ni
dígitos produce `''`; el servicio valida o asigna una alternativa y resuelve
las colisiones del slug.


## Actualizar HTML tras editar un medio

El PATCH de medios devuelve `MediaPatchResult`: todos los campos de `MediaItem`
en la raíz más `staleContent` siempre presente. El panel muestra esos documentos
pendientes y ofrece una acción explícita: `POST /api/admin/posts/rerender`
(editor/admin, `{ ids }`) o `POST /api/admin/settings/rerender` (admin, `{}`).
Los contratos viven en `@fo/shared/schemas/{media,posts,settings}`.
Cambiar el alt solo informa; el HTML público persistido cambia al guardar el
contenido o al invocar estos endpoints. No hay re-render de fondo ni en lecturas.
Un re-render avanza `updatedAt` y deja obsoleta cualquier edición abierta antes
con su versión anterior; el panel debe manejar `EDIT_CONFLICT` y recargar.
