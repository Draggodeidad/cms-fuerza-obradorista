# Encargo T03 — reviewer (re-revisión R1)

- Feature: 003-rendimiento-plan-gratuito
- ID: T03
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `0d2e4a71d994437f979ce4df8d9fd981df5b7c9e` (diff de R1: `ced8ff6..e0ef5cf`)
- Rama: `feat/003-t03-app-por-isolate`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/003-T03`
- Documentos (solo lectura): la revisión previa `specs/003-rendimiento-plan-gratuito/checkpoints/T03-review.md` (sin commit), la decisión del coordinador sobre H1 y H2 en `/home/dragodeidad/Documents/fuerza-obradorista/specs/003-rendimiento-plan-gratuito/checkpoint.md` (entrada «revisión T03»), `docs/adr/0035-router-hono-por-isolate.md` (rama de integración) y el encargo `/home/dragodeidad/Documents/fuerza-obradorista/specs/003-rendimiento-plan-gratuito/dispatch/T03-implementer-r1.md`
- Alcance de edición (único archivo permitido):
  - `specs/003-rendimiento-plan-gratuito/checkpoints/T03-review-r1.md` (nuevo; **no** edites `T03-review.md`)
- Pruebas esperadas: `pnpm --filter @fo/server test -- test/core/app-isolation.test.ts` → verde (3 veces)
- Checkpoint: `specs/003-rendimiento-plan-gratuito/checkpoints/T03-review-r1.md` (plantilla + *Hallazgos* y *Veredicto*). **Comprueba con `wc -c` que no quede vacío antes de avisar.**
- Coordinador: terminal `t4r`

## Tarea

Re-revisa **solo** `git diff ced8ff6..e0ef5cf`. ¿La prueba nueva fallaría si una versión de Hono hiciera que un match posterior modificara los parámetros devueltos por uno anterior? Por ejemplo, ¿el snapshot es una copia profunda real? ¿Las 50 peticiones concurrentes demuestran que cada respuesta corresponde a su petición? ¿El diff no toca código de producción, con la identidad del usuario y sin `Co-authored-by`? La decisión del coordinador sobre H1 (nota) y H2 (aceptado) está en el checkpoint: valórala, pero no rehagas la revisión completa.

**No** toques la cuenta de Cloudflare. Veredicto: `aprobado` | `cambios`, con hallazgos con severidad, archivo:línea y corrección sugerida.

## Reglas
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t4r "T03 reviewer <veredicto> (R1): specs/003-rendimiento-plan-gratuito/checkpoints/T03-review-r1.md"`.
