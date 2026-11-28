# Encargo T19 — reviewer

- Feature: 001-api-mvp
- ID: T19
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `949fd473901c33bb8e38e2668bd18182e4708e1d`
- Rama: `feat/001-t19-users-race`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T19`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T19**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T19-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T19.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T19-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm --filter @fo/server test -- users && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T19-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `949fd47..HEAD` de `feat/001-t19-users-race` contra la tarjeta T19, la tarjeta **T19** (CA-10 en concurrencia), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. La carrera usa dos `asAdmin()` con 2FA y peticiones HTTP, ambas autorizadas, sincronizadas antes del UPDATE protegido; exige exactamente un 2xx y un 409 `LAST_ADMIN`, y deja ≥ 1 admin activo, para rol **y** para bloqueo.
2. La instrumentación vive solo en la prueba (sin cambios de producción) y no altera el SQL del guard; el control negativo descrito en el checkpoint es creíble.
3. Lo que se quitó de `users.test.ts` no reduce otra cobertura de CA-10.
4. Alcance: solo `packages/server/test/users/**` y el checkpoint.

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
- Al terminar: `hc send t1y "T19 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T19-review.md"`.
