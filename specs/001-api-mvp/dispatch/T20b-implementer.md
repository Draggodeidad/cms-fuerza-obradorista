# Encargo T20b — implementer

- Feature: 001-api-mvp
- ID: T20b
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `fdfe03a`
- Rama: `feat/001-t20b-posts-audit`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T20b`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T20b — Notas y categorías en batch auditado**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, `docs/adr/0024-bitacora-append-only-escrita-por-servicios.md`, `plan.md` §Seguimiento 2026-11-28 (T20: inventario, API de auditoría, invariante crítico, guardas y límites con R2; Pruebas *Detalle CA-19*), `packages/server/src/modules/audit/service.ts` (`auditInsert`, ya integrada en T20a) y `packages/server/test/audit-atomic/audit.test.ts` como referencia
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T20b):
  - `packages/server/src/modules/posts/service.ts`
  - `packages/server/src/modules/posts/repository.ts`
  - `packages/server/src/modules/posts/categories.service.ts`
  - `packages/server/src/modules/posts/categories.repository.ts`
  - `packages/server/test/audit-atomic/posts.test.ts`
  - `packages/server/test/posts/**`, `packages/server/test/posts-state/**` (solo si una regresión necesita ajustarse sin relajarla; justifícalo)
  - `specs/001-api-mvp/checkpoints/T20b.md`
- Criterios de aceptación: **CA-19** (la parte del módulo), más los criterios de la tarjeta T20b.
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- audit-atomic/posts` → verde
  - `pnpm --filter @fo/server test -- posts` → verde (incluye posts-state)
  - `pnpm --filter @fo/server test` → verde
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T20b.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T20b**: `createPost`, `updatePost` (con el redirect de slug de una nota publicada en el mismo batch: INSERT condicional del redirect → UPDATE CAS RETURNING → auditoría adyacente), `transitionPost` (con el estado en la guarda), `deletePost` (DELETE RETURNING) y `renameCategory`. Conserva el reintento de slug generado y el mapeo `SLUG_TAKEN`: un fallo de auditoría no debe confundirse con una colisión ni disparar reintentos. El *trigger* debe revertir tanto el redirect como el UPDATE.

Reglas del diseño (todas de `plan.md` §Seguimiento):
- Un único `deps.db.batch([...])` por mutación lógica, con los *builders* del repositorio (sin `async`/`await` en esos constructores) y `auditInsert(deps, entry, { onlyIfChanged: true })` **justo después** de la sentencia decisiva. Sin DML intermedio entre ambas.
- El éxito o el error (409 `EDIT_CONFLICT`, `INVALID_TRANSITION`, 404) se decide con el RETURNING del mismo batch, nunca releyendo para auditar. Sin `waitUntil` ni `record` en estas funciones.
- Conserva las guardas SQL (`id + updatedAt`, estado) y la versión monótona. No las sustituyas por un SELECT seguido de un UPDATE incondicional.
- Tipos reales de Drizzle en las tuplas del batch; sin `any` ni *casts* indiscriminados. No importes el repositorio de `audit` ni el de otros módulos.
- Pruebas en `test/audit-atomic/<tu archivo>`: para **cada** función, un *trigger* temporal `BEFORE INSERT ON audit_log … RAISE(ABORT,'TEST_ONLY_audit_failure')` (borrado en `finally`), petición HTTP real con un actor permitido → 500 `INTERNAL_ERROR`, *snapshot* de D1 igual antes y después, y ningún evento nuevo. Además, una carrera forzada después de validar y antes del batch → el 409 que corresponda y cero eventos del perdedor. Prepara las sesiones y los *fixtures* **antes** del trigger. En el camino exitoso, comprueba la fila auditada (todos los campos, incluidos `action` y `entityType`).
- Las regresiones del módulo deben seguir en verde sin relajar sus aserciones.

## Instrucciones adicionales del coordinador
- T00 ya creó el lockfile: corre `pnpm install --frozen-lockfile` al empezar (store de pnpm compartido).
- Fuera de los archivos de tu alcance, **no edites** `package.json` (raíz ni de paquetes), `pnpm-lock.yaml`, `pnpm-workspace.yaml` ni configs fuera de tu alcance (`tsconfig*`, `eslint.config.*`, `wrangler*.jsonc`, `apps/web/**`, `scripts/check-architecture.mjs`…). Si los necesitas, marca bloqueo en tu checkpoint y avisa; el coordinador decide.
- No edites `docs/adr/**`, `PROYECTO.md`, `specs/**` (salvo tu checkpoint) ni archivos de otras tareas.
- Escribe el checkpoint **al iniciar** y después de cada avance verificable: rama, último commit, archivos sin commit, pruebas con resultado y hora (`scripts/sdd/now.sh`), bloqueo y siguiente acción concreta. Anota tu terminal (`echo $HC_TERMINAL_ID`) y el ID de sesión de Codex si lo ves.
- Commits locales acotados a tu alcance (Conventional Commits en español), identidad Git del usuario, **sin push y sin `Co-authored-by`**.
- No levantes servidores dev.
- Sin secretos en checkpoints, encargos ni commits; `.dev.vars` nunca se sube.
- Antes de avisar que terminaste, corre también `pnpm lint && pnpm typecheck` en tu worktree.
- Si `scripts/sdd/check.sh` aplica, usa la versión del worktree (ya corregida).

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t1y "T20b implementer <estado>: specs/001-api-mvp/checkpoints/T20b.md"`.
