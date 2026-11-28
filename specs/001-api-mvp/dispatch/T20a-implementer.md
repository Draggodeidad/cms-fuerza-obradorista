# Encargo T20a — implementer

- Feature: 001-api-mvp
- ID: T20a
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `304e7a4`
- Rama: `feat/001-t20a-audit-builders`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T20a`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T20a — Builders de auditoría**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, `docs/adr/0024-bitacora-append-only-escrita-por-servicios.md` (versión del 2026-11-28), `plan.md` §Seguimiento 2026-11-28 (T20: API de auditoría, evidencia experimental, invariante crítico), `checkpoints/PLAN2.md`
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T20a):
  - `packages/server/src/modules/audit/service.ts`
  - `packages/server/src/modules/audit/repository.ts`
  - `packages/server/test/audit-atomic/audit.test.ts`
  - `packages/server/test/core/services.test.ts` (solo si cambia el contrato interno de `record`)
  - `docs/api/audit.md`
  - `specs/001-api-mvp/checkpoints/T20a.md`
- Criterios de aceptación: **CA-19** (la parte de T20a: la API de auditoría y sus pruebas permanentes), más los criterios de la tarjeta T20a.
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- audit-atomic` → verde
  - `pnpm --filter @fo/server test` → verde (sin regresiones en auth/users/módulos que siguen usando `record`)
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T20a.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T20a** de `tasks.md` con el diseño de `plan.md` §Seguimiento 2026-11-28 (apartado *T20: API de auditoría y composición del batch*).

- `auditInsert(deps, entry, options?)` en `modules/audit/service.ts`: síncrona, no ejecuta SQL y devuelve un *builder* Drizzle que acepta `deps.db.batch`. Sin `any` ni *casts* indiscriminados; tipa con los tipos reales de Drizzle.
- `options.onlyIfChanged`: variante `INSERT INTO audit_log (...) SELECT <valores parametrizados> WHERE changes() > 0`, construida en `audit/repository.ts`. Conserva las conversiones de fecha y JSON que hace hoy `record`.
- `record(deps, entry)` se conserva con el mismo contrato (`await` de la variante incondicional), para auth/users.
- `test/audit-atomic/audit.test.ts`: traslada los casos del spike de PLAN2 (`/tmp/fo-plan2-d1/batch.test.ts`, si sigue ahí; si no, según la descripción del plan) a pruebas permanentes sobre D1 de Miniflare con tablas reales (`post`/`social_link`… o las que convenga, siempre del esquema). Casos: UPDATE ganador + auditoría; cero filas → sin fila (incluso después de otro INSERT exitoso en el batch); DELETE auditado; *trigger* temporal `BEFORE INSERT ON audit_log … RAISE(ABORT,'TEST_ONLY_audit_failure')` que revierte todo el batch (borra el trigger en `finally`); DML intermedio que demuestra el falso positivo (documenta el invariante); carrera tipo último admin con un solo ganador y una sola fila.
- `docs/api/audit.md`: atomicidad en los servicios (`db.batch`) y el límite con Better Auth/`users` (riesgo aceptado, ADR-0024).

No cambies todavía ningún servicio de dominio (eso es T20b–T20e).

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
- Al terminar o bloquearte: `hc send t1y "T20a implementer <estado>: specs/001-api-mvp/checkpoints/T20a.md"`.
