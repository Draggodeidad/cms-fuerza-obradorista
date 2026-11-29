# Encargo T05 — implementer

- Feature: 002-despliegue-cloudflare
- ID: T05
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `88e12b27951e4e78ded937145e2f77d92d1405ef`
- Rama: `feat/002-t05-workflows`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T05`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (U-8, CA-5, CA-7, CA-8, CA-14), `specs/002-despliegue-cloudflare/plan.md` (§Diseño 1 «Build, configuración y despliegue por entorno», §Diseño 5 sobre el smoke y §Diseño 6 «CI: checks reutilizables y deploys serializados»; Riesgos «Configuración aplanada», «GitHub» y «Scope de tokens»), `specs/002-despliegue-cloudflare/tasks.md` (fila **T05**), `docs/adr/0032-*.md`, `docs/constitution.md`, `MEMORY.md`
- Alcance de edición (únicos archivos permitidos):
  - `.github/workflows/ci.yml`
  - `.github/workflows/checks.yml` (nuevo)
  - `.github/workflows/deploy-production.yml` (nuevo)
  - `scripts/check-workflows.sh` (nuevo, ejecutable)
  - `specs/002-despliegue-cloudflare/checkpoints/T05.md`
- Criterios de aceptación: CA-7 y CA-8 (la parte que se comprueba sin cuenta ni GitHub: estructura, condiciones, orden de pasos y actionlint; la corrida real llega después del merge), CA-5 y CA-14.
- Pruebas esperadas:
  - `bash scripts/check-workflows.sh` → descarga actionlint fijado, verifica su SHA256 y valida **todos** los `.github/workflows/*.yml` sin errores
  - `bash -n scripts/check-workflows.sh` y, si está instalado, `shellcheck` → sin errores (anota si no está)
  - Revisión de las condiciones en una tabla del checkpoint: qué jobs corren en `pull_request`, en `push` a `main`, en un `push` a otra rama y en `workflow_dispatch` (desde `main` y desde otra rama)
  - `pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T05.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t4r`

## Tarea

Implementa la fila **T05** según `plan.md` §Diseño 6. Resumen (el plan manda en el detalle):

1. **`checks.yml`** (`on: workflow_call`, sin secretos ni environment): checkout del SHA del evento, pnpm desde `packageManager`, Node desde `.nvmrc`, `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (ya incluye `test:deploy`, que construye el build local), `pnpm build`, `pnpm audit --prod --audit-level high` y `bash scripts/check-workflows.sh`. Conserva los nombres de los pasos actuales de `ci.yml` y anota en el checkpoint cómo se llamará el check en GitHub (p. ej. `CI / checks / …`), porque la protección de rama podría exigir el nombre de hoy.
2. **`ci.yml`:** `pull_request` y `push` a `main`. Job `checks` → `uses: ./.github/workflows/checks.yml` (sin `secrets: inherit`). Job `deploy-staging` con `needs: checks`, `if: github.event_name == 'push' && github.ref == 'refs/heads/main'`, `environment: { name: staging, url: ${{ vars.DEPLOY_BASE_URL }} }`, `concurrency: { group: cloudflare-staging, cancel-in-progress: false }`. Orden: checkout del mismo SHA → install → `CLOUDFLARE_ENV=staging pnpm build` → `DEPLOY_ENV=staging node scripts/verify-deploy-config.mjs` (**sin** el modo que tolera rellenos: mientras staging tenga rellenos, el deploy debe fallar aquí, antes de tocar la cuenta) → `pnpm db:migrate:staging` → `pnpm --filter @fo/web exec wrangler deploy --env staging` → `DEPLOY_BASE_URL=${{ vars.DEPLOY_BASE_URL }} pnpm deploy:smoke`. `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` salen de `secrets.*` del environment y van solo en los pasos que tocan la cuenta. Quita la `concurrency` global con cancelación: en PR, agrupa por PR y cancela solo checks obsoletos; en `main`, no canceles runs en curso.
3. **`deploy-production.yml`:** solo `workflow_dispatch`, sin inputs. Job `checks` reutiliza `checks.yml`. Job `deploy` con `needs: checks`, `if: github.ref == 'refs/heads/main'`, `environment: { name: production, url: ${{ vars.DEPLOY_BASE_URL }} }`, `concurrency: { group: cloudflare-production, cancel-in-progress: false }`. Preflight **antes** de tocar la cuenta: `vars.PRODUCTION_READY == 'true'` (si no, falla con un mensaje claro) y `DEPLOY_ENV=production node scripts/verify-deploy-config.mjs` tras `CLOUDFLARE_ENV=production pnpm build`. Después `pnpm db:migrate:prod`, `wrangler deploy --env production` y el smoke.
4. **Los tres workflows:** `permissions: { contents: read }` (sin `id-token` ni escrituras), `runs-on: ubuntu-24.04` y acciones de terceros fijadas por **SHA de commit completo** con comentario de versión (`uses: actions/checkout@<sha> # v7`), con las mismas versiones mayores de hoy (checkout v7, `pnpm/action-setup` v6, `setup-node` v7). Obtén cada SHA del repo oficial con `git ls-remote https://github.com/<org>/<repo> 'refs/tags/<tag>*'` (anota la etiqueta exacta y, si es anotada, usa el commit `^{}`); no inventes SHA. Wrangler por CLI del lockfile (`pnpm --filter @fo/web exec wrangler`), sin `cloudflare/wrangler-action`. Ningún valor de `inputs`/`github.event` interpolado en `run:`: siempre por `env:`. Nunca `ADMIN_*` en CI.
5. **`scripts/check-workflows.sh`:** `set -euo pipefail`; descarga una versión **concreta** de actionlint desde su release oficial de GitHub (linux amd64), verifica un **SHA256 literal** que tú obtienes del archivo de checksums oficial de esa release (anota la fuente en el checkpoint) y lo ejecuta sobre `.github/workflows/*.yml`. Extrae en `RUNNER_TEMP`/`TMPDIR` con limpieza en `trap`; sin `curl | bash` ni `latest`. Si ya hay un `actionlint` en `PATH`, puede usarlo, pero anota la versión. Si no tienes red para descargarlo, es un **bloqueo**: avisa.

T06 escribe `.github/workflows/backup-d1.yml` en paralelo, con los grupos de `concurrency` `cloudflare-staging`/`cloudflare-production`: no lo crees ni lo edites. Tu `check-workflows.sh` lo validará cuando se integre.

## Contexto común
- `pnpm test` = `pnpm -r --if-present test` y después `pnpm test:deploy` (build local y pruebas Node de `scripts/*.test.mjs` y `packages/server/scripts/*.test.ts`).
- `scripts/verify-deploy-config.mjs` (T01) lee la config de salida del build seleccionado con `DEPLOY_ENV`; `pnpm deploy:smoke` (T04) exige `DEPLOY_BASE_URL`. Staging y producción todavía tienen IDs y URLs de relleno: T10 y T09 los ponen después.

## Instrucciones adicionales del coordinador
- Corre `pnpm install --frozen-lockfile` al empezar. No agregues dependencias ni cambies versiones ni `package.json`: si te hace falta, es un **bloqueo** y avisas.
- **No** toques la cuenta de Cloudflare ni GitHub: nada de `wrangler login`, `--remote`, deploy, `gh` (salvo lectura pública sin autenticar, si la necesitas) ni push. La red solo para leer releases y tags públicos. Sin servidores `dev`.
- No edites nada fuera del alcance (ni `backup-d1.yml`, ni `package.json`, ni `docs/**`, ni `tasks.md`, ni el `checkpoint.md` del coordinador, ni ADR, ni `MEMORY.md`, ni el lockfile).
- Escribe el checkpoint **al iniciar** y después de cada avance verificable: rama, último commit, archivos sin commit, pruebas con resultado y hora (`scripts/sdd/now.sh`), bloqueo y siguiente acción concreta. Anota tu terminal (`echo $HC_TERMINAL_ID`) y la cuota de Codex.
- Commits locales acotados al alcance, en Conventional Commits en español, con la identidad Git del usuario. **Sin push y sin `Co-authored-by`.**

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t4r "T05 implementer <estado>: specs/002-despliegue-cloudflare/checkpoints/T05.md"`.
