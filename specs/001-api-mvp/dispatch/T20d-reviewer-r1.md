# Encargo T20d — reviewer (re-revisión r1)

- Feature: 001-api-mvp
- ID: T20d
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `23aa88e` (la revisión anterior cubrió `fdfe03a..23aa88e`)
- Rama: `feat/001-t20d-media-audit`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T20d`
- Documentos (solo lectura): revisión anterior `specs/001-api-mvp/checkpoints/T20d-review.md` (H1, H2), encargo de cambios `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T20d-implementer-cambios.md`, checkpoint `specs/001-api-mvp/checkpoints/T20d.md`, `docs/adr/0027-observabilidad-con-logs-json.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T20d-review-r1.md`
- Pruebas esperadas: `pnpm --filter @fo/server test -- audit-atomic/media`, `-- media`, `-- core`, `pnpm --filter @fo/server test`, `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T20d-review-r1.md` (plantilla `specs/_templates/checkpoint-worker.md` + *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa solo el diff `23aa88e..HEAD` (commits `ad0f11b` y `5f0a542`) y confirma si H1 y H2 quedaron resueltos:

1. **H1:** hay una prueba permanente del PATCH con un borrado concurrente después de `find` (409 `EDIT_CONFLICT`, sin evento del perdedor, solo el DELETE del ganador), y `docs/api/media.md` explica la diferencia entre 404 y 409.
2. **H2:** `logEvent` en `src/http/logger.ts` emite JSON con campos explícitos y `requestId`, sin serializar errores. `Deps.requestId` es opcional y se rellena en `http/dependencies.ts`. `rg -n 'console\.' packages/server/src` → solo `http/logger.ts`. ¿Que un servicio importe `http/logger` respeta `scripts/check-architecture.mjs` y las capas (igual que ya importa `http/errors`)? La prueba de logs sin secretos de CA-5/CA-18 sigue en verde.
3. Sin regresiones ni cambios fuera del alcance ampliado (`env.ts`: solo el campo; `dependencies.ts`: solo rellenarlo).

Cada hallazgo con severidad, archivo:línea, reproducción y corrección. Veredicto: `aprobado` | `cambios`. No toques `T20d-review.md`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Sin subagentes, sin push, sin commits, sin editar nada salvo tu checkpoint. No levantes servidores dev.
- Al terminar: `hc send t1y "T20d reviewer r1 <veredicto>: specs/001-api-mvp/checkpoints/T20d-review-r1.md"`.
