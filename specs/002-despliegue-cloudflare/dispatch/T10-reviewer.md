# Encargo T10 — reviewer

- Feature: 002-despliegue-cloudflare
- ID: T10
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `bde027fb232aee2411680f59be37d14b0368e6f9`
- Rama: `feat/002-t10-staging-real`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T10`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (U-1, U-5, CA-1), `plan.md` (§Diseño 1), el encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/002-despliegue-cloudflare/dispatch/T10-implementer.md` y su checkpoint `specs/002-despliegue-cloudflare/checkpoints/T10.md`
- Alcance de edición (único archivo permitido):
  - `specs/002-despliegue-cloudflare/checkpoints/T10-review.md`
- Pruebas esperadas:
  - `CLOUDFLARE_ENV=staging pnpm build && DEPLOY_ENV=staging node scripts/verify-deploy-config.mjs` → exit 0; termina con `CLOUDFLARE_ENV= pnpm build`
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T10-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t4r`

## Tarea

Revisión breve del diff `bde027f..HEAD`: ¿cambia **solo** `env.staging` (ID de la D1 `2b8a47cd-52f8-4aed-bb99-431fce854d78` y las tres URLs `https://fuerza-obradorista-staging.worker-menu-max.workers.dev`, sin barra final) y los tipos regenerados? ¿Quedan intactos el bloque local, `env.production`, `compatibility_date` y los flags? ¿La site key de staging sigue siendo la de prueba? ¿Hay identidad del usuario y ningún `Co-authored-by`? El coordinador ya corrió el dry-run de staging.

No edites nada salvo tu checkpoint ni hagas commits. **No** toques la cuenta de Cloudflare.

Cada hallazgo lleva severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla y la corrección sugerida. Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t4r "T10 reviewer <veredicto>: specs/002-despliegue-cloudflare/checkpoints/T10-review.md"`.
