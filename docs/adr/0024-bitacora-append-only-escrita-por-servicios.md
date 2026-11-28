# ADR-0024 — Bitácora de auditoría *append-only* escrita por los servicios

- Estado: aceptada (mapeo de acciones en supuesto, S-8)
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §7.3, §14; principio "seguro y auditable")
- Fuentes: `PROYECTO.md` §1, §7.3, §7.4, §14 (auditoría), §21 · `database.sql` §7 · constitución I.4 · spec 001 S-8, CA-19 · `MEMORY.md` 2026-11-28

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
- **Atomicidad (decisión del usuario, 2026-11-28, T20):** en los servicios propios (`media`, `posts`, categorías, `albums`, `social`, `settings`), la mutación y su fila de `audit_log` van en **un solo `db.batch`**, que en D1 es una transacción y una sola ida y vuelta. Si falla la auditoría, no se guarda el cambio, y si la mutación no afecta filas (por ejemplo, un conflicto de `updatedAt`), no queda fila. La bitácora de los servicios **no** se escribe con `ctx.waitUntil`.
- **Riesgo aceptado:** lo que ocurre dentro de Better Auth no puede entrar en ese batch. Son el login, `login_failed`, el cierre de sesión, el 2FA y el cambio de contraseña (`auth/handler.ts`, `auth/better-auth.ts`), y las llamadas de `users` a la API interna de Better Auth: crear, cambiar el rol, bloquear, desbloquear y restablecer la contraseña. Allí la fila se escribe en la misma petición, después de la acción. Si esa escritura falla, la acción ya quedó hecha y la fila no. Lo que queda es el log JSON de la petición (ADR-0027), con su `requestId`. Reabrir o ampliar estos flujos no cambia el riesgo; solo lo cambiaría reescribirlos fuera de Better Auth.
- Los objetos de R2 no son transaccionales: el batch solo garantiza la parte de D1. El orden respecto a R2 de cada operación de medios está en el plan 001 (§Seguimiento).
- *(Supuesto S-8)* Se usa el `CHECK` existente:
  - restaurar → `update` con `metadata.transition = "restore"`;
  - restablecer contraseña → `update` sobre `user` con `metadata.change = "password_reset"`.
- La lectura es solo para admin, paginada y con filtros (`GET /api/admin/audit-log`).

## Alternativas descartadas

- **Bitácora "dispara y olvida" con `ctx.waitUntil`** (redacción anterior de `PROYECTO.md` §7.4): un fallo deja el cambio sin rastro. En una cuenta robada que publica algo falso (§21), la bitácora es el único rastro.

- **Triggers en la BD:** D1 no tiene el contexto del usuario, y `database.sql` evita triggers por diseño.
- **Solo logs de Workers:** no se pueden consultar desde el panel y su retención es limitada.

## Consecuencias

- La tabla crece sin límite; una política de retención queda para después del MVP.
- El endurecimiento verifica que cada ruta que modifica algo deja su fila (feature 001, T16).

## Cómo revertir (S-8)

Migración que amplía el `CHECK` de `action` (por ejemplo, con `restore` y `password_reset`) y el enum en `packages/shared`.
