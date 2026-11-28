# Encargo T13 — reviewer

- Feature: 001-api-mvp
- ID: T13
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `fce9a64479fad56783dbf99f6921f0d56b822c27`
- Rama: `feat/001-t13-social`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T13`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T13**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T13-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T13.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T13-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm --filter @fo/server test -- social && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T13-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `fce9a64..HEAD` de `feat/001-t13-social` contra la tarjeta T13, **CA-15**, el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. Rutas solo admin: `GET · POST /api/admin/social-links`, `PATCH · DELETE /:id`, `PUT /order` (registrada antes de `/:id`); prueba de permisos sin sesión/editor/admin en cada ruta.
2. `platform` de lista cerrada igual al `CHECK` de `database.sql`; `url` solo `https://` (prueba `http://`, `javascript:`, `//x`, espacios, mayúsculas `HTTPS://`, credenciales `https://user:pass@`) → 400.
3. `visible` (ocultar) y orden; `order` exige exactamente los ids existentes (faltantes, extra, duplicados → 400) y es atómico.
4. Bitácora en crear, editar, ocultar, borrar y reordenar.
5. Coherencia con la lectura pública (T06): redes visibles en orden.
6. Alcance: `modules/social/{routes,service,repository}.ts`, `schemas/social.ts`, `test/social/**`, `docs/api/social.md`.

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
- Al terminar: `hc send t1y "T13 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T13-review.md"`.
