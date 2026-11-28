# ADR-0024 — Bitácora de auditoría *append-only* escrita por los servicios

- Estado: aceptada (mapeo de acciones en supuesto, S-8)
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §7.3, §14; principio "seguro y auditable")
- Fuentes: `PROYECTO.md` §1, §7.3, §7.4, §14 (auditoría) · `database.sql` §7 · constitución I.4 · spec 001 S-8

## Contexto

En un sitio político importa poder responder "¿quién publicó o borró esto?".
Las acciones pueden venir del panel o de un script (por ejemplo, `db:seed-admin`).

## Decisión

- `audit_log` es *append-only*: ninguna ruta ni servicio actualiza o borra filas.
- **La escriben los servicios**, no las rutas (`audit.record(deps, entry)`). Así queda registrada aunque la acción no venga del HTTP.
- Cada fila guarda:
  - `user_id`, más una copia de `user_email` que sobrevive si se borra el usuario;
  - `action`, `entity_type` y `entity_id`;
  - `summary` legible en español;
  - `metadata` JSON (campos cambiados, transición), **nunca** secretos;
  - `ip_address` y `created_at`.
- Se registra cada acción del panel, cada login y cada login fallido, los cierres de sesión, los cambios de rol y los bloqueos.
- La escritura va en la misma petición. Solo usa `ctx.waitUntil` cuando no debe bloquear la respuesta y su fallo no compromete la trazabilidad (§7.4).
- *(Supuesto S-8)* Se usa el `CHECK` existente:
  - restaurar → `update` con `metadata.transition = "restore"`;
  - restablecer contraseña → `update` sobre `user` con `metadata.change = "password_reset"`.
- La lectura es solo para admin, paginada y con filtros (`GET /api/admin/audit-log`).

## Alternativas descartadas

- **Triggers en la BD:** D1 no tiene el contexto del usuario, y `database.sql` evita triggers por diseño.
- **Solo logs de Workers:** no se pueden consultar desde el panel y su retención es limitada.

## Consecuencias

- La tabla crece sin límite; una política de retención queda para después del MVP.
- El endurecimiento verifica que cada ruta que modifica algo deja su fila (feature 001, T16).

## Cómo revertir (S-8)

Migración que amplía el `CHECK` de `action` (por ejemplo, con `restore` y `password_reset`) y el enum en `packages/shared`.
