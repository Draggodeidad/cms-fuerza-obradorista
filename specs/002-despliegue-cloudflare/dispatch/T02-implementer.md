# Encargo T02 — implementer

- Feature: 002-despliegue-cloudflare
- ID: T02
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `f197aaccae43920640b7d172157e0363405b4553`
- Rama: `feat/002-t02-noindex`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T02`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (CA-4, CA-14), `specs/002-despliegue-cloudflare/plan.md` (§Diseño 3 «Noindex en las tres rutas de respuesta», §Archivos, tabla de pruebas CA-4, Riesgos «Noindex»), `specs/002-despliegue-cloudflare/tasks.md` (fila **T02**), `docs/constitution.md`, `MEMORY.md`
- Alcance de edición (únicos archivos permitidos):
  - `apps/web/src/hooks.server.ts`
  - `apps/web/_headers` (nuevo; en la raíz de `apps/web`, **no** en `static/`)
  - `apps/web/static/robots.txt` (nuevo)
  - `packages/server/src/http/security-headers.ts`
  - `packages/server/test/core/http.test.ts`
  - `scripts/deploy-http.test.mjs` (nuevo)
  - `specs/002-despliegue-cloudflare/checkpoints/T02.md`
- Criterios de aceptación: CA-4 y CA-14.
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- test/core/http.test.ts` → verde
  - `pnpm --filter @fo/server test` → verde (la cabecera nueva no rompe ninguna prueba existente)
  - `CLOUDFLARE_ENV= pnpm build && node --import tsx --test scripts/deploy-http.test.mjs` → verde
  - `pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T02.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t4r`

## Tarea

Implementa la fila **T02** de `tasks.md` según `plan.md` §Diseño 3: toda respuesta del Worker lleva `X-Robots-Tag: noindex` y existe `robots.txt`.

1. **SvelteKit** (`hooks.server.ts`): la respuesta de `resolve(event)` lleva `X-Robots-Tag: noindex`. Si los headers son inmutables, crea un `Response` nuevo que conserve status, statusText, cuerpo y headers. El camino Hono (`/api/*`, `/media/*`) queda como está: lo cubre Hono. Sin estado de módulo y sin decidir por hostname (se aplica también en local).
2. **Hono** (`security-headers.ts`): añade noindex **después** de `await next()`, en éxitos y errores (400/401/403/404/500), incluidas las respuestas de auth de Better Auth y las de `/media/*` (200/304/404). No cambies la CSP, los demás headers de `secureHeaders` ni los cuerpos de error. Pruebas en `packages/server/test/core/http.test.ts`.
3. **Static Assets** (`apps/web/_headers`): regla `/*` con `X-Robots-Tag: noindex`. Comprueba que el build la copia a la salida del cliente junto a las reglas `_app` del adapter 9 y anota la evidencia. **No** uses `run_worker_first: true` ni toques `wrangler.jsonc`.
4. **`apps/web/static/robots.txt`**: `User-agent: *` y `Disallow: /` (con salto de línea final). Sin ruta nueva.
5. **`scripts/deploy-http.test.mjs`** (Node test runner): sobre el bundle **ya construido** (no hagas build dentro de la prueba), levanta el Worker en local con la API de Wrangler (p. ej. `unstable_startWorker`/harness local, la que exista en el Wrangler instalado: compruébalo y anótalo), bindings **locales**, bindings remotos deshabilitados, secretos efímeros ficticios y persistencia en un directorio temporal. Verifica con noindex: `GET /` (HTML), `GET /robots.txt` (200, `text/plain`, contenido), un asset real leído del manifiesto de la salida con GET, HEAD y 304 (If-None-Match), `GET /api/health` (200) y una ruta API inexistente (404), `GET /media/<clave-inexistente>` (404) y un medio insertado en R2 local (200). Si para que la API responda hace falta el esquema de D1, aplícalo en el temporal sin tocar `.wrangler` del repo. Si el build no existe, la prueba falla con un mensaje claro que dice que corras `pnpm build`.
6. Las páginas de error de la plataforma (1102, Worker no disponible) no pasan por el código: anótalo como límite en el checkpoint, no lo ocultes.

## Contexto común de T01 (ya integrada)
- `pnpm test` = `pnpm -r --if-present test` y después `pnpm test:deploy`. `test:deploy` hace **un** build local (`CLOUDFLARE_ENV= pnpm build`) y luego corre **en un solo proceso** `node --import tsx --test` con todos los `scripts/*.test.mjs` y `packages/server/scripts/*.test.ts`, desde la raíz del repo. Tus pruebas deben: no volver a hacer build, no depender del orden ni del estado que dejen otras, usar puertos efímeros y directorios temporales, y limpiar al terminar.
- Otras dos tareas corren en paralelo en otros worktrees (T02 noindex, T03 seed-admin, T04 smoke de deploy). Sus archivos no se cruzan con los tuyos: no los crees ni los edites.

## Instrucciones adicionales del coordinador
- Corre `pnpm install --frozen-lockfile` al empezar (el store de pnpm es compartido). No agregues dependencias ni cambies versiones ni `package.json`: si te hiciera falta, es un **bloqueo** y avisas.
- **No** toques la cuenta de Cloudflare: nada de `wrangler login`, `--remote`, deploy real ni creación de recursos. Sin servidores `dev` (salvo que el encargo lo pida, con puerto propio anotado).
- No edites nada fuera del alcance (ni `tasks.md`, ni `checkpoint.md` del coordinador, ni ADR, ni `MEMORY.md`, ni lockfile).
- Escribe el checkpoint **al iniciar** y después de cada avance verificable: rama, último commit, archivos sin commit, pruebas con resultado y hora (`scripts/sdd/now.sh`), bloqueo y siguiente acción concreta. Anota tu terminal (`echo $HC_TERMINAL_ID`) y la cuota de Codex que veas.
- Commits locales acotados al alcance, en Conventional Commits en español, con la identidad Git del usuario. **Sin push y sin `Co-authored-by`.**
- Sin secretos ni credenciales reales en código, pruebas, commits o checkpoint; usa valores ficticios y canarios.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t4r "T02 implementer <estado>: specs/002-despliegue-cloudflare/checkpoints/T02.md"`.
