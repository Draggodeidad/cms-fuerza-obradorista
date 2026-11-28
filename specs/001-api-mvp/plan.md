# 001 — API del MVP · Plan

- Fecha: 2026-11-26 23:17 CST (America/Mexico_City)
- Autor: coordinador (Claude), a petición explícita del usuario de dejar el backlog completo en esta sesión · revisado por: coordinador contra `docs/constitution.md`
- Spec: `specs/001-api-mvp/spec.md`

> Los encargos citan secciones de este plan. Cada implementer **valida contra
> la versión instalada** cualquier detalle de API de terceros (Better Auth,
> vitest-pool-workers, Hono); si difiere, manda la librería y lo anota en su
> checkpoint.

## Contexto del código actual

- Verificado el 2026-11-26 23:06 CST en `chore/sdd-bootstrap` @ `83c789e`. No hay código de aplicación: no existen `package.json`, `apps/` ni `packages/`. Hay `PROYECTO.md`, `database.sql`, el flujo SDD (`docs/`, `scripts/sdd/`, `.claude/`, `.agents/`) y la prueba de humo `specs/000-sdd-smoke` (cerrada; `scripts/sdd/check.sh` → OK).
- Herramientas en la máquina: Node v26.2.0, pnpm 11.4.0, git 2.56, Python 3.14, `hc` 0.1.22, `herdr-app` 0.1.18 y `codex-cli` 0.169.0. **Sin** `wrangler` global ni `sqlite3`: Wrangler va como devDependency (`pnpm exec wrangler`).
- Nada se reutiliza salvo los scripts SDD. Todo se crea desde T00.

## Diseño

### Paquetes (`PROYECTO.md` §8)

