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

Los servicios propios ya componen la mutación y su auditoría en el mismo
batch (CA-19). No se delega la bitácora a `ctx.waitUntil`:

| Servicio / acciones | Evento auditado | Pruebas de rollback por trigger |
| --- | --- | --- |
| Notas: crear, editar (incluido redirect al cambiar slug publicado), publicar, despublicar, archivar, restaurar y borrar | `create`, `update`, `publish`, `unpublish`, `archive`, `update` con transición `restore`, `delete` sobre `post` | [`posts.test.ts`](../../packages/server/test/audit-atomic/posts.test.ts), casos `audit failure returns 500 and rolls back all domain rows` |
| Categorías: renombrar | `update category` | Mismo archivo, caso `rename` |
| Álbumes: crear, editar, transiciones y borrar; agregar, ordenar, editar pie y quitar fotos | `create`, `update`, `publish`, `unpublish`, `archive`, `delete` sobre `album`; restaurar y cambios de fotos usan `update` con metadata de transición/cambio | [`albums.test.ts`](../../packages/server/test/audit-atomic/albums.test.ts), casos `audit failure returns 500 and rolls back the whole mutation` |
| Medios: subir, editar texto alternativo/crédito y borrar | `create`, `update`, `delete` sobre `media` | [`media.test.ts`](../../packages/server/test/audit-atomic/media.test.ts), casos `HTTP audit failure rolls back D1 and emits no event (CA-19)` |
| Redes: crear, editar/ocultar, borrar y reordenar | `create`, `update`, `delete`, `update` con `metadata.change = "order"` sobre `social_link` | [`social-settings.test.ts`](../../packages/server/test/audit-atomic/social-settings.test.ts), casos `audit failure returns 500 and rolls back every D1 change` |
| Ajustes: actualizar los datos del sitio y su HTML | `update site_settings` | Mismo archivo, caso `settings` |

El reordenamiento de redes con lista vacía no escribe ni audita. La ordenación
de fotos de un álbum vacío sí actualiza la versión del álbum y la audita.
Los snapshots de esas pruebas comparan las filas completas, incluidos HTML,
estado, versiones, redirects, fotos, portada y auditoría. Las carreras forzadas
después de validar comprueban que el intento que pierde no agrega un evento.
[`audit-coverage.test.ts`](../../packages/server/test/hardening/audit-coverage.test.ts)
contrasta todos los exports de los servicios con el inventario de mutaciones y
lecturas, enlaza cada mutación con los casos de rollback registrados y restringe
los llamadores de `record` a auth/users. Los builders y la adyacencia se prueban
en [`audit.test.ts`](../../packages/server/test/audit-atomic/audit.test.ts).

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

## Orden y recuperación con R2

El batch garantiza la atomicidad de **D1**, sin incluir los objetos de R2:

- **Subida:** validar ambos archivos → `R2.put` del original → `R2.put` de la
  miniatura → batch con `INSERT media` y auditoría. Si falla un put o el batch,
  el servicio espera la eliminación compensatoria de ambas claves. Un fallo de
  limpieza se registra sin secretos y se conserva el error original; pueden
  quedar objetos huérfanos si la compensación también falla.
- **Borrado:** validar los usos → `R2.delete` de ambas claves → batch con
  `DELETE media` y auditoría. Si falla R2, se conserva la fila D1 con sus claves y
  no se intenta auditar. Si falla el batch después de borrar R2, D1 conserva la
  fila y no agrega evento, pero los objetos pueden estar ausentes. No se
  restauran blobs; reintentar el borrado puede completar la operación gracias a
  la eliminación idempotente de R2.

Estos caminos, el fallo parcial de R2, la compensación esperada y el reintento
se verifican en [`media.test.ts`](../../packages/server/test/audit-atomic/media.test.ts).
La consulta de usos y las escrituras concurrentes de contenido no tienen
exclusión transaccional con R2; se conserva ese límite existente.

## Límite con Better Auth y usuarios

Estas acciones conservan `record`, esperado en la misma petición después de la
acción, fuera del batch de los servicios propios:

| Llamador | Acciones fuera del batch |
| --- | --- |
| `auth/better-auth.ts` | `login session` después de autenticar con contraseña o segundo factor |
| `auth/handler.ts` | `login_failed session`, `logout session`; `update user` al iniciar/confirmar/desactivar 2FA o cambiar contraseña; `update session` al revocar otras sesiones |
| `modules/users/service.ts` | `create user`, `role_change user`, `ban user`, `unban user` y `update user` con cambio `password_reset` |

El inventario de hardening conserva las nueve llamadas de estos tres archivos.
Los flujos exitosos se verifican en
[`audit-coverage.test.ts`](../../packages/server/test/hardening/audit-coverage.test.ts),
[`account-audit.test.ts`](../../packages/server/test/auth/account-audit.test.ts) y
[`users.test.ts`](../../packages/server/test/users/users.test.ts).

Si esa escritura falla, la acción interna ya pudo haberse confirmado sin fila
de auditoría. Es el **riesgo aceptado** de ADR-0024; queda el log JSON de la
petición con su `requestId` ([ADR-0027](../adr/0027-observabilidad-con-logs-json.md)).
La prueba de carrera de T20a solo verifica el builder con una guarda SQL tipo
último admin; no cambia el flujo de producción de `users` ni este límite.
