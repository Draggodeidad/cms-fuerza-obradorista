# Encargo T16 — reviewer

- Feature: 001-api-mvp
- ID: T16
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `6bf7eb4f2117702a230a3840f7f4495071527681`
- Rama: `feat/001-t16-hardening`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T16`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T16**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T16-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T16.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T16-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm --filter @fo/server test -- hardening` → verde (el coordinador obtuvo 509/509)
  - `pnpm test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T16-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `6bf7eb4..HEAD` de `feat/001-t16-hardening` contra la tarjeta T16, **CA-18** — **re-revisión acotada** de R1 y R2 de la primera revisión (`/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/checkpoints/T16-review-r1.md`). La rama fue **rebasada** por el coordinador sobre `6bf7eb4` (incluye T18, T19 y T22); céntrate en los dos últimos commits de implementación (`test(api)` posteriores a la primera revisión) y en el checkpoint, el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. R1: el inventario enumera los endpoints efectivos de `createAuth(deps).api` y exige que cada uno esté en `allowedAuthEndpoints` (S-13, exportado por T22) con contrato/permisos/auditoría, o responda 404; una ruta nueva de Better Auth o un cambio en la lista hace fallar la prueba. `contracts`, `permissions-matrix` y `audit-coverage` usan la misma lista.
2. R2: rutas de sesión con cuerpos válidos y 401 exacto para anónimo; fixtures independientes donde la mutación invalida la sesión.
3. El reporte de `checkpoints/T16.md` refleja D1 → T18, D4 → T19, D2 → T20 y D3 → T21 (bloqueadas), R1/R2 atendidos.
4. Sin cambios fuera de `test/hardening/**`, `scripts/api-smoke.mjs`, `README.md` (sección API) y el checkpoint.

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
- Al terminar: `hc send t1y "T16 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T16-review.md"`.
