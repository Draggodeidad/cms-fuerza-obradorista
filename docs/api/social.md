# Redes sociales

Todos los endpoints requieren sesión de **admin** con 2FA y contraseña ya
cambiada. Usan las [convenciones comunes](README.md) y los
[gates de autenticación](auth.md). Los esquemas y tipos viven en
`@fo/shared/schemas/social`.

## Campos

| Campo                    | Tipo          | Regla                                                                                                                             |
| ------------------------ | ------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `id`                     | UUID v7       | Generado por el servidor.                                                                                                         |
| `platform`               | string        | `facebook`, `instagram`, `x`, `tiktok`, `youtube`, `threads`, `whatsapp`, `telegram`, `linkedin`, `website` (`@fo/shared/enums`). |
| `url`                    | string        | URL absoluta válida que comienza con `https://`.                                                                                  |
| `label`                  | string o null | Etiqueta opcional, máximo 200 caracteres; se recortan espacios en los extremos.                                                   |
| `handle`                 | string o null | Usuario opcional, máximo 200 caracteres; se recortan espacios en los extremos.                                                    |
| `visible`                | boolean       | Permite mostrar u ocultar la red en el sitio público.                                                                             |
| `sortOrder`              | entero        | Posición administrada por el servidor, orden ascendente desde 0.                                                                  |
| `createdAt`, `updatedAt` | string        | ISO 8601 UTC con milisegundos.                                                                                                    |

El listado administrativo incluye las redes ocultas. La lectura pública solo
devuelve las visibles y conserva el orden. Las posiciones pueden tener huecos
después de borrar; reordenar las normaliza desde 0. El desempate es por `id`.
Los campos desconocidos en cuerpos y query se rechazan con 400.

## GET /api/admin/social-links

Rol: **admin**. Sin cuerpo. Query: `page` (entero ≥ 1, por defecto 1),
`pageSize` (entero 1–50, por defecto 20). Devuelve 200, ordenado por `sortOrder`
y después por `id`, incluidas las redes ocultas.

Ejemplo: `GET /api/admin/social-links?page=1&pageSize=20`.

```json
{
  "items": [
    {
      "id": "019b1270-0000-7000-8000-000000000001",
      "platform": "facebook",
      "label": "Facebook",
      "handle": "@fuerza",
      "url": "https://www.facebook.com/fuerza",
      "visible": true,
      "sortOrder": 0,
      "createdAt": "2026-11-28T18:06:43.000Z",
      "updatedAt": "2026-11-28T18:06:43.000Z"
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 1
}
```

Una página fuera del listado devuelve `items: []`. Errores: 400
`VALIDATION_ERROR` por query inválida; los errores comunes de sesión y servidor
indicados abajo.

## POST /api/admin/social-links

Rol: **admin**. Sin query. Cuerpo: `platform` y `url` obligatorios;
`label` y `handle` opcionales (por defecto null), `visible` opcional (por
defecto true). Se agrega al final del orden existente.

```json
{
  "platform": "facebook",
  "url": "https://www.facebook.com/fuerza",
  "label": "Facebook",
  "handle": "@fuerza",
  "visible": true
}
```

Respuesta **201**:

```json
{
  "id": "019b1270-0000-7000-8000-000000000001",
  "platform": "facebook",
  "label": "Facebook",
  "handle": "@fuerza",
  "url": "https://www.facebook.com/fuerza",
  "visible": true,
  "sortOrder": 0,
  "createdAt": "2026-11-28T18:06:43.000Z",
  "updatedAt": "2026-11-28T18:06:43.000Z"
}
```

Auditoría: `create`, entidad `social_link`, ID de la red creada. Errores: 400
`VALIDATION_ERROR` por plataforma ajena a la lista, URL sin HTTPS, campos
inválidos, faltantes o desconocidos; errores comunes.

## PUT /api/admin/social-links/order

Rol: **admin**. Sin query. Cuerpo: `{ "ids": [...] }`, con **todos** los IDs
existentes, incluidas las redes ocultas, exactamente una vez y en el nuevo
orden. Si no hay redes, acepta `{ "ids": [] }`. Se registra antes de `/:id`.
Las posiciones se actualizan juntas mediante un batch atómico de D1.

```json
{ "ids": ["019b1270-0000-7000-8000-000000000001"] }
```

Respuesta **200**:

```json
{ "ids": ["019b1270-0000-7000-8000-000000000001"] }
```

Auditoría: `update` sobre `social_link`, sin ID individual, con metadata
`{ "change": "order", "ids": [...] }`. Errores: 400 `VALIDATION_ERROR` si
falta la lista, contiene IDs inválidos, duplicados, ajenos o falta alguna red;
errores comunes. Los reórdenes rechazados no modifican posiciones ni auditan.

## PATCH /api/admin/social-links/:id

Rol: **admin**. `id`: UUID v7. Sin query. Cuerpo: al menos uno de `platform`,
`url`, `label`, `handle`, `visible`, con las mismas reglas de creación. `null`
limpia `label` o `handle`; omitir un campo conserva su valor. `sortOrder` se
cambia mediante `/order`. La spec no exige `updatedAt` como token de
concurrencia para redes sociales.

```json
{ "visible": false, "handle": null }
```

Respuesta **200**:

```json
{
  "id": "019b1270-0000-7000-8000-000000000001",
  "platform": "facebook",
  "label": "Facebook",
  "handle": null,
  "url": "https://www.facebook.com/fuerza",
  "visible": false,
  "sortOrder": 0,
  "createdAt": "2026-11-28T18:06:43.000Z",
  "updatedAt": "2026-11-28T18:06:43.000Z"
}
```

Auditoría: `update`, entidad `social_link`, ID de la red y metadata
`{ "fields": ["visible", "handle"] }`. Errores: 400 `VALIDATION_ERROR`
por ID, query o cuerpo inválido (incluido cuerpo vacío); 404 `NOT_FOUND` si
la red no existe; errores comunes.

## DELETE /api/admin/social-links/:id

Rol: **admin**. `id`: UUID v7. Sin query ni cuerpo. Borrado definitivo.
Respuesta **204 No Content**, sin cuerpo. Auditoría: `delete`, entidad
`social_link`, ID de la red borrada. Errores: 400 `VALIDATION_ERROR` por
ID o query inválido; 404 `NOT_FOUND` si no existe; errores comunes.

## Errores comunes

Todos los endpoints pueden responder 401 `UNAUTHENTICATED` sin sesión,
403 `FORBIDDEN` para editor, 403 `TWO_FACTOR_REQUIRED` para admin sin 2FA,
403 `PASSWORD_CHANGE_REQUIRED` si debe cambiar su contraseña y
500 `INTERNAL_ERROR` ante un fallo inesperado. Los errores usan el envelope:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Incluye todas las redes sociales una sola vez para reordenarlas."
  }
}
```

La auditoría se espera dentro del servicio, en la misma petición. Guarda la
identidad del actor y una copia de su correo. No se auditan lecturas ni
operaciones rechazadas.
