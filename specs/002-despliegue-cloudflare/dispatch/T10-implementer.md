# Encargo T10 — implementer

- Feature: 002-despliegue-cloudflare
- ID: T10
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `bde027fb232aee2411680f59be37d14b0368e6f9`
- Rama: `feat/002-t10-staging-real`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T10`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (U-1, U-5, CA-1), `plan.md` (§Diseño 1), `tasks.md` (fila **T10** y E1), `MEMORY.md`
- Alcance de edición (únicos archivos permitidos):
  - `apps/web/wrangler.jsonc` (**solo** el bloque `env.staging`)
  - `apps/web/src/worker-configuration.d.ts` (solo regenerado con `pnpm --filter @fo/web types`)
  - `specs/002-despliegue-cloudflare/checkpoints/T10.md`
- Criterios de aceptación: CA-1 para staging.
- Pruebas esperadas:
  - `CLOUDFLARE_ENV=staging pnpm build` y luego `DEPLOY_ENV=staging node scripts/verify-deploy-config.mjs` **sin** el modo que tolera rellenos → exit 0
  - `pnpm --filter @fo/web exec wrangler deploy --dry-run --env staging --outdir "$(mktemp -d)"` → 0, con los bindings y las vars nuevas
  - `git grep -nE '00000000-0000-0000-0000-000000000002|staging\.example\.invalid' -- apps/web/wrangler.jsonc` → sin coincidencias. Producción conserva sus rellenos (T09)
  - Termina con `CLOUDFLARE_ENV= pnpm build` y `pnpm lint && pnpm typecheck && pnpm test` → verde
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T10.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t4r`

## Tarea

Pon los valores **públicos** reales de staging en `env.staging` de `apps/web/wrangler.jsonc`. Vienen de E1 (los creó el coordinador) y del usuario:

- `d1_databases[DB].database_id`: `2b8a47cd-52f8-4aed-bb99-431fce854d78` (`database_name` sigue `fuerza-obradorista-staging`).
- Subdominio `workers.dev` de la cuenta: `worker-menu-max`. El origen de staging es **`https://fuerza-obradorista-staging.worker-menu-max.workers.dev`**, sin barra final ni ruta. Úsalo en `PUBLIC_SITE_URL`, `BETTER_AUTH_URL` y `MEDIA_BASE_URL`.
- `TURNSTILE_SITE_KEY` se queda con la clave pública de prueba (U-5).

No toques el bloque local, ni `env.production`, ni `compatibility_date`, ni los flags. Regenera los tipos y comprueba que no cambian, o que solo cambian por estos valores. Si el validador o el dry-run fallan por algo que no sea un valor de staging, es un **bloqueo**: avisa.

## Instrucciones adicionales del coordinador
- Corre `pnpm install --frozen-lockfile` al empezar. No agregues dependencias.
- **No** toques la cuenta de Cloudflare: nada de `login`, `--remote`, deploy real, `d1 info` ni `secret`. Los dry-run, con `--outdir` fuera del repo.
- Checkpoint al iniciar y tras cada prueba, con hora (`scripts/sdd/now.sh`), tu terminal (`echo $HC_TERMINAL_ID`) y la cuota de Codex.
- Un commit `feat(deploy): …` en Conventional Commits en español, con la identidad del usuario, **sin push y sin `Co-authored-by`**.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t4r "T10 implementer <estado>: specs/002-despliegue-cloudflare/checkpoints/T10.md"`.
