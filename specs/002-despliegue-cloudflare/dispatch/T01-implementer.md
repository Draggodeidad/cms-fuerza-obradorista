# Encargo T01 — implementer

- Feature: 002-despliegue-cloudflare
- ID: T01
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `e46f65b4cfa1b8be9be16c9c3041d599ab10ae16`
- Rama: `feat/002-t01-deploy-config`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T01`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (U-1…U-10, CA-1, CA-2, CA-5, CA-14), `specs/002-despliegue-cloudflare/plan.md` (§Diseño 1 y 2, §Archivos, «Contrato de pruebas raíz propuesto para T01», tabla CA-1/CA-2/CA-5), `specs/002-despliegue-cloudflare/tasks.md` (fila **T01** y nota del ajuste del coordinador), `docs/constitution.md`, `MEMORY.md` (la última sección y `compatibility_date`), `docs/adr/0032-*.md`
- Alcance de edición (únicos archivos permitidos):
  - `package.json` (raíz)
  - `.gitignore`
  - `apps/web/wrangler.jsonc`
  - `apps/web/src/worker-configuration.d.ts` (solo regenerado con `pnpm --filter @fo/web types`)
  - `scripts/verify-deploy-config.mjs`
  - `scripts/verify-deploy-config.test.mjs`
  - `specs/002-despliegue-cloudflare/checkpoints/T01.md`
- Criterios de aceptación: CA-1 (solo estructura; staging y producción siguen con IDs y URLs de relleno), CA-2 (solo los scripts), CA-5 y CA-14.
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile` al empezar → sin cambios en el lockfile
  - `node --test scripts/verify-deploy-config.test.mjs` → verde
  - `CLOUDFLARE_ENV=staging pnpm build` y `pnpm --filter @fo/web exec wrangler deploy --dry-run --env staging --outdir "$(mktemp -d)"` → 0, con los bindings y vars de staging. Repetir con `production`.
  - `pnpm build` sin `CLOUDFLARE_ENV` → sigue generando la config local
  - `pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
  - `git check-ignore apps/web/.dev.vars apps/web/.dev.vars.staging .dev.vars.production` → los tres ignorados; `git check-ignore .dev.vars.example` → **no** ignorado
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T01.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t4r`

## Tarea

Implementa la fila **T01** de `tasks.md` según `plan.md`, con este **ajuste del coordinador**: los IDs y URLs reales de staging **no** se ponen aquí (los pone T10 después de E1). Staging y producción conservan sus `database_id` y URLs de relleno, y el validador los reporta como "pendiente".

1. **`package.json` raíz**, scripts nuevos:
   - `db:migrate:staging` y `db:migrate:prod` (`pnpm --filter @fo/web exec wrangler d1 migrations apply DB --remote --env staging|production`).
   - `deploy:smoke` → `node scripts/deploy-smoke.mjs` (el archivo llega en T04).
   - `test:deploy`: hace el build local y luego corre las pruebas Node de `scripts/*.test.mjs` y de `packages/server/scripts/*.test.ts` (con `node --import tsx --test`). Debe **funcionar aunque todavía no exista ninguna prueba** de un patrón (T02, T03, T04 y T06 las agregan después y no pueden tocar `package.json`). Compruébalo, anota en el checkpoint el comportamiento con cero coincidencias y cómo lo resolviste.
   - `test` pasa a correr `pnpm -r --if-present test` y después `pnpm test:deploy`, sin recursión.
   
   No cambies las versiones ni agregues dependencias. Si te hiciera falta alguna, es un **bloqueo**: avisa.
2. **`apps/web/wrangler.jsonc`:**
   - nombres de U-1 en staging y producción: Workers `fuerza-obradorista-staging` / `fuerza-obradorista`, D1 iguales y R2 `fuerza-obradorista-media-staging` / `fuerza-obradorista-media`;
   - en cada entorno remoto, `workers_dev: true` y `preview_urls: false`; `assets.run_worker_first: ["/api/*", "/media/*"]`;
   - quita `assets.directory` solo si compruebas que el adapter 9 lo resuelve (dry-run en verde) y anota la evidencia;
   - repite completos por entorno los bindings y las cuatro vars;
   - en staging, `TURNSTILE_SITE_KEY` es la clave de prueba pública `1x00000000000000000000AA` (U-5);
   - el bloque local queda **igual** (nombre, DB, persistencia y vars);
   - no cambies `compatibility_date` ni los flags.
3. **`scripts/verify-deploy-config.mjs`** (con sus pruebas en `scripts/verify-deploy-config.test.mjs`):
   - lee la config **de salida** del build seleccionado (la que genera el adapter y redirige `.wrangler/deploy/config.json`) y comprueba que corresponde al entorno pedido por variable de entorno (p. ej. `DEPLOY_ENV=staging|production`; **sin argumentos**): nombre del Worker, binding `DB` con su nombre e ID, binding `MEDIA`, las cuatro vars, y que las URLs sean el mismo origen HTTPS sin ruta;
   - falla con código distinto de 0 y un mensaje fijo si el build es de otro entorno o si quedan rellenos (`00000000-…`, `example.invalid`, `REEMPLAZAR`). Para que staging pueda probarse antes de T10, ofrece un modo explícito por variable que solo **advierte** de los rellenos;
   - no lee secretos ni `.dev.vars`, y no imprime valores de vars más allá del nombre del entorno y del Worker;
   - pruebas con fixtures en un directorio temporal: entorno correcto, entorno cruzado, relleno, URL con ruta y config ausente.
4. **`.gitignore`:** ignora `.dev.vars` y sus variantes (`.dev.vars.*`) en cualquier directorio, pero **no** `.dev.vars.example`.
5. **Tipos:** regenera `apps/web/src/worker-configuration.d.ts` con `pnpm --filter @fo/web types` y no le metas valores secretos.

## Instrucciones adicionales del coordinador
- Corre `pnpm install --frozen-lockfile` al empezar (el store de pnpm es compartido).
- **No** toques la cuenta de Cloudflare: nada de `wrangler login`, `d1 create`, deploy real ni `--remote`. Los dry-run se hacen con `--outdir` fuera del repo.
- No edites nada fuera del alcance: ni `apps/web/src/hooks.server.ts`, ni `packages/**`, ni `.github/**`, ni `docs/**`, ni otros `specs/**` (salvo tu checkpoint), ni ADR, ni lockfile.
- Escribe el checkpoint **al iniciar** y después de cada avance verificable: rama, último commit, archivos sin commit, pruebas con resultado y hora (`scripts/sdd/now.sh`), bloqueo y siguiente acción concreta. Anota tu terminal (`echo $HC_TERMINAL_ID`).
- Commits locales acotados al alcance, en Conventional Commits en español, con la identidad Git del usuario. **Sin push y sin `Co-authored-by`.**
- Sin servidores dev. Sin secretos en el checkpoint ni en los commits.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t4r "T01 implementer <estado>: specs/002-despliegue-cloudflare/checkpoints/T01.md"`.
