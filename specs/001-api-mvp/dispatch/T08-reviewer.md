# Encargo T08 — reviewer

- Feature: 001-api-mvp
- ID: T08
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `9f073d10da84c55857ef0cb89f93fd4f30efeeb9`
- Rama: `feat/001-t08-users`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T08`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T08**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T08-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T08.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T08-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm --filter @fo/server test -- users && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T08-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `9f073d1..HEAD` de `feat/001-t08-users` contra la tarjeta T08, **CA-10** (S-2, S-8; ADR-0015; constitución III, IV.2), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. Rutas y roles de la spec: todas solo admin; prueba de permisos sin sesión/editor/admin en cada ruta.
2. Usa la API interna de Better Auth por petición (no `/api/auth/admin/*`, que sigue bloqueado); sin instancia de módulo.
3. Último admin activo: quitar el rol o bloquear al último → 409 `LAST_ADMIN`, también con dos peticiones concurrentes (valora la "defensa SQL" del implementer); cuenta propia (rol o bloqueo) → 403 `SELF_ACTION_FORBIDDEN`.
4. Crear: contraseña temporal ≥ 12, `mustChangePassword = 1`; restablecer: nueva temporal, `mustChangePassword = 1` y sesiones revocadas; bloquear revoca sesiones (la cookie previa deja de valer); desbloquear.
5. DTO sin hash, secretos 2FA ni tokens; listado con `q`, `role`, `banned` y paginación ≤ 50.
6. Bitácora `create`, `role_change`, `ban`, `unban`, `update` con `metadata.change = "password_reset"`; nunca contraseñas en `metadata` ni en logs.
7. Capas: rutas → servicio → repositorio; sin importar repositorios ajenos ni editar `src/auth/**`.
8. Alcance: `modules/users/**`, `schemas/users.ts`, `test/users/**`, `docs/api/users.md`.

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
- Al terminar: `hc send t1y "T08 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T08-review.md"`.
