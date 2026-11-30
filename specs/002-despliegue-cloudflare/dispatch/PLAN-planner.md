# Encargo PLAN — planner

- Feature: 002-despliegue-cloudflare
- ID: PLAN
- Rol: planner
- Instrucciones del rol: `.agents/skills/sdd/references/planner.md`
- Commit base: `98ba82b` (spec). La punta de la rama es el commit `chore(002): despachar PLAN` del coordinador (solo agrega este encargo y `checkpoint.md`).
- Rama: `feat/002-despliegue-cloudflare`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (decisiones U-1…U-8, CA-1…CA-14, supuestos S-1…S-3), `docs/constitution.md`, `MEMORY.md`, `PROYECTO.md` §2.3, §12.2, §14, §16.4, §18, §19, `docs/adr/0005-*.md`, `0006-*.md`, `0017-*.md`, `0026-*.md`, `0027-*.md`, `0029-*.md`, `apps/web/**` (sin `node_modules`), `packages/server/src/http/**`, `packages/server/src/auth/**`, `packages/server/scripts/seed-admin.ts`, `scripts/api-smoke.mjs`, `.github/workflows/ci.yml`, `package.json`, `apps/web/package.json`, `.dev.vars.example`, `.gitignore`
- Alcance de edición (únicos archivos permitidos):
  - `specs/002-despliegue-cloudflare/plan.md` (plantilla `specs/_templates/plan.md`)
  - `specs/002-despliegue-cloudflare/checkpoints/PLAN.md`
