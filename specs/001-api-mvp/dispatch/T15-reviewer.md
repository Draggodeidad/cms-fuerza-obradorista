# Encargo T15 — reviewer

- Feature: 001-api-mvp
- ID: T15
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `8e455140d2dc2a91aaf9428bfd0f76260a950da5`
- Rama: `feat/001-t15-audit-read`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T15`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T15**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T15-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T15.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T15-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm --filter @fo/server test -- audit && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T15-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `8e45514..HEAD` de `feat/001-t15-audit-read` contra la tarjeta T15, **CA-17** (ADR-0024), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. `GET /api/admin/audit-log` solo admin; prueba de permisos sin sesión/editor/admin.
2. Filtros `userId`, `action`, `entityType`, `entityId`, `from`, `to` validados con Zod (enums de `@fo/shared/enums`, fechas ISO, `from` ≤ `to`); paginación ≤ 50; orden más reciente primero (con desempate estable).
3. `metadata` devuelta como objeto JSON (y si una fila tuviera JSON inválido, no rompe la respuesta).
4. No existe ninguna ruta que modifique o borre `audit_log` (prueba con `POST`/`PATCH`/`PUT`/`DELETE`).
5. `record` de T04 sin cambios de firma ni comportamiento.
6. Sin datos sensibles expuestos (la respuesta no incluye secretos; IP visible solo para admin, valora si está bien).
7. Alcance: `modules/audit/routes.ts`, lectura nueva en `audit/{service,repository}.ts`, `schemas/audit.ts`, `test/audit/**`, `docs/api/audit.md`.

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
- Al terminar: `hc send t1y "T15 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T15-review.md"`.
