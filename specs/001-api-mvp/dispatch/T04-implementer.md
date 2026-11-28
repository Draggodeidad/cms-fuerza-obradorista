# Encargo T04 — implementer

- Feature: 001-api-mvp
- ID: T04
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `5b64a7c9689b921a94913783d9f923e91d694c22`
- Rama: `feat/001-t04-core`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T04`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T04 — Núcleo del servidor**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, `docs/api/README.md` (convenciones de T02), `PROYECTO.md` §7, §10.2, §14 y §16.5; ADR-0014, ADR-0016, ADR-0024, ADR-0027
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T04):
  - `packages/server/src/{app,env}.ts`
  - `packages/server/src/http/**`
  - `packages/server/src/modules/{users,media,posts,albums,social,settings,audit}/routes.ts` (routers vacíos)
  - `packages/server/src/modules/audit/{service,repository}.ts`
  - `packages/server/src/modules/media/{service,repository}.ts` (solo `getMediaByIds`)
  - `packages/server/test/{setup.ts,helpers/db.ts,helpers/request.ts,core/**}`
  - `packages/server/test/health.test.ts`
  - **Ampliado por el coordinador:** `packages/server/vitest.config.ts`, `packages/server/wrangler.test.jsonc`, `packages/server/src/index.ts`, `packages/server/test/env.d.ts`
  - **Segunda ampliación (coordinador, tras tu aviso):** `apps/web/wrangler.jsonc` (solo el valor de `MEDIA_BASE_URL` en los tres entornos → raíz, sin `/media`; nada más) y `apps/web/src/worker-configuration.d.ts` (regenerado con `pnpm --filter @fo/web types` si cambia)
  - `specs/001-api-mvp/checkpoints/T04.md`
- Criterios de aceptación: **CA-5** de la spec, más los de la tarjeta (excepción forzada sin traza; log sin la cookie enviada).
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- core` → verde
  - `pnpm --filter @fo/server test` → verde (incluidas `health` y las que existan)
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T04.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T04** de `specs/001-api-mvp/tasks.md` (plan §Servidor, §Pruebas, §Propiedad de archivos, P-3).

Entregable:
- `createApp()` (sin estado de módulo; sigue siendo invocable **sin argumentos** y con `.fetch(request, env, ctx)`: `apps/web/src/hooks.server.ts` lo llama así y no es de tu alcance) con: request-id (`x-request-id`, reutiliza uno entrante válido o genera UUID v7), logger JSON (una línea por petición con `requestId`, `method`, `path`, `status`, `durationMs`, `userId` — `null` hasta T05 —, **sin** cuerpos, query sensibles, cookies ni cabeceras de autorización), `secureHeaders`, `Cache-Control: private, no-store` en `/api/*`, deps por petición (`deps = { db: createDb(env.DB), media: env.MEDIA, env, now, ctx }` en `c.var`), `onError` y `notFound` con el envelope de `@fo/shared/errors`. Las cabeceras deben ir **también** en las respuestas de error y 404.
- `src/env.ts`: tipo `Env` (DB, MEDIA, vars y secretos; reutiliza los tipos generados en `apps/web/src/worker-configuration.d.ts` si encaja) y `AppEnv` de Hono (`Variables`: `requestId`, `user: AuthUser | null` — siempre `null` hasta T05 —, `deps`).
- `src/http/`: `errors.ts` (`AppError(code, message?, details?)` → envelope con el HTTP del catálogo; lo desconocido → 500 `INTERNAL_ERROR` sin traza, registrado con el `requestId`), `validator.ts` (envuelve `@hono/zod-validator`; error → 400 `VALIDATION_ERROR` con `details`), y middleware de request-id, logger, no-store y cabeceras.
- Routers vacíos de los 7 módulos montados en `app.ts`: `/api/admin/users`, `/api/admin/media` (y `/media` para el `GET /media/*` público que llenará T09 — puedes exportar dos routers desde `modules/media/routes.ts`), `/api/admin/posts` (+ categorías: `/api/admin/categories`; decide si van en `modules/posts/routes.ts` con dos routers y documéntalo), `/api/admin/albums`, `/api/admin/social-links`, `/api/admin/settings`, `/api/admin/audit-log`. Cada tarea de módulo llenará su `routes.ts` **sin tocar `app.ts`**, y `AppType` debe inferir sus rutas (encadenamiento `.route()`): comprueba con una prueba de tipos o un ejemplo que una ruta añadida en un router aparece en `AppType`. Deja preparado el punto donde T05 montará `/api/auth/*` y los gates (T05 sí puede editar `app.ts`).
- `modules/audit/{service,repository}.ts`: `record(deps, entry)` inserta en `audit_log` (copia `user_email`; `metadata` como JSON); acciones y entidades de `@fo/shared/enums`.
- `modules/media/{service,repository}.ts`: solo `getMediaByIds(deps, ids)` → `MediaItem[]` (URLs con `mediaUrl` y `MEDIA_BASE_URL`). T09 la ampliará sin cambiar la firma.
- Pruebas: `vitest.config.ts` con `readD1Migrations('../db/migrations')` y `setupFiles` (como hizo T01 en `packages/db/vitest.config.ts`); `test/setup.ts` aplica las migraciones en la D1 de Miniflare; `test/helpers/{db,request}.ts` (fixtures y peticiones con `app.request(path, init, env)` o `SELF`). Las pruebas de `test/content/**` que añade **T03 en paralelo** deben seguir funcionando con tu config (no dependen de la BD). Si añades bindings o secretos de prueba en `wrangler.test.jsonc`, usa constantes marcadas como de prueba, nunca valores reales.
- `src/index.ts`: exporta `createApp`, `AppType` y los tipos públicos necesarios.

Criterios observables (CA-5): toda respuesta de `/api/*` (también errores y 404) lleva `x-request-id`, `Cache-Control: private, no-store` y las cabeceras de seguridad; entrada inválida → 400 `VALIDATION_ERROR` con `details`; ruta inexistente → 404 `NOT_FOUND`; excepción no controlada → 500 `INTERNAL_ERROR` **sin traza** en el cuerpo (prueba que la fuerza); una línea de log JSON por petición con los campos pedidos y **sin** la cookie enviada (prueba que captura el log); `auditService.record()` inserta en `audit_log`. Para las pruebas que necesitan una ruta de ejemplo (validación, excepción), móntala solo en la app de prueba, no en producción.

## Instrucciones adicionales del coordinador
- T00 ya creó el lockfile: corre `pnpm install --frozen-lockfile` al empezar (store de pnpm compartido).
- Fuera de los archivos de tu alcance, **no edites** `package.json` (raíz ni de paquetes), `pnpm-lock.yaml`, `pnpm-workspace.yaml` ni configs fuera de tu alcance (`tsconfig*`, `eslint.config.*`, `wrangler*.jsonc`, `apps/web/**`, `scripts/check-architecture.mjs`…). Si los necesitas, marca bloqueo en tu checkpoint y avisa; el coordinador decide.
- No edites `docs/adr/**`, `PROYECTO.md`, `specs/**` (salvo tu checkpoint) ni archivos de otras tareas.
- Escribe el checkpoint **al iniciar** y después de cada avance verificable: rama, último commit, archivos sin commit, pruebas con resultado y hora (`scripts/sdd/now.sh`), bloqueo y siguiente acción concreta. Anota tu terminal (`echo $HC_TERMINAL_ID`) y el ID de sesión de Codex si lo ves.
- Commits locales acotados a tu alcance (Conventional Commits en español), identidad Git del usuario, **sin push y sin `Co-authored-by`**.
- No levantes servidores dev.
- Sin secretos en checkpoints, encargos ni commits; `.dev.vars` nunca se sube.
- Antes de avisar que terminaste, corre también `pnpm lint && pnpm typecheck` en tu worktree.
- Si `scripts/sdd/check.sh` aplica, usa la versión del worktree (ya corregida).

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t1y "T04 implementer <estado>: specs/001-api-mvp/checkpoints/T04.md"`.
