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
realizan exclusivamente desde los servicios, según
[ADR-0024](../adr/0024-bitacora-append-only-escrita-por-servicios.md).

## Escritura y atomicidad en D1

`auditInsert(deps, entry, options?)` construye una sentencia Drizzle de forma
síncrona, sin ejecutar SQL. Prepara el UUID v7, la copia del correo, los campos
opcionales como `null`, el JSON de `metadata` y la fecha de `deps.now()` en
milisegundos mediante el encoder del esquema. El servicio que conoce la acción
compone la mutación y su auditoría en **un único `deps.db.batch`**:

```ts
const [changed] = await deps.db.batch([
  mutationReturning,
  auditInsert(deps, entry, { onlyIfChanged: true }),
]);
```

Esta es la composición requerida para los servicios propios de notas,
categorías, álbumes, medios, redes y ajustes (CA-19). La API de builders se
introduce en T20a; la migración de los servicios se realiza en T20b–T20e.
No se delega la bitácora a `ctx.waitUntil`.

[D1 ejecuta el batch secuencialmente como una transacción](https://developers.cloudflare.com/d1/worker-api/d1-database/#batch):
un error SQL revierte todas sus escrituras. Si falla la auditoría, tampoco
persiste la mutación; el fallo se propaga al manejo común de errores como
**500 `INTERNAL_ERROR`**. El rollback cubre D1; los objetos de R2 no forman parte
de esa transacción.

Con `onlyIfChanged: true`, el repositorio construye
`INSERT INTO audit_log (...) SELECT <parámetros> FROM (SELECT 1) WHERE changes() > 0`.
No consulta la entidad, por lo que sirve también después de `DELETE`. Un
`UPDATE` o `DELETE` que afecta cero filas no agrega auditoría, aunque otra
sentencia anterior del batch haya insertado filas. El servicio consume el
`RETURNING` de la mutación del mismo batch para decidir el éxito o el error
de conflicto/no encontrado que corresponda; una relectura posterior no decide
si se escribe la bitácora.

**Invariante de adyacencia:** la auditoría condicional debe ir inmediatamente
después del DML decisivo de la operación. `changes()` observa el DML anterior:
si se intercala un `INSERT` ajeno después de un `UPDATE` perdedor, se registra
un falso positivo. En operaciones con varias escrituras, el contador de una
foto o un redirect tampoco representa necesariamente el éxito de la operación
completa. `total_changes()` es acumulado y no sirve como reemplazo. La variante
condicional debe ejecutarse dentro de ese batch, nunca de forma aislada.

Sin la opción (o con `onlyIfChanged: false`), el builder inserta
incondicionalmente. `record(deps, entry): Promise<void>` conserva su contrato:
ejecuta y espera esa variante mediante `await auditInsert(deps, entry)`.
En ambas variantes, el llamador debe excluir contraseñas, tokens y otros
secretos de los metadatos.

## Límite con Better Auth y usuarios

Las acciones internas de Better Auth —login, `login_failed`, cierre de sesión,
2FA y cambio de contraseña— y las llamadas del módulo `users` a su API interna
—crear, cambiar rol, bloquear, desbloquear y restablecer contraseña— conservan
`record`. Se escribe en la misma petición después de la acción; Better Auth
no participa en el batch de los servicios propios.

Si esa escritura falla, la acción interna ya pudo haberse confirmado sin fila
de auditoría. Es el **riesgo aceptado** de ADR-0024; queda el log JSON de la
petición con su `requestId` ([ADR-0027](../adr/0027-observabilidad-con-logs-json.md)).
La prueba de carrera de T20a solo verifica el builder con una guarda SQL tipo
último admin; no cambia el flujo de producción de `users` ni este límite.
