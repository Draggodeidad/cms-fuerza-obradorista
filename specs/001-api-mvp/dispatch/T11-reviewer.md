# Encargo T11 — reviewer

- Feature: 001-api-mvp
- ID: T11
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `6597e3bc391012496e1a1b69f73dc13ce4373fac`
- Rama: `feat/001-t11-posts-state`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T11`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T11**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T11-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T11.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T11-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm --filter @fo/server test -- posts && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T11-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `6597e3b..HEAD` de `feat/001-t11-posts-state` contra la tarjeta T11, **CA-13** — **re-revisión acotada** del H1 de la primera revisión (`/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/checkpoints/T11-review-r1.md`) y del límite de slug 200 pedido por el coordinador; céntrate en `git diff a089031..HEAD` (commits `40403c5`, `995151f`, `6afd671`), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. H1: al publicar se regenera `contentHtml` con los medios validados y se guarda en el mismo UPDATE condicionado; repite tu sonda (alt vacío → 400 → corregir alt → publicar → HTML admin y `getPostBySlug` con el alt nuevo), incluidas imágenes anidadas.
2. Slug ≤ 200: explícito de 201 → 400 (POST y PATCH); generado truncado sin guiones finales y con sufijo dentro de 200; nota publicada con slug de 200 legible por `getPostBySlug`; `docs/api/posts.md` dice 200.
3. Las pruebas de T10 (`test/posts/**`) siguen en verde sin haberse editado.
4. Sin cambios fuera de `modules/posts/**` (rutas/servicio/repositorio), `schemas/posts.ts`, `test/posts-state/**`, `docs/api/posts.md` y el checkpoint.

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
- Al terminar: `hc send t1y "T11 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T11-review.md"`.
