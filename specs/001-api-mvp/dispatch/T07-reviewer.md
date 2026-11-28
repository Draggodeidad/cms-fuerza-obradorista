# Encargo T07 — reviewer

- Feature: 001-api-mvp
- ID: T07
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `f626b8b2b1ae8887dc91336ce269396d2726a6e7`
- Rama: `feat/001-t07-ci`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T07`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T07**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T07-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T07.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T07-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
  - YAML válido (`python3 -c 'import yaml; yaml.safe_load(open(".github/workflows/ci.yml"))'`)
  - `pnpm audit --prod --audit-level high` → **falla conocida** por GHSA-3r8g-jcqq-3p5j (`@sveltejs/kit` 2.70.4); el coordinador la asignó a la tarea T17. No es hallazgo de T07 salvo que el workflow no ejecute la auditoría.
- Checkpoint: `specs/001-api-mvp/checkpoints/T07-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `f626b8b..HEAD` de `feat/001-t07-ci` contra la tarjeta T07, **CA-9**, el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. Disparadores: `pull_request` y `push` a `main`.
2. `permissions: contents: read`; sin secretos (`secrets.*`), sin pasos de despliegue (`wrangler deploy`, etc.).
3. pnpm desde `packageManager` y Node desde `.nvmrc`; `pnpm install --frozen-lockfile`.
4. Pasos en orden: lint, typecheck, test, build, `pnpm audit --prod --audit-level high`.
5. Acciones fijadas a versiones mayores existentes y estables (verifica que `actions/checkout@v7`, `pnpm/action-setup@v6` y `actions/setup-node@v7` existen; si no puedes verificar por red, dilo).
6. `concurrency` con cancelación de ejecuciones viejas.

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
- Al terminar: `hc send t1y "T07 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T07-review.md"`.
