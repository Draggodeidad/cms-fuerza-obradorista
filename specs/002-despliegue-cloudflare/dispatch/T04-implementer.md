# Encargo T04 — implementer

- Feature: 002-despliegue-cloudflare
- ID: T04
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `f197aaccae43920640b7d172157e0363405b4553`
- Rama: `feat/002-t04-deploy-smoke`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T04`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (U-9, CA-6, CA-14), `specs/002-despliegue-cloudflare/plan.md` (§Diseño 5 «Smoke de deploy sin credenciales», §Archivos, tabla de pruebas CA-6), `specs/002-despliegue-cloudflare/tasks.md` (fila **T04**), `docs/constitution.md`, `MEMORY.md`
- Alcance de edición (únicos archivos permitidos):
  - `scripts/deploy-smoke.mjs` (nuevo; `pnpm deploy:smoke` ya apunta aquí desde T01)
  - `scripts/deploy-smoke.test.mjs` (nuevo)
  - `packages/server/test/deploy/smoke.test.ts` (nuevo)
  - `specs/002-despliegue-cloudflare/checkpoints/T04.md`
- Criterios de aceptación: CA-6 (parte automatizable; las corridas contra staging y producción las hace el coordinador después) y CA-14.
- Pruebas esperadas:
  - `node --test scripts/deploy-smoke.test.mjs` → verde
  - `pnpm --filter @fo/server test -- test/deploy/smoke.test.ts` → verde
  - `pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T04.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t4r`

## Tarea

Implementa la fila **T04** según `plan.md` §Diseño 5. `scripts/api-smoke.mjs` **no** se toca.

1. **`scripts/deploy-smoke.mjs`:** URL obligatoria en `DEPLOY_BASE_URL`; valida que sea un origen (sin userinfo, ruta distinta de `/`, query ni fragmento); HTTP solo para loopback, HTTPS para el resto. Rechaza cualquier argumento. Sin URL por defecto, sin seguir redirecciones, con timeout por petición, mensajes seguros por paso (no imprime cuerpos ni headers completos) y `exitCode` 1 al fallar.
2. **Exactamente cuatro peticiones, en orden, sin reintentos** (tabla del plan): `GET /api/health` (200, `status: ok`, `x-request-id` no vacío, noindex); `GET /` (200, `text/html`, noindex); `GET /robots.txt` (200, `text/plain`, `User-agent: *` y `Disallow: /`, noindex); `POST /api/auth/sign-in/email` con `{"email":"deploy-smoke@invalid"}`, `Origin` = la URL, sin password, cookie, Authorization ni `x-captcha-response` → acepta **400** con `{code:"MISSING_RESPONSE", message:"Missing CAPTCHA response"}` o **429** (anótalo como «rechazado por límite»); en ambos, sin `Set-Cookie` y con noindex. Cualquier otro status o code falla.
3. **`scripts/deploy-smoke.test.mjs`:** servidor HTTP falso en puerto efímero que ejecuta el script como proceso hijo. Recorder: los cuatro métodos y paths en orden, un solo POST, cuerpo sin credenciales y headers prohibidos ausentes. Positivos: 400 MISSING_RESPONSE y 429. Fallos independientes: health mal, falta request-id, falta noindex (en cada paso), robots permisivo, captcha 200/403/500, code incorrecto en 400, redirect, timeout, error de red, URL inválida y argumentos. Un canario en los cuerpos no aparece en la salida.
4. **`packages/server/test/deploy/smoke.test.ts`** (Vitest con el pool de Workers, como el resto de `packages/server/test`; usa los helpers existentes): contra la app Hono con migraciones, reproduce el POST del smoke y compara snapshots antes/después de contenido y de `user`, `account`, `session`, `two_factor`, `verification` y `audit_log`. Solo se agrega una fila `login_failed` con el correo fijo, y `rate_limit` cambia según U-9. La cabecera noindex de Hono llega con T02 en paralelo: **no** la exijas en esta prueba.
5. Anota en el checkpoint cómo se correría a mano: `DEPLOY_BASE_URL=http://127.0.0.1:5310 pnpm deploy:smoke` contra `pnpm dev`. No levantes `pnpm dev` en esta tarea: lo valida el coordinador al integrar con T02.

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
- Al terminar o bloquearte: `hc send t4r "T04 implementer <estado>: specs/002-despliegue-cloudflare/checkpoints/T04.md"`.
