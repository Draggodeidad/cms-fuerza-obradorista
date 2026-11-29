# Encargo T20f — implementer

- Feature: 001-api-mvp
- ID: T20f
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `c748a4e`
- Rama: `feat/001-t20f-audit-coverage`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T20f`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T20f — Cobertura transversal y cierre de CA-19**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, `docs/adr/0024-bitacora-append-only-escrita-por-servicios.md`, `plan.md` §Seguimiento 2026-11-28 (T20: inventario y API de auditoría; *Pruebas previstas por criterio* y *Detalle CA-19*), las pruebas ya integradas `packages/server/test/audit-atomic/*.test.ts` (patrón de trigger y snapshots) y los informes de revisión `specs/001-api-mvp/checkpoints/T20a-review.md` y `T20b-review.md` (H1 de cada uno)
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T20f):
  - `packages/server/test/hardening/audit-coverage.test.ts` (ya existe desde T16: amplíalo, no lo reescribas)
  - `packages/server/test/audit-atomic/audit.test.ts` (solo H1 de T20a)
  - `packages/server/test/audit-atomic/posts.test.ts` (solo H1 de T20b)
  - `docs/api/audit.md`
  - `specs/001-api-mvp/checkpoints/T20f.md`
- Criterios de aceptación: **CA-19** (cierre transversal), más los criterios de la tarjeta T20f.
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- hardening` → verde
  - `pnpm --filter @fo/server test -- audit-atomic` → verde
  - `pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T20f.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T20f** (cierre de CA-19). T20a–T20e ya están integradas en la base: no reabras archivos de dominio (`packages/server/src/**`). Si encuentras un hueco en el código, **no lo corrijas**: anótalo como bloqueo en tu checkpoint con archivo:línea y avisa.

1. **Inventario verificable.** En `test/hardening/audit-coverage.test.ts`, agrega una comprobación que recorra las funciones de servicio que mutan (posts, albums, media, social, settings) y garantice que ninguna usa `record(` ni `waitUntil` para auditar, y que cada una tiene al menos un caso de rollback por trigger en `test/audit-atomic/*.test.ts` (p. ej. una tabla explícita *función → archivo de prueba → nombre del caso* contrastada con el código fuente y con los títulos de los tests). La tabla debe fallar si aparece una mutación nueva sin cobertura. Elige el mecanismo más robusto que no dependa de detalles frágiles; justifícalo en el checkpoint.
2. **Fuera del batch (riesgo aceptado, ADR-0024).** Comprueba que `auth/handler.ts`, `auth/better-auth.ts` y `modules/users/service.ts` siguen auditando con `record` (que no se perdió ninguna llamada) y que son los únicos llamadores de `record` en `src/**`.
3. **H1 de T20a:** la prueba ganadora de `test/audit-atomic/audit.test.ts` (~línea 105) debe comparar también `action` y `entityType` de la fila auditada.
4. **H1 de T20b:** el caso `state` de `test/audit-atomic/posts.test.ts` (~línea 449) cambia `updatedAt` por el `$onUpdate` del esquema (`packages/db/src/schema/posts.ts:63`); fija `updatedAt: row.updatedAt` en la carrera para aislar la guarda de estado, y comprueba que el caso sigue dando el 409 esperado sin fila de auditoría.
5. **`docs/api/audit.md`:** cierra la sección de atomicidad: qué acciones van en el mismo `db.batch` que la mutación, el orden con R2 en medios (subida: R2 → batch con compensación; borrado: R2 → batch), y la lista de acciones fuera del batch (Better Auth y `users`) como riesgo aceptado según ADR-0024. Sin prometer comportamiento que el código no tenga; cita las pruebas.
6. Corre la suite completa y deja el árbol limpio salvo tu alcance.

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
- Al terminar o bloquearte: `hc send t1y "T20f implementer <estado>: specs/001-api-mvp/checkpoints/T20f.md"`.
