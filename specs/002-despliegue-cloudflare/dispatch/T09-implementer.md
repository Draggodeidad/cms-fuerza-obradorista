# Encargo T09 — implementer

- Feature: 002-despliegue-cloudflare
- ID: T09
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `08348cadf9b71137f30552ff7c6195221684431e`
- Rama: `feat/002-t09-produccion-real`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T09`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (U-1, U-5, CA-1, CA-13), `plan.md` (§Diseño 1), `tasks.md` (fila **T09**), `specs/002-despliegue-cloudflare/checkpoints/T10.md` (la tarea gemela de staging), `MEMORY.md`
- Alcance de edición (únicos archivos permitidos):
  - `apps/web/wrangler.jsonc` (**solo** el bloque `env.production`)
  - `apps/web/src/worker-configuration.d.ts` (solo regenerado con `pnpm --filter @fo/web types`)
  - `specs/002-despliegue-cloudflare/checkpoints/T09.md`
- Criterios de aceptación: CA-1 final y CA-13 (configuración).
- Pruebas esperadas:
  - `CLOUDFLARE_ENV=production pnpm build` y luego `DEPLOY_ENV=production node scripts/verify-deploy-config.mjs` **sin** el modo que tolera rellenos → exit 0
  - `pnpm --filter @fo/web exec wrangler deploy --dry-run --env production --outdir "$(mktemp -d)"` → 0, con los bindings y las vars nuevas
  - `git grep -nE '00000000-0000-0000-0000-00000000000[23]|example\.invalid|REEMPLAZAR' -- apps/web/wrangler.jsonc` → **sale 1, sin coincidencias** (cero rellenos en todo el archivo; el ID local terminado en 1 se conserva)
  - Repetir `CLOUDFLARE_ENV=staging pnpm build` + `DEPLOY_ENV=staging node scripts/verify-deploy-config.mjs` → sigue en exit 0
  - Termina con `CLOUDFLARE_ENV= pnpm build` y `pnpm lint && pnpm typecheck && pnpm test` → verde
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T09.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t4r`

## Tarea

Pon los valores **públicos** reales de producción en `env.production` de `apps/web/wrangler.jsonc`. Los creó el coordinador con el OK del usuario (E3):

- `d1_databases[DB].database_id`: `94873919-0643-4b3a-80dd-6c7f70d4d49b` (`database_name` sigue `fuerza-obradorista`, en WNAM).
- `r2_buckets[MEDIA].bucket_name`: `fuerza-obradorista-media` (ya debería estar así; compruébalo).
- Origen de producción: **`https://fuerza-obradorista.worker-menu-max.workers.dev`**, sin barra final ni ruta, en `PUBLIC_SITE_URL`, `BETTER_AUTH_URL` y `MEDIA_BASE_URL`.
- `TURNSTILE_SITE_KEY`: la site key **real** del widget de producción, `0x4AAAAAAGY8W2HSRWKVLcDG` (es pública). Nunca la clave de prueba `1x0000…` en producción.

No toques el bloque local, ni `env.staging`, ni `compatibility_date`, ni los flags. Regenera los tipos. Si el validador rechaza la site key real o algo que no sea un valor de producción, es un **bloqueo**: avisa con la salida (sin valores secretos; aquí no hay ninguno).

## Instrucciones adicionales del coordinador
- Corre `pnpm install --frozen-lockfile` al empezar. No agregues dependencias.
- **No** toques la cuenta de Cloudflare: nada de `login`, `--remote`, deploy real, `d1 info` ni `secret`. Los dry-run, con `--outdir` fuera del repo.
- Checkpoint al iniciar y tras cada prueba, con hora (`scripts/sdd/now.sh`), tu terminal (`echo $HC_TERMINAL_ID`) y la cuota de Codex. Confirma el checkpoint en un commit al terminar.
- Commits `feat(deploy): …` y `docs(sdd): …` en Conventional Commits en español, con la identidad del usuario, **sin push y sin `Co-authored-by`**.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t4r "T09 implementer <estado>: specs/002-despliegue-cloudflare/checkpoints/T09.md"`.
