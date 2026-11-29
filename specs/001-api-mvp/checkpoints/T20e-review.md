# T20e — Checkpoint de reviewer

- Fecha: 2026-11-28 18:24 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T20e
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t20e-social-settings-audit`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T20e`
- Commit base: `967dd27`
- Último commit: `cf5219ed0b79a9078c1b54cb280487f598f917ac`
- Terminal Herdr: `t4c`; coordinador `t1y` · Sesión Codex: `01a224ad-ccd5-7331-ac90-2a4cd86530e5`

## Avance
- [x] Encargo, AGENTS.md, referencia reviewer, constitución, flujo SDD y catálogo ADR leídos.
- [x] Worktree y rama verificados; estado inicial limpio; Concord registrado sin solapamientos.
- [x] Revisados alcance y autorías de ambos commits, código de cinco operaciones, tarjeta T20e, CA-19, plan y ADR aplicables (0003, 0007, 0008, 0014, 0016, 0018, 0019, 0024, 0027 y 0028).
- [x] Instalación congelada y todas las pruebas del encargo verdes.
- [x] Hallazgos y veredicto registrados; Concord cerrado y coordinador `t1y` notificado por `hc send` (resultado `started:true`).

## Archivos pendientes (sin commit)
- `specs/001-api-mvp/checkpoints/T20e-review.md`: checkpoint del reviewer; único archivo editable.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd`, `git rev-parse --abbrev-ref HEAD`, `git status --short` | Coinciden con encargo; estado inicial limpio | 18:21 CST |
| `pnpm install --frozen-lockfile` | Verde; dependencias al día, lockfile sin cambios | 18:22 CST |
| `pnpm --filter @fo/server test -- audit-atomic/social-settings` | Verde: 17/17 pruebas, 1 archivo | 18:22 CST |
| `pnpm --filter @fo/server test -- social` | Verde: 45/45 pruebas, 2 archivos (incluye atomicidad) | 18:23 CST |
| `pnpm lint && pnpm typecheck` | Verde; arquitectura y formato correctos; Svelte sin errores ni advertencias | 18:23 CST |
| `git diff --check 967dd27..HEAD` | Verde | 18:23 CST |
| `pnpm --filter @fo/server test -- settings` | Verde: 29/29 pruebas, 2 archivos (incluye atomicidad) | 18:23 CST |
| `scripts/sdd/check.sh` | Verde: estructura SDD completa | 18:23 CST |
| `pnpm --filter @fo/server test` | Verde: 1033/1033 pruebas, 24 archivos; incluye hardening | 18:24 CST |
| `git status --short` | Únicamente `?? specs/001-api-mvp/checkpoints/T20e-review.md`; sin código modificado | 18:24 CST |

## Bloqueo
ninguno

## Siguiente acción
Coordinador: verificar este checkpoint y los commits `1084610` y `cf5219e`; integrar `967dd27..feat/001-t20e-social-settings-audit` en serie según el flujo SDD. Aviso `T20e reviewer aprobado` enviado a `t1y`.

## Hallazgos
Ninguno. No se encontraron defectos bloqueantes ni menores en el diff revisado.

## Evidencia de revisión
- Alcance: 7 archivos dentro del encargo implementer (4 de producción, 2 de pruebas y su checkpoint); ambos commits Conventional Commits, autor/committer `Draggodeidad <antonioimanol7@gmail.com>`, sin `Co-authored-by`.
- Cinco mutaciones con un solo `db.batch([mutation, auditInsert(..., { onlyIfChanged: true })])`, sin DML intermedio, `record` ni `waitUntil`; resultados de CRUD y CAS consumidos desde RETURNING del batch.
- `social/repository.ts:55`: builder síncrono UPDATE FROM `json_each(?) AS ordering`, lista completa en un parámetro JSON (otro parámetro para fecha), `CAST(ordering.key AS INTEGER)` y WHERE `social_link.id = ordering.value`. La prueba con 110 IDs verifica dos parámetros y orden final completo.
- La validez de UPDATE FROM y el índice de `json_each` se contrastaron con [SQLite UPDATE](https://www.sqlite.org/lang_update.html#update_from) y [SQLite JSON](https://www.sqlite.org/json1.html#jeach). [D1 SQL](https://developers.cloudflare.com/d1/sql-api/sql-statements/) documenta el motor SQLite y soporte JSON; [D1 batch](https://developers.cloudflare.com/d1/worker-api/d1-database/#batch) documenta ejecución secuencial y rollback. La suite ejecuta el SQL real con Drizzle y D1 de Miniflare; no se verificó D1 remoto.
- Reorder vacío: validación de lista completa conservada; colección vacía devuelve `{ ids: [] }` sin builder ni auditoría, incluso con trigger abortivo. La regresión modificada sigue la decisión explícita del plan. Búsqueda de todos los casos en `test/hardening/**`: solo audit-coverage usa un reorder exitoso con `[social.id]`; ninguna prueba esperaba auditoría por lista vacía.
- Carreras de reorder tras validar: todos borrados → 200 y cero eventos nuevos; borrado parcial → restantes conservan el índice de la lista original y un evento global con `entityId=null`, `metadata.change="order"` e `ids` originales. El riesgo existente de crear/borrar redes entre validación y escritura está aceptado por el plan; no es CAS de colección.
- `settings`: render de ambos documentos antes de construir el batch, guarda `id=1 AND updated_at=expected`, versión `max(now, anterior+1ms)`; ganador HTTP intercalado provoca 409 `EDIT_CONFLICT` del perdedor sin cambios ni evento adicional.
- Cinco casos de fallo de auditoría vía HTTP: 500 `INTERNAL_ERROR`, snapshot idéntico de redes, ajustes, medios y bitácora; reorder conserva todos los órdenes. Triggers se eliminan en `finally`; sesiones y fixtures se crean antes de instalarlos. Éxitos verifican todos los campos de auditoría.
- Repositorios con builders síncronos y tipos inferidos de Drizzle; sin `any` ni casts nuevos de producción ni imports de repositorios ajenos. Rutas existentes con Zod y `requireRole('admin')`; regresiones cubren anónimo/editor/admin y admin sin 2FA. No hay endpoints nuevos ni secretos añadidos al diff.

## Veredicto
**aprobado**. Cumple la tarjeta T20e y CA-19 para redes y ajustes, el plan y la constitución. Instalación congelada, atomicidad, regresiones, suite completa, lint y typecheck verdes. Único archivo creado por esta revisión: este checkpoint, sin commits ni push.
