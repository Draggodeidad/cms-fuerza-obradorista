# Encargo T12 — reviewer

- Feature: 001-api-mvp
- ID: T12
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `6597e3bc391012496e1a1b69f73dc13ce4373fac`
- Rama: `feat/001-t12-albums`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T12`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T12**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T12-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T12.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T12-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm --filter @fo/server test -- albums && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T12-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `6597e3b..HEAD` de `feat/001-t12-albums` contra la tarjeta T12, **CA-14** — **re-revisión acotada** del hallazgo 1 de la primera revisión (`/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/checkpoints/T12-review-r1.md`); céntrate en `git diff 331bc68..HEAD` (commits `dace247`, `f7b8cd5`), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. Slug de álbum ≤ **200** (decisión del coordinador, igual que `publicSlugSchema`): explícito de 201 → 400; generado truncado sin guiones finales; con sufijo `-N` sigue ≤ 200 y único; un álbum publicado con slug de 200 se lee con `getAlbumBySlug`.
2. Repite tu sonda de la primera revisión (201 caracteres; dos títulos de 300).
3. `docs/api/albums.md` dice 200.
4. Sin cambios fuera de `service.ts`, `schemas/albums.ts`, `test/albums/**`, `docs/api/albums.md` y el checkpoint.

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
- Al terminar: `hc send t1y "T12 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T12-review.md"`.
