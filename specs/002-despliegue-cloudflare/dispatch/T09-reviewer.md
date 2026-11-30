# Encargo T09 — reviewer

- Feature: 002-despliegue-cloudflare
- ID: T09
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `08348cadf9b71137f30552ff7c6195221684431e`
- Rama: `feat/002-t09-produccion-real`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T09`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (U-1, U-5, CA-1, CA-13), `plan.md` (§Diseño 1), el encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/002-despliegue-cloudflare/dispatch/T09-implementer.md` y su checkpoint `specs/002-despliegue-cloudflare/checkpoints/T09.md`
- Alcance de edición (único archivo permitido):
  - `specs/002-despliegue-cloudflare/checkpoints/T09-review.md`
- Pruebas esperadas:
  - `CLOUDFLARE_ENV=production pnpm build && DEPLOY_ENV=production node scripts/verify-deploy-config.mjs` → exit 0; lo mismo con `staging`; termina con `CLOUDFLARE_ENV= pnpm build`
  - `git grep -nE '00000000-0000-0000-0000-00000000000[23]|example\.invalid|REEMPLAZAR' -- apps/web/wrangler.jsonc` → sale 1
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T09-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t4r`

## Tarea

Revisión breve del diff `08348ca..HEAD`: ¿cambia **solo** `env.production` (ID de la D1 `94873919-0643-4b3a-80dd-6c7f70d4d49b`, las tres URLs `https://fuerza-obradorista.worker-menu-max.workers.dev`, sin barra final, y la site key real `0x4AAAAAAGY8W2HSRWKVLcDG`) y los tipos regenerados? ¿Quedan intactos el bloque local, `env.staging`, `compatibility_date` y los flags? ¿Hay cero rellenos? ¿Hay identidad del usuario y ningún `Co-authored-by`? El coordinador ya corrió los dry-run.

No edites nada salvo tu checkpoint ni hagas commits. **No** toques la cuenta de Cloudflare.

Cada hallazgo lleva severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla y la corrección sugerida. Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t4r "T09 reviewer <veredicto>: specs/002-despliegue-cloudflare/checkpoints/T09-review.md"`.
