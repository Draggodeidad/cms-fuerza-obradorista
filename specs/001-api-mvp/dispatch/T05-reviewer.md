# Encargo T05 — reviewer

- Feature: 001-api-mvp
- ID: T05
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `35b6795fba87a864437209c29de36ac2cbc9a86d`
- Rama: `feat/001-t05-auth`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T05`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T05**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T05-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T05.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T05-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm --filter @fo/server test -- auth && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T05-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `35b6795..HEAD` de `feat/001-t05-auth` contra la tarjeta T05, **CA-6** — **re-revisión acotada** del hallazgo H1 de la primera revisión (`/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/checkpoints/T05-review-r1.md`). El resto del diff ya se revisó; céntrate en `git diff 19ad41e..HEAD` (commits `9bc0a8c`, `96330b5`), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. H1: los rechazos de `two-factor/verify-totp` y `verify-backup-code` en un login pendiente (incluido 429 del limitador) escriben `login_failed` con el usuario/correo del desafío cuando existe; `metadata` sin códigos, cookies ni tokens.
2. La resolución del desafío (`getSignedCookie` + `findVerificationValue` + `findUserById`) no tiene efectos secundarios (no consume ni alarga el desafío) y no abre una vía de enumeración ni de errores 500 con cookies manipuladas o caducadas.
3. El alta de 2FA con sesión iniciada no se registra como `login_failed` (`!c.var.user`).
4. Las regresiones nuevas fallarían con el código anterior y siguen sin registrar `login` en el desafío pendiente.
5. Sin cambios fuera de `src/auth/handler.ts`, `test/auth/**`, `docs/api/auth.md` y el checkpoint.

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
- Al terminar: `hc send t1y "T05 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T05-review.md"`.
