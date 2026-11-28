# Bitácora de auditoría

`GET /api/admin/audit-log` — solo **admin**, con sesión, 2FA configurado y
contraseña definitiva. Responde **200** con una página de la bitácora, ordenada
por `createdAt` descendente; los empates se resuelven por `id` descendente.
La lectura no añade entradas a la bitácora.

## Query

Todos los filtros son opcionales y se combinan con **AND**. No recibe cuerpo
ni parámetros de ruta. Las claves de query desconocidas se rechazan.

| Campo        | Formato y comportamiento                                                                                                           |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `page`       | Entero ≥ 1; por defecto 1.                                                                                                         |
| `pageSize`   | Entero de 1 a 50; por defecto 20.                                                                                                  |
| `userId`     | ID exacto de usuario, de 1 a 200 caracteres; admite IDs de Better Auth.                                                            |
| `action`     | `create`, `update`, `delete`, `publish`, `unpublish`, `archive`, `login`, `login_failed`, `logout`, `role_change`, `ban`, `unban`. |
| `entityType` | `post`, `album`, `album_photo`, `media`, `social_link`, `site_settings`, `category`, `user`, `session`.                            |
| `entityId`   | ID exacto de entidad, de 1 a 200 caracteres; admite UUID, IDs de Better Auth, categorías fijas y `1` para ajustes.                 |
| `from`       | Fecha inicial inclusiva, ISO 8601 UTC con milisegundos y sufijo `Z`.                                                               |
| `to`         | Fecha final inclusiva, mismo formato; debe ser igual o posterior a `from` si ambas están presentes.                                |

Ejemplo de petición:

```http
GET /api/admin/audit-log?action=update&entityType=site_settings&entityId=1&page=1&pageSize=20
```

## Respuesta

Ejemplo ilustrativo; las fechas usan el formato de `isoDate(0)`:

```json
{
  "items": [
    {
      "id": "01900000-0000-7000-8000-000000000001",
      "userId": "usuario-better-auth",
      "userEmail": "admin@example.test",
      "action": "update",
      "entityType": "site_settings",
      "entityId": "1",
      "summary": "Se actualizaron los datos del sitio.",
      "metadata": { "fields": ["heroTitle"] },
      "ipAddress": null,
      "createdAt": "1970-01-01T00:00:00.000Z"
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 1
}
```

`metadata` es un objeto JSON o `null`, nunca JSON serializado como string.
Si una fila contiene JSON malformado o un valor JSON que no sea un objeto
(por ejemplo, `[]`), su `metadata` se devuelve como `null`. La fila y el resto
de la página se conservan; los datos almacenados no se modifican.
`userId`, `userEmail`, `entityId`, `summary` e `ipAddress` pueden ser `null`.
`userEmail` conserva la copia registrada al realizar la acción, incluso si el
usuario se elimina. Los IDs de las entradas son UUID v7. `total` cuenta todas
las filas que coinciden con los filtros antes de paginar; una página sin
resultados devuelve `items: []` y conserva los valores de paginación.

## Errores

Todos usan el [envelope y las cabeceras comunes](./README.md):

| HTTP | Código                     | Motivo                                                                                   |
| ---- | -------------------------- | ---------------------------------------------------------------------------------------- |
| 400  | `VALIDATION_ERROR`         | Filtros, fechas, intervalo o paginación inválidos; query desconocida. Incluye `details`. |
| 401  | `UNAUTHENTICATED`          | No hay sesión válida.                                                                    |
| 403  | `FORBIDDEN`                | El usuario es editor.                                                                    |
| 403  | `TWO_FACTOR_REQUIRED`      | Admin sin 2FA.                                                                           |
| 403  | `PASSWORD_CHANGE_REQUIRED` | Contraseña temporal pendiente de cambiar.                                                |
| 500  | `INTERNAL_ERROR`           | Fallo inesperado; sin información interna.                                               |

La bitácora es de solo lectura por HTTP: no existen rutas `POST`, `PUT`, `PATCH`
ni `DELETE` sobre `/api/admin/audit-log` ni `/api/admin/audit-log/:id`.
Con una sesión admin válida responden **404 `NOT_FOUND`**. Las escrituras se
realizan exclusivamente mediante `record(deps, entry)` desde los servicios,
según [ADR-0024](../adr/0024-bitacora-append-only-escrita-por-servicios.md).
