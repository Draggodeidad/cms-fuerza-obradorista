# Encargo T18 — reviewer

- Feature: 001-api-mvp
- ID: T18
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `949fd473901c33bb8e38e2668bd18182e4708e1d`
- Rama: `feat/001-t18-auth-audit`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T18`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T18**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T18-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T18.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T18-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm --filter @fo/server test -- auth && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
  - Opcional: copia temporal (fuera del repo) de `audit-coverage.test.ts` de T16 para comprobar sus casos de auth; bórrala después
- Checkpoint: `specs/001-api-mvp/checkpoints/T18-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `949fd47..HEAD` de `feat/001-t18-auth-audit` contra la tarjeta T18, la tarjeta **T18** (CA-18, ADR-0024) con el contrato de `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T16/packages/server/test/hardening/audit-coverage.test.ts` (~367–470), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. Fila `update` con el actor para `two-factor/enable` (`user`), confirmación con `verify-totp` con sesión (`user`), `two-factor/disable` (`user`), `change-password` (`user`) y `revoke-other-sessions` (`session`); `metadata.change` fijo; solo en 2xx.
2. Sin secretos, URI TOTP, códigos ni contraseñas en `metadata` ni en logs.
3. La confirmación de alta con sesión no se confunde con el segundo paso del login (que sigue siendo `login`/`login_failed`); un `verify-totp` fallido con sesión no genera `update`.
4. Un admin intentando desactivar su 2FA (prohibido, S-6) no deja `update`.
5. Sin cambios fuera de `src/auth/**`, `test/auth/**`, `docs/api/auth.md` y el checkpoint.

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
- Al terminar: `hc send t1y "T18 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T18-review.md"`.