| Paquete | Nombre | Contiene | Depende de |
|---------|--------|----------|------------|
| `packages/config` | `@fo/config` | `tsconfig.base.json` estricto (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`), ESLint flat, Prettier | — |
| `packages/shared` | `@fo/shared` | Zod, enums, errores, paginación, DTOs, contenido Tiptap, parser de embeds, `slugify`, `uuidv7`, `mediaUrl` | `zod` |
| `packages/db` | `@fo/db` | Esquema Drizzle (`src/schema/*.ts`), `migrations/`, `createDb(d1)`, seed | `drizzle-orm` |
| `packages/server` | `@fo/server` | App Hono, middleware, Better Auth, módulos, render de contenido, servicios públicos, `AppType` | shared, db |
| `apps/web` | `@fo/web` | SvelteKit mínimo + `adapter-cloudflare`; `hooks.server.ts` delega `/api/*` y `/media/*` a Hono; `wrangler.jsonc` | server |

`@fo/shared` exporta por subrutas (`"exports": { ".": …, "./*": "./src/*.ts" }`),
así ninguna tarea tiene que editar un *barrel* compartido.

### Servidor

```
packages/server/src/
  app.ts               createApp(): monta middleware, /api/health, /api/auth/*, /api/admin/<módulo>, /media/*; exporta AppType
  env.ts               tipo Env (DB, MEDIA, vars, secrets) y AppEnv de Hono (Variables: requestId, user, deps)
  http/                errors.ts (AppError→envelope), validator.ts (zValidator con hook → VALIDATION_ERROR),
                       request-id.ts, logger.ts, no-store.ts, security-headers.ts
  auth/                (T05) better-auth.ts (factory por petición), session.ts, require-role.ts, gates.ts
  content/             (T03) render.ts (JSON → HTML), embeds-html.ts (fachada)
  modules/<m>/         routes.ts → service.ts → repository.ts   (m ∈ users, media, posts, albums, social, settings, audit)
                       public-service.ts / public-repository.ts   (T06; solo lectura pública)
  public/index.ts      (T06) createPublicReader(deps) para las páginas públicas
test/                  setup (migraciones en D1 de Miniflare), helpers (fixtures, peticiones, sesiones por rol)
scripts/               (T05) seed-admin.ts
```

- **Por petición:** `createApp()` no guarda estado de módulo. Un middleware crea `deps = { db: createDb(env.DB), media: env.MEDIA, env, now, ctx }` y la instancia de Better Auth por petición (§7.4). Los servicios reciben `deps` y `actor` por parámetro.
- **Errores:** los servicios lanzan `AppError(code, message, details?)` y el `onError` central lo traduce con el catálogo de `@fo/shared/errors` (código → HTTP). Lo desconocido se responde 500 `INTERNAL_ERROR` y se registra con el `requestId`.
- **Validación:** solo `validator(target, schema)` de `http/validator.ts` (envuelve `@hono/zod-validator`). Las rutas no parsean a mano.
- **Auditoría:** `modules/audit/service.ts#record(deps, entry)` (T04). La llaman los servicios dentro de la misma operación; si la escritura es secundaria, va con `ctx.waitUntil` (§7.4). `user_email` se copia siempre.
- **Medios:** T04 deja `modules/media/{service,repository}.ts` con la **API de lectura** `getMediaByIds(deps, ids)` → `MediaItem[]`. Notas, álbumes y ajustes la usan para comprobar existencia y texto alternativo. T09 la amplía **sin cambiar su firma**.
- **Rutas de módulos:** T04 crea `modules/<m>/routes.ts` para los 7 módulos como routers vacíos ya montados en `app.ts`. Cada tarea de módulo llena su propio `routes.ts` y no toca `app.ts`. `AppType` se infiere del encadenamiento.
- **Contenido (T03):** el esquema Zod del documento Tiptap (lista cerrada) y el parser de embeds viven en `@fo/shared/content/*` (el editor también los usa). El render a HTML vive en `@fo/server/content/render.ts`, escrito a mano sobre la lista cerrada (sin DOM ni `@tiptap/html`), con escape de texto y atributos. Contrato de imagen: `{ type: "image", attrs: { mediaId, caption? } }`; el render recibe un *resolver* de medios por parámetro. Embed: `{ type: "embed", attrs: { provider, id, url } }`.
- **Better Auth (T05):** adaptador Drizzle sobre D1, `emailAndPassword` (`disableSignUp`, mínimo 12), plugins `admin`, `twoFactor` y `captcha` (Turnstile). `rateLimit` con `storage: "database"` y habilitado también fuera de producción, IP desde `cf-connecting-ip`. `user.additionalFields.mustChangePassword`, `trustedOrigins` desde `BETTER_AUTH_URL`. Un hook `before` bloquea `/sign-up/*` y `/admin/*`; los hooks de sesión y de error registran `login` y `login_failed`.
- **Gates (T05):** `requireRole(min)` → 401/403. Además, en `/api/admin/*`: admin sin `twoFactorEnabled` → `TWO_FACTOR_REQUIRED`; `mustChangePassword` → `PASSWORD_CHANGE_REQUIRED`. `/api/auth/*` queda fuera de los gates, así la cuenta puede configurarse.
- **Lectura pública (T06):** cada módulo tiene sus archivos `public-*`, que solo consultan `status = 'published'`. `public/index.ts` compone el lector que importará `apps/web` en sus `load`.
- **`/media/*` (T09):** `GET` lee de R2 por binding (`MEDIA`), con `Content-Type` guardado, `ETag` e `immutable`; 404 con el envelope.

### Pruebas

- **Unitarias (Node, Vitest):** `packages/shared` (esquemas, `slugify`, embeds) y funciones puras del servidor.
- **Integración (`@cloudflare/vitest-pool-workers`):** `packages/server` con D1 y R2 de Miniflare. El *setup* aplica `packages/db/migrations` con `applyD1Migrations`; cada archivo tiene almacenamiento aislado. Las peticiones se hacen con `app.request(path, init, env)`.
- **Sin red en las pruebas:** `siteverify` de Turnstile se intercepta (con el `fetchMock` de `cloudflare:test` o con la URL de verificación configurable del plugin `captcha`). Los secretos de prueba son constantes de prueba, marcadas como tales; nunca valores reales.
- **Helpers de sesión (T05):** `asAnon()`, `asEditor()`, `asAdmin()` (admin con 2FA) y `asAdminWithout2FA()`. Crean el usuario por la API de Better Auth e inician sesión de verdad; devuelven la cookie. Cada módulo los usa para su prueba de permisos (constitución IV.2).
- **Filtro por nombre:** cada módulo nombra su carpeta de pruebas como en la spec (`test/core`, `test/auth`, `test/posts`…), así `pnpm --filter @fo/server test -- <nombre>` corre solo lo suyo.
- **Arquitectura:** `scripts/check-architecture.mjs` (T00) se ejecuta dentro de `pnpm lint`. Falla si `routes` importa `repository`, si `repository` importa `service`/`routes`, o si un módulo importa `repository`/`public-repository` de otro.

### Propiedad de archivos (paralelismo sin conflictos)

| Archivo o zona compartida | Dueño único | Regla para los demás |
|---------------------------|-------------|----------------------|
| `package.json` (raíz y paquetes), `pnpm-lock.yaml`, `pnpm-workspace.yaml` | **T00** instala todas las dependencias de la API y define todos los scripts | Nadie los edita. ¿Falta algo? → bloqueo; el coordinador decide (ver abajo). |
| `tsconfig*`, `eslint.config.*`, `vitest.config.*`, `wrangler*.jsonc`, `apps/web/**`, `scripts/check-architecture.mjs` | T00 | Solo lectura. |
| `packages/db/**`, `database.sql` | T01 (después, solo T05 si Better Auth exige columnas: migración `0002_*` nueva) | Solo lectura. Nunca se edita una migración comprometida. |
| `packages/shared/src/{errors,pagination,enums,ids,slug,media,dto,auth,limits}.ts`, `docs/api/README.md` | T02 | Solo lectura; un cambio = tarea `fix` serial. |
| `packages/shared/src/content/**`, `packages/server/src/content/**`, `docs/api/content.md` | T03 | Solo lectura. |
| `packages/server/src/{app,env}.ts`, `src/http/**`, `modules/audit/service.ts`, `modules/media/` (lectura), `test/setup*`, `test/helpers/{db,request}.ts` | T04 | T05 puede editar `app.ts` (montar auth). Nadie más. |
| `packages/server/src/auth/**`, `scripts/seed-admin.ts`, `test/helpers/auth.ts`, `docs/api/auth.md` | T05 | Solo lectura. |
| `modules/*/public-*.ts`, `src/public/**`, `packages/shared/src/schemas/public.ts`, `docs/api/public.md` | T06 | Los módulos no editan `public-*`. |
| `modules/<m>/{routes,service,repository}.ts`, `packages/shared/src/schemas/<m>.ts`, `docs/api/<m>.md`, `test/<m>/**` | la tarea del módulo | Cada uno solo el suyo. `posts`: T10 y luego T11 (en serie). `media`: T09 amplía lo de T04 sin cambiar la firma de lectura. |
| `.github/workflows/**` | T07 | — |
| `docs/adr/**` | coordinador | Solo lectura para los workers. Una decisión nueva → bloqueo (ADR-0001). |
| `test/hardening/**`, `scripts/api-smoke.mjs`, sección *API* del `README.md` | T16 | — |

**Si una tarea necesita una dependencia, un script o un cambio fuera de su zona:**
el worker lo anota como bloqueo y para. El coordinador (1) lo amplía en esa
tarea si ninguna tarea activa toca ese archivo, y lo registra en el encargo; o (2) crea una
tarea `fix` serial antes de seguir. En `pnpm-lock.yaml` siempre aplica (2) mientras haya otra tarea
activa.

## Decisiones

| # | Decisión | Alternativa descartada | Motivo |
|---|----------|------------------------|--------|
| P-1 | Instalar en T00 todas las dependencias de la API: `hono`, `@hono/zod-validator`, `zod`, `drizzle-orm`, `drizzle-kit`, `better-auth`, `@better-auth/cli`, `uuidv7`, `vitest`, `@cloudflare/vitest-pool-workers`, `wrangler`, `@cloudflare/workers-types`, `@sveltejs/kit`, `svelte`, `vite`, `@sveltejs/adapter-cloudflare`, `@sveltejs/vite-plugin-svelte`, `svelte-check`, `typescript`, `eslint`, `typescript-eslint`, `eslint-plugin-svelte`, `prettier`, `prettier-plugin-svelte`, `tsx` | Cada tarea agrega lo suyo | Un lockfile editado en paralelo choca en cada `cherry-pick` (S-12). |
| P-2 | Migración inicial única con las 15 tablas + S-7, generada con `drizzle-kit` en T01 | Migración por módulo | Las tablas ya están diseñadas; una sola migración elimina conflictos entre módulos. |
| P-3 | Routers vacíos de los 7 módulos montados en T04 | Cada módulo edita `app.ts` | `app.ts` sería un punto de conflicto en cada integración. |
| P-4 | Usuarios por `/api/admin/users` sobre la API interna de Better Auth; `/api/auth/admin/*` bloqueado (S-2) | Usar los endpoints del plugin `admin` por HTTP | Las reglas de último admin y cuenta propia deben vivir en servicios (§11.2, capa 3) y quedar auditadas. |
| P-5 | Uso de medios con consultas de solo lectura en el repositorio de `media` (S-9) | Proveedores de uso por módulo | Evita la dependencia circular `posts ↔ media` y permite que T09 corra en paralelo con notas y álbumes. |
| P-6 | Render de contenido escrito a mano sobre la lista cerrada | `@tiptap/html` / `generateHTML` | Necesita DOM en Workers y abre la puerta a nodos fuera de la lista; a mano es seguro por construcción (§14). |
| P-7 | `/api/auth/*` con el formato de error de Better Auth; el panel usará su cliente | Normalizar al envelope propio | Normalizar requiere interceptar cada respuesta de la librería; es frágil ante actualizaciones. |
| P-8 | Lectura pública en archivos `public-*` por módulo y `public/index.ts` | Llamar desde las páginas a los mismos servicios del panel | Separa "solo publicado" por construcción y permite construirla en paralelo con los módulos (T06 tras T04). |
| P-9 | SvelteKit mínimo en T00 (sin Tailwind ni shadcn) para montar Hono | Worker solo de API | Respeta D-1 (un Worker) y prueba la delegación real desde `hooks.server.ts`. |
| P-10 | Sin despliegue en esta feature | Deploy a staging en T16 | No hay cuenta de Cloudflare ni IDs de staging; no es una decisión técnica abierta, sino un prerrequisito del usuario. |

Registradas como ADR, **aceptadas por el usuario** el 2026-11-26 23:45 CST (America/Mexico_City) (índice en `docs/adr/README.md`): P-4 → ADR-0015,
P-5 → ADR-0022, P-6 → ADR-0019, P-7 → ADR-0017 y P-8 → ADR-0025. Las decisiones confirmadas
de `PROYECTO.md` que este plan aplica están en ADR-0002…0031.

## Archivos

| Archivo | Cambio | Tarea |
|---------|--------|-------|
| `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `.npmrc`, `.nvmrc`, `.dev.vars.example`, `.prettierrc*`, `eslint.config.js`, `tsconfig.json`, `scripts/check-architecture.mjs`, `README.md` (sección Desarrollo) | crear | T00 |
| `packages/config/**`, esqueletos de `packages/{shared,db,server}` (package.json, tsconfig, vitest config), `apps/web/**` | crear | T00 |
| `packages/server/src/app.ts` (mínimo con `/api/health`), `packages/server/test/health.test.ts` | crear | T00 (lo amplía T04) |
| `packages/db/src/schema/*.ts`, `src/index.ts`, `migrations/0000_*.sql` (esquema), `0001_*.sql` (datos fijos), `drizzle.config.ts`, `src/seed.sql` (demo), `test/**`, `database.sql` | crear / cambiar (S-7) | T01 |
| `packages/shared/src/{errors,pagination,enums,ids,slug,media,dto,auth,limits}.ts`, `test/**`, `docs/api/README.md` | crear | T02 |
| `packages/shared/src/content/{schema,embeds}.ts`, `packages/server/src/content/**`, `docs/api/content.md` | crear | T03 |
| `packages/server/src/{app,env}.ts`, `src/http/**`, `src/modules/*/routes.ts` (vacíos), `modules/audit/{service,repository}.ts`, `modules/media/{service,repository}.ts` (lectura), `test/setup.ts`, `test/helpers/{db,request}.ts`, `test/core/**` | crear / cambiar | T04 |
| `packages/server/src/auth/**`, `src/app.ts` (montar auth y gates), `scripts/seed-admin.ts`, `test/helpers/auth.ts`, `test/auth/**`, `docs/api/auth.md` | crear / cambiar | T05 |
| `src/modules/{posts,albums,settings,social}/public-*.ts`, `src/public/index.ts`, `packages/shared/src/schemas/public.ts`, `test/public/**`, `docs/api/public.md` | crear | T06 |
| `.github/workflows/ci.yml` | crear | T07 |
| `src/modules/users/**`, `packages/shared/src/schemas/users.ts`, `test/users/**`, `docs/api/users.md` | crear | T08 |
| `src/modules/media/**`, `packages/shared/src/schemas/media.ts`, `test/media/**`, `docs/api/media.md` | crear / cambiar | T09 |
| `src/modules/posts/{routes,service,repository}.ts` (+ categorías), `packages/shared/src/schemas/posts.ts`, `test/posts/**`, `docs/api/posts.md` | crear | T10 → T11 |
| `src/modules/albums/**` (excepto `public-*`), `schemas/albums.ts`, `test/albums/**`, `docs/api/albums.md` | crear | T12 |
| `src/modules/social/**` (excepto `public-*`), `schemas/social.ts`, `test/social/**`, `docs/api/social.md` | crear | T13 |
| `src/modules/settings/**` (excepto `public-*`), `schemas/settings.ts`, `test/settings/**`, `docs/api/settings.md` | crear | T14 |
| `src/modules/audit/routes.ts` + consultas de lectura, `schemas/audit.ts`, `test/audit/**`, `docs/api/audit.md` | crear / cambiar | T15 |
| `packages/server/test/hardening/**`, `scripts/api-smoke.mjs`, `README.md` (sección API) | crear / cambiar | T16 |

## Pruebas por criterio

| CA | Prueba | Comando |
|----|--------|---------|
| CA-1 | `test/health.test.ts` + arranque con `pnpm dev` | `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build`; `curl localhost:<p>/api/health` |
| CA-2 | `packages/db/test/schema.test.ts` (tablas, CHECK, FK, seed) | `pnpm --filter @fo/db test`; `pnpm db:generate && git diff --exit-code packages/db` |
| CA-3 | `packages/shared/test/*.test.ts` | `pnpm --filter @fo/shared test` |
| CA-4 | `packages/shared/test/content*.test.ts`, `packages/server/test/content/**` | `pnpm --filter @fo/shared test && pnpm --filter @fo/server test -- content` |
| CA-5 | `test/core/**` (cabeceras, 400/404/500, log, auditoría) | `pnpm --filter @fo/server test -- core` |
| CA-6, CA-7 | `test/auth/**` | `pnpm --filter @fo/server test -- auth` |
| CA-8 | `test/public/**` | `pnpm --filter @fo/server test -- public` |
| CA-9 | revisión del YAML + comandos | ejecutar en local los pasos del workflow |
| CA-10 | `test/users/**` | `pnpm --filter @fo/server test -- users` |
| CA-11 | `test/media/**` (archivos de muestra generados en la prueba, no binarios en el repo) | `pnpm --filter @fo/server test -- media` |
| CA-12 | `test/posts/**` | `pnpm --filter @fo/server test -- posts` |
| CA-13 | `test/posts-state/**` | `pnpm --filter @fo/server test -- posts-state` |
| CA-14 | `test/albums/**` | `pnpm --filter @fo/server test -- albums` |
| CA-15 | `test/social/**` | `pnpm --filter @fo/server test -- social` |
| CA-16 | `test/settings/**` | `pnpm --filter @fo/server test -- settings` |
| CA-17 | `test/audit/**` | `pnpm --filter @fo/server test -- audit` |
| CA-18 | `test/hardening/{permissions-matrix,logs,audit-coverage,contracts}.test.ts`, `scripts/api-smoke.mjs` | `pnpm test`, `pnpm api:smoke` |

## Riesgos

| Riesgo | Mitigación |
|--------|------------|
| El sandbox de Codex no tiene red para `pnpm install` o para descargar `workerd` | T00 lo detecta al inicio. El worker lo reporta como bloqueo y el coordinador pregunta al usuario; no cambia permisos (MEMORY). Las tareas siguientes instalan desde el store de pnpm (`--offline` si hace falta). |
| Better Auth pide columnas distintas a `database.sql` | T05 corre `@better-auth/cli generate` y, si difiere, agrega la migración `0002_*` y actualiza `database.sql` (es el único que toca `packages/db` en su tanda). |
| Compatibilidad de Node 26 con `workerd`, `vitest-pool-workers` o `drizzle-kit` | T00 fija versiones que funcionan y las anota en `.nvmrc`/`engines`; si no hay combinación, bloqueo con evidencia. |
| CPU de scrypt en pruebas (login lento) | Los helpers crean una sesión por rol por archivo de prueba y la reutilizan. |
| `cherry-pick` con conflictos por archivos compartidos | Tabla de propiedad de archivos; el coordinador verifica `git diff --stat` contra el alcance antes de integrar. |
| Siete módulos en paralelo agotan el límite de Codex | Tope de despachos simultáneos (ver `tasks.md` §Tandas) y prioridad por camino crítico. |
| Vista previa de Turnstile o `siteverify` en `api:smoke` necesita red | `api:smoke` usa las claves de prueba de Cloudflare (siempre aprueban). Si no hay red, el coordinador lo corre en la máquina del usuario y lo anota. |

## Desglose propuesto

El tablero con tarjetas, tandas y camino crítico está en `tasks.md`
(17 tareas, T00–T16).

## Preguntas
- (ninguna bloqueante; supuestos S-1…S-12 en la spec)
