# Encargo T15 — implementer (cambios tras revisión)

- Feature: 001-api-mvp
- ID: T15
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `8e455140d2dc2a91aaf9428bfd0f76260a950da5` (la rama ya tiene sus commits hasta `84a7d3c`)
- Rama: `feat/001-t15-audit-read`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T15`
- Documentos (solo lectura): encargo original `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T15-implementer.md`, revisión `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/checkpoints/T15-review-r1.md`, tu checkpoint `specs/001-api-mvp/checkpoints/T15.md`
- Alcance de edición: el mismo del encargo original (`modules/audit/routes.ts`, funciones de lectura en `modules/audit/{service,repository}.ts` (sin cambiar `record`), `packages/shared/src/schemas/audit.ts`, `test/audit/**`, `docs/api/audit.md` y tu checkpoint)
- Pruebas esperadas: `pnpm --filter @fo/server test -- audit && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T15.md` (añade *Cambios tras revisión*)
- Coordinador: terminal `t1y`

## Tarea

Corrige el hallazgo **H1 (bloqueante, confirmado por el coordinador)**: en `modules/audit/service.ts` (~línea 56) `JSON.parse` + `auditMetadataSchema.parse` sin recuperación por fila: una fila con `metadata` mal formada (`"{"`) o que no sea objeto (`"[]"`) convierte toda la página en 500. Decodifica por fila con captura de error y `safeParse`; si no es un objeto JSON válido devuelve `metadata: null` (documenta el comportamiento en `docs/api/audit.md`) y conserva la fila y el resto de la página. Regresiones en `test/audit/**` contra D1: una página con una fila válida + una con `"{"` + una con `"[]"` → 200 con las tres filas. No cambies `record`.

## Instrucciones adicionales del coordinador
- `pnpm install --frozen-lockfile` al empezar. No edites `package.json`, lockfile ni nada fuera del alcance.
- Checkpoint al iniciar y tras cada avance verificable. Commit local acotado (`fix(...): …`), identidad del usuario, sin push y sin `Co-authored-by`. Sin servidores dev.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol. Sin subagentes, sin push.
- Al terminar o bloquearte: `hc send t1y "T15 implementer <estado>: specs/001-api-mvp/checkpoints/T15.md"`.
