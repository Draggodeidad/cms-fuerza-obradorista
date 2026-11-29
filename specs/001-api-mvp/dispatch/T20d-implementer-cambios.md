# Encargo T20d — implementer (cambios tras la revisión)

- Feature: 001-api-mvp
- ID: T20d
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `fdfe03a` (punta actual de tu rama: `23aa88e`)
- Rama: `feat/001-t20d-media-audit`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T20d`
- Documentos (solo lectura): encargo original `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T20d-implementer.md`, tu checkpoint `specs/001-api-mvp/checkpoints/T20d.md`, la revisión `specs/001-api-mvp/checkpoints/T20d-review.md` (sin seguimiento en git; **no la borres ni la edites**), `docs/adr/0027-observabilidad-con-logs-json.md`
- Alcance de edición (únicos archivos permitidos): los del encargo original **más**, solo para H2:
  - `packages/server/src/http/logger.ts`
  - `packages/server/src/env.ts` (solo un campo opcional nuevo en `Deps`)
  - `packages/server/src/http/dependencies.ts` (solo para rellenar ese campo)
  - `packages/server/test/core/**` (solo si una prueba del logger lo necesita)
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- audit-atomic/media` y `-- media` → verde
  - `pnpm --filter @fo/server test -- core` → verde
  - `pnpm --filter @fo/server test` → verde; `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T20d.md` (actualízalo; estado `en-curso` → `hecho`)
- Coordinador: terminal `t1y`

## Tarea

El coordinador verificó y confirmó estos dos hallazgos menores de la revisión. Corrígelos:

- **H1** · `test/audit-atomic/media.test.ts:202`, `docs/api/media.md`: agrega una prueba permanente para el `PATCH` cuyo medio se borra **después** de `find` y antes del batch (barrera que ejecuta `deleteMedia` del admin). Debe dar 409 `EDIT_CONFLICT`, sin evento del perdedor y solo con el evento DELETE del ganador. Documenta la distinción: 404 si el medio ya no existe al leer, 409 si desaparece o cambia después de una lectura válida.
- **H2** · `media/service.ts:119`: el servicio escribe con `console.error`, y ADR-0027 reserva la consola al logger de `src/http/`. Exporta desde `src/http/logger.ts` un helper pequeño, por ejemplo `logEvent(deps, event, fields)`, que emita una línea JSON con `requestId` cuando exista. Añade a `Deps` un campo opcional `requestId?: string`, rellenado en `http/dependencies.ts` desde `c.var.requestId`. Úsalo en la compensación fallida de `uploadMedia`. Nunca serialices el error de R2: solo `event`, `entityId`, `requestId` y `error: { code: 'INTERNAL_ERROR' }`. Ajusta la prueba existente (`media.test.ts:309`) para comprobar el `requestId`. `rg -n 'console\.' packages/server/src` debe mostrar solo `http/logger.ts`.

Si, para rellenar `requestId`, tuvieras que tocar algo fuera de esos archivos, márcalo como bloqueo y avisa. Haz commits acotados (`fix(media): …`, `test(media): …`), sin push y sin `Co-authored-by`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t1y "T20d implementer <estado>: specs/001-api-mvp/checkpoints/T20d.md"`.
