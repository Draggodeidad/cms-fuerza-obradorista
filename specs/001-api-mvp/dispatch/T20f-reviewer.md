# Encargo T20f — reviewer

- Feature: 001-api-mvp
- ID: T20f
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `c748a4e`
- Rama: `feat/001-t20f-audit-coverage`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T20f`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T20f**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T20f-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T20f.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T20f-review.md`
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- hardening` → verde
  - `pnpm --filter @fo/server test -- audit-atomic` → verde
  - `pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T20f-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `c748a4e..HEAD` de `feat/001-t20f-audit-coverage` contra la tarjeta T20f, CA-19 (cierre transversal), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. **Alcance:** solo `test/hardening/audit-coverage.test.ts`, `test/audit-atomic/{audit,posts}.test.ts`, `docs/api/audit.md` y el checkpoint; ningún cambio en `packages/server/src/**`.
2. **Inventario robusto:** la comprobación nueva de `audit-coverage.test.ts` debe fallar de verdad si (a) una función de servicio mutadora de posts/albums/media/social/settings vuelve a usar `record(` o `waitUntil`, (b) aparece una mutación nueva sin caso de rollback por trigger en `test/audit-atomic/**`, o (c) se pierde una llamada `record` en auth/users. Haz **una prueba negativa** temporal (edita un archivo y revierte; deja el árbol limpio) para cada uno de los tres casos y anota el resultado. Señala si depende de detalles frágiles (nombres de tests, regex sobre el código) que puedan dar falsos verdes.
3. **Completitud:** contrasta la tabla del test con el inventario de `plan.md` §T20 (incluidas las 8 acciones de álbumes, la subida, el PATCH y el borrado de medios, y el reorder) y con `grep -n 'db.batch' packages/server/src/modules`.
4. **H1 de T20a y H1 de T20b:** cerrados como pide la tarjeta; el caso `state` sigue probando la guarda de estado (409/`INVALID_TRANSITION`) sin cambiar `updatedAt`.
5. **`docs/api/audit.md`:** coincide con el código y ADR-0024 (batch, orden con R2, riesgo aceptado de Better Auth y `users`); no promete comportamiento que no exista.

Revisión general obligatoria: alcance (solo archivos de la tarjeta + su checkpoint); capas
`routes → service → repository → db` y ningún módulo importa el repository de otro; Zod en toda
entrada; `requireRole` en cada `/api/admin/*` y prueba de permisos sin sesión / editor / admin
cuando la tarea crea endpoints; TypeScript estricto sin `any`; secretos fuera de código, logs,
checkpoints y commits; Conventional Commits con identidad del usuario y sin `Co-authored-by`.

Cada hallazgo con severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla, cómo
reproducirlo y corrección sugerida. Sin hallazgos inventados; si no puedes verificar algo, dilo.
Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar y al terminar.
- Sin subagentes, sin push, sin commits, sin editar nada salvo tu checkpoint. No levantes servidores dev. Deja `git status` limpio salvo tu checkpoint.
- Al terminar: `hc send t1y "T20f reviewer <veredicto>: specs/001-api-mvp/checkpoints/T20f-review.md"`.