- Pruebas esperadas: ninguna obligatoria. Puedes correr comandos de solo lectura para comprobar comportamiento (`pnpm build`, `pnpm --filter @fo/web exec wrangler deploy --dry-run --outdir <dir fuera del repo>`, `wrangler … --help`, lectura de `node_modules/wrangler` o de la documentación de Cloudflare/GitHub). **No** ejecutes nada que toque la cuenta de Cloudflare (no hay login; no crees recursos) ni la red de GitHub más allá de leer documentación. Deja `git status` limpio salvo los dos archivos del alcance (y los ignorados por `.gitignore`).
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/PLAN.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t4r`

## Tarea

Escribe `plan.md` con: contexto del código actual, diseño, decisiones (con alternativa descartada), archivos a crear/cambiar, pruebas por cada CA-1…CA-14, riesgos y **desglose propuesto** (tareas ≤ 1 día, IDs `T01`…, dependencias, archivos previstos, cuáles son independientes). Cita archivo:línea o la URL de documentación oficial como evidencia.

Puntos que el diseño debe resolver:

1. **Build y deploy del Worker.** Cómo produce `@sveltejs/adapter-cloudflare` 9.0.1 el Worker y cómo lo despliega `wrangler deploy --env <e>` con el `wrangler.jsonc` actual (¿falta `main`?, `assets`, `workers_dev`, `preview_urls`). Comprueba con `wrangler deploy --dry-run --env staging` (salida fuera del repo). Qué claves no se heredan entre entornos y deben repetirse (bindings, vars). Cómo se rellena la parte de producción **después** (sus IDs llegan más tarde, con el OK del usuario) sin bloquear staging.
2. **D1 location hint.** Qué valor (`wnam` / `enam`) conviene para México, con evidencia, y el comando exacto `wrangler d1 create … --location …` y `wrangler r2 bucket create …` (los ejecuta el coordinador, no una tarea).
3. **Scripts** `db:migrate:staging`, `db:migrate:prod` y `db:seed-admin` con destino explícito (S-2). Para el remoto: ¿`getPlatformProxy` con bindings remotos (`remote: true` / `remoteBindings`) o SQL generado + `wrangler d1 execute --remote`? Resuelve si `createAuth(...).api.createUser` necesita el `BETTER_AUTH_SECRET` real para el hash (lee el código de Better Auth en `node_modules`) y propone el diseño que no lo requiera ni lo pida. Interfaz del destino (variable de entorno o flag, coherente con "sin credenciales por argumento"), mensajes seguros y pruebas.
4. **noindex y robots.txt (CA-4).** Dónde va cada cosa para que **toda** respuesta lleve `X-Robots-Tag: noindex`: HTML de SvelteKit (`hooks.server.ts`), Hono (`securityHeaders`), `/media/*` y **los assets estáticos que Workers Static Assets sirve sin invocar el Worker** (¿`_headers` en el directorio de assets? ¿`run_worker_first`?). `robots.txt`: archivo estático o ruta. Sin estado global (constitución II.4). Prueba automatizada.
5. **Smoke de solo lectura (CA-6).** Script nuevo (`scripts/deploy-smoke.mjs` o modo de `api-smoke.mjs`; justifica), variable de URL, las 4 comprobaciones, qué respuesta exacta da hoy `POST /api/auth/sign-in/email` sin token de Turnstile (código/estado según ADR-0017 y `auth/handler.ts`) y cómo se prueba el script (contra `pnpm dev` o un servidor falso en la prueba).
6. **CI (CA-7, CA-8).** Estructura de workflows: ¿un `ci.yml` con job `deploy-staging` (`needs: checks`, `if: push a main`) y un `deploy-production.yml` (`workflow_dispatch`, `environment: production`) que reutilice las comprobaciones (`workflow_call`)? `cloudflare/wrangler-action` (versión fijada por SHA) frente a `pnpm exec wrangler`. Migraciones antes del deploy, smoke después, `concurrency` sin `cancel-in-progress` para deploys, `permissions` mínimos, environments de GitHub (`staging`, `production`) y dónde viven `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID`. ¿Hay forma de probar el workflow de staging antes del merge sin abrir un deploy desde PR? `actionlint`: ¿disponible localmente o como paso de CI sin dependencia npm nueva?
7. **Respaldo (CA-9, S-1, S-3).** Workflow con `schedule` semanal + `workflow_dispatch` (entrada `environment`). Permiso mínimo del token para `wrangler d1 export --remote` (documentación oficial) y si conviene un secreto propio (`CLOUDFLARE_BACKUP_API_TOKEN`). Instalación de `age` en el runner (paquete del sistema o binario fijado con checksum), ruta de la clave pública en el repo, nombre del artifact, `retention-days: 90`, borrado del SQL en claro, y cómo evitar que el `schedule` falle mientras producción no exista (S-3).
8. **Restauración (CA-10).** Pasos exactos de `wrangler d1 time-travel info/restore` y desde una exportación (`age -d` + `wrangler d1 execute --remote --file` sobre una D1 nueva o vacía, y cómo cambiar el binding), qué evidencia registrar del ensayo en staging.
9. **Docs (CA-11).** Ruta y estructura (p. ej. `docs/operacion/README.md` + un archivo por tema). Permisos mínimos de cada token. Lista de comandos que el usuario debe ejecutar él mismo (login, `wrangler secret put` por entorno, secretos/variables y environments de GitHub, `age-keygen`, widget de Turnstile, primer admin), sin valores.
10. **Riesgos:** plan gratuito (1102 por scrypt, 7 días de Time Travel), `compatibility_date` fijo (MEMORY 2026-11-28), `BETTER_AUTH_URL`/trusted origins con `workers.dev`, CSP (ADR-0026) con Turnstile real, observabilidad.
11. **Desglose.** Separa lo que hace Codex (código, config, workflows, docs) de las **acciones del coordinador o del usuario** (crear recursos, secretos, environments, deploy, ensayo). Marca qué tareas dependen de IDs reales de recursos (el coordinador los pasará en el encargo) y cuáles no. Una sola tarea toca `package.json`/lockfile si hace falta alguna dependencia nueva (preferible ninguna). Tope: 3 implementers simultáneos sin archivos en común.

Si algo de la spec es ambiguo o contradice la constitución o un ADR, escríbelo en `plan.md` §Preguntas y márcalo como bloqueo en el checkpoint; no lo inventes.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance. No edites `tasks.md`.
- Al terminar o bloquearte: `hc send t4r "PLAN planner <estado>: specs/002-despliegue-cloudflare/checkpoints/PLAN.md"`.
