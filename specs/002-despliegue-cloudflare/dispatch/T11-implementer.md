# Encargo T11 — implementer

- Feature: 002-despliegue-cloudflare
- ID: T11
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `88e12b27951e4e78ded937145e2f77d92d1405ef`
- Rama: `feat/002-t11-dev-noindex`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T11`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (CA-4, CA-6, CA-14), `specs/002-despliegue-cloudflare/plan.md` (§Diseño 3), `specs/002-despliegue-cloudflare/tasks.md` (fila **T11**), la entrada del `checkpoint.md` del coordinador sobre el smoke manual (la más reciente que menciona T11), `specs/002-despliegue-cloudflare/checkpoints/T02.md`, `docs/constitution.md`, `MEMORY.md`
- Alcance de edición (únicos archivos permitidos):
  - `apps/web/vite.config.ts`
  - `scripts/dev-headers.test.mjs` (nuevo)
  - `specs/002-despliegue-cloudflare/checkpoints/T11.md`
- Criterios de aceptación: CA-4 en local, CA-6 contra `pnpm dev` y CA-14.
- Pruebas esperadas:
  - `node --import tsx --test scripts/dev-headers.test.mjs` → verde
  - `pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde, y el build de salida **sin cambios** por el plugin (compara `.svelte-kit/cloudflare/client/_headers` y `worker/wrangler.json` antes y después)
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T11.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t4r`

## Tarea

**Problema (verificado por el coordinador):** en `pnpm dev` (`vite dev`), `/robots.txt` y todo lo que sale de `apps/web/static/` lo sirve Vite directamente: no pasa por `hooks.server.ts` ni por `apps/web/_headers`, que solo aplica Static Assets de Cloudflare. Por eso responde sin `X-Robots-Tag: noindex` y `DEPLOY_BASE_URL=http://127.0.0.1:5310 pnpm deploy:smoke` falla en el paso de robots. HTML y `/api/*` sí la llevan. El bundle está bien (lo prueba `scripts/deploy-http.test.mjs`).

1. **`vite.config.ts`:** añade un plugin pequeño que **solo** actúe en el servidor de desarrollo y en `vite preview` (`configureServer` y `configurePreviewServer`, o `apply: 'serve'` donde corresponda) y que ponga `X-Robots-Tag: noindex` en todas sus respuestas antes de que las sirva Vite, sin pisar un valor que ya tenga noindex y sin cambiar nada más (ni el build, ni el adapter, ni `wrangler.jsonc`). Sin estado de módulo compartido entre peticiones.
2. **`scripts/dev-headers.test.mjs`** (Node test runner): arranca Vite en modo dev de forma programática (`createServer` de Vite con la config de `apps/web`, puerto efímero en `127.0.0.1`) y comprueba noindex en `/robots.txt` (200, `text/plain`, contenido), en `/` y en un recurso de Vite (p. ej. `/@vite/client`). Cierra el servidor también al fallar. No necesita D1 ni secretos reales para estas rutas; si el entorno de plataforma de dev los pide al arrancar, usa valores **ficticios** en el proceso (no escribas `.dev.vars`). Si arrancar Vite dentro del proceso compartido de `node --test` no es fiable, lánzalo como proceso hijo con un puerto efímero y explica por qué en el checkpoint.
3. Anota en el checkpoint la corrida manual para el coordinador: `pnpm db:migrate:local`, arrancar `pnpm dev` con secretos ficticios en el entorno (`CLOUDFLARE_INCLUDE_PROCESS_ENV=true`) y `DEPLOY_BASE_URL=http://127.0.0.1:5310 pnpm deploy:smoke`. **No** la ejecutes tú en el puerto 5310: si quieres probar el smoke, usa otro puerto y anótalo.

## Contexto común
- `pnpm test` = `pnpm -r --if-present test` y después `pnpm test:deploy`, que hace **un** build local y corre **en un solo proceso** `node --import tsx --test` con todos los `scripts/*.test.mjs` y `packages/server/scripts/*.test.ts`, desde la raíz. Tu prueba no vuelve a hacer build, no depende del orden ni del estado de otras, usa puertos efímeros y limpia al terminar.
- T05 y T06 corren en paralelo en otros worktrees; sus archivos (`.github/**`, `scripts/check-workflows.sh`, `scripts/backup-d1*`) no se cruzan con los tuyos.

## Instrucciones adicionales del coordinador
- Corre `pnpm install --frozen-lockfile` al empezar. No agregues dependencias ni cambies versiones ni `package.json`: si te hace falta, es un **bloqueo** y avisas.
- **No** toques la cuenta de Cloudflare: nada de `wrangler login`, `--remote` ni deploy.
- No edites nada fuera del alcance (ni `hooks.server.ts`, ni `_headers`, ni `static/`, ni `wrangler.jsonc`, ni `tasks.md`, ni el `checkpoint.md` del coordinador, ni ADR, ni `MEMORY.md`, ni el lockfile).
- Escribe el checkpoint **al iniciar** y después de cada avance verificable: rama, último commit, archivos sin commit, pruebas con resultado y hora (`scripts/sdd/now.sh`), bloqueo y siguiente acción concreta. Anota tu terminal (`echo $HC_TERMINAL_ID`) y la cuota de Codex.
- Commits locales acotados al alcance, en Conventional Commits en español, con la identidad Git del usuario. **Sin push y sin `Co-authored-by`.**

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t4r "T11 implementer <estado>: specs/002-despliegue-cloudflare/checkpoints/T11.md"`.
