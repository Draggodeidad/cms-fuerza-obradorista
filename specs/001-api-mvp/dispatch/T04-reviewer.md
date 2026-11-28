# Encargo T04 — reviewer

- Feature: 001-api-mvp
- ID: T04
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `5b64a7c9689b921a94913783d9f923e91d694c22`
- Rama: `feat/001-t04-core`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T04`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T04**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T04-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T04.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T04-review.md`
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- core && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T04-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `5b64a7c..HEAD` de `feat/001-t04-core` contra la tarjeta T04, **CA-5** — **re-revisión acotada** del hallazgo R1 de la primera revisión (`/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/checkpoints/T04-review-r1.md`). El resto del diff ya se revisó; céntrate en `git diff b250954..HEAD` (commits `7dfe96d`, `34d5eab`), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. R1: `packages/server/src/http/logger.ts` ya no registra nada derivado de `Error.stack` ni del mensaje de la excepción; reproduce tú la sonda de la primera revisión (`new Error('detalle\n    at ' + cookie)`) y confirma que el marcador no aparece en ninguna línea de log ni en el cuerpo.
2. La regresión nueva en `test/core/http.test.ts` cubre `cookie` y `authorization` y fallaría con el código anterior.
3. El log sigue teniendo `requestId`, `method`, `path`, `status`, `durationMs`, `userId` y, en 5xx, solo un código fijo.
4. Sin cambios fuera de `logger.ts`, `test/core/**` y el checkpoint. R2 fue descartado por el coordinador: no lo cuentes.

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
- Al terminar: `hc send t1y "T04 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T04-review.md"`.
