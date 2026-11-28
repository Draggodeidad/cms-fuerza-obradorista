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

## Seguimiento 2026-11-28 (T20, T21, T23, T24)

### Base, alcance y decisiones confirmadas

Inspección sobre `feat/001-seguimiento` @ `2b8b123` (base funcional de la spec
`bf71d41`). Este apartado agrega el diseño de CA-19…CA-22 y S-14; conserva el
plan original como registro histórico. Las tarjetas T20/T21 todavía contienen
sus alternativas anteriores: el coordinador actualizará `tasks.md` antes de
implementar. No se cambian tablas, migraciones aplicadas ni endpoints de auth.

La decisión del usuario en las últimas seis entradas de `MEMORY.md` exige:
mutación D1 y auditoría juntas en servicios propios; Better Auth queda como
riesgo aceptado; re-render iniciado por una acción del usuario; spike frontend
sin integración; corregir el grafo de producción sin ocultar alertas. S-13 está
confirmado: ninguna tarea reabre endpoints de Better Auth.

**Prerrequisito documental confirmado por t1y durante PLAN2:** el coordinador
alineará ADR-0024 y `PROYECTO.md` §7.4 antes del despacho de T20. Su redacción
actual aún permite presentar la bitácora como trabajo secundario; no describe
la nueva atomicidad. El coordinador también confirmó conservar el orden actual
con R2 y documentar que el rollback solo cubre D1. No es un bloqueo del plan.

### T20: inventario y contexto actual (CA-19)

Las referencias de esta sección corresponden al commit inspeccionado. Inventario
exhaustivo de las **23 llamadas** a `record(...)` en `packages/server/src` (la
definición `audit/service.ts:28` no cuenta como llamada). **Ninguna** comparte
hoy la transacción de su mutación con `audit_log`.

| Módulo y función; llamada | Mutación previa y situación actual |
|---|---|
| `posts/service.ts:186`, `createPost` | `repository.insert` (`:168`); INSERT del borrador confirmado antes de auditar. |
| `posts/service.ts:252`, `updatePost` | `repository.update` (`:236`); CAS por `updatedAt`. Al cambiar slug publicado, redirect + UPDATE ya tienen batch (`posts/repository.ts:94–136`), pero la auditoría queda fuera. |
| `posts/service.ts:349`, `transitionPost` | `repository.transition` (`:321`); UPDATE con estado y versión (`posts/repository.ts:139–156`), luego auditoría. |
| `posts/service.ts:368`, `deletePost` | DELETE RETURNING (`posts/repository.ts:159`); CASCADE de redirects en D1; auditoría posterior. |
| `posts/categories.service.ts:44`, `renameCategory` | `repository.rename` (`:36`); UPDATE con versión (`categories.repository.ts:19–31`), luego auditoría. |
| `albums/service.ts:92`, helper privado `audit` | Un único punto `record` para ocho operaciones; detalle debajo. |
| `media/service.ts:98`, `uploadMedia` | Dos `R2.put`, INSERT D1 (`:77–97`), luego auditoría. Compensa manualmente fila y objetos (`:106–113`); no es transacción. |
| `media/service.ts:126`, `patchMedia` | UPDATE RETURNING (`:124`; `media/repository.ts:52`), luego auditoría. |
| `media/service.ts:152`, `deleteMedia` | Consulta de usos, `R2.delete` (`:150`), DELETE D1 (`:151`), luego auditoría. |
| `social/service.ts:61`, `createSocialLink` | INSERT (`:50`), luego auditoría. |
| `social/service.ts:87`, `updateSocialLink` | UPDATE RETURNING (`:78`), luego auditoría. |
| `social/service.ts:106`, `deleteSocialLink` | DELETE RETURNING (`:104`), luego auditoría. |
| `social/service.ts:134`, `reorderSocialLinks` | `repository.reorder` (`:133`): batch de UPDATE por ID (`social/repository.ts:60–69`), luego auditoría; incluso lista vacía se audita hoy. |
| `settings/service.ts:160`, `updateSettings` | Render de ambos documentos y UPDATE CAS (`:128–159`; `settings/repository.ts:17–27`), luego auditoría. |
| `users/service.ts:103`, `createUser` | Better Auth `api.createUser` (`:94–102`); fuera de T20. |
| `users/service.ts:161`, `changeUserRole` | Better Auth `api.setRole` (`:155–160`); para degradar usa adaptador local con guarda SQL (`:118–135`); fuera de T20. |
| `users/service.ts:193`, `banUser` | Better Auth `api.banUser` (`:187–192`), guarda SQL y revocación de sesiones; fuera de T20. |
| `users/service.ts:214`, `unbanUser` | Better Auth `api.unbanUser` (`:211`); fuera de T20. |
| `users/service.ts:250`, `resetUserPassword` | Tres llamadas Better Auth: marcar cambio obligatorio, contraseña, revocar sesiones (`:235–249`); fuera de T20. |
| `auth/handler.ts:79`, `authHandler` | Tras `auth.handler` (`:48`): cambios de 2FA, contraseña y revocación de otras sesiones (`:50–90`); fuera de T20. |
| `auth/handler.ts:94`, `authHandler` | Login fallido (contraseña o segundo factor) después de respuesta no exitosa (`:93–103`); puede haber cambios de límites/intentos dentro de Better Auth; fuera de T20. |
| `auth/handler.ts:106`, `authHandler` | Cierre de sesión exitoso después de Better Auth (`:105–112`); fuera de T20. |
| `auth/better-auth.ts:61`, hook `fo-auth-audit` de `createAuth` | Sesión nueva exitosa (`:55–69`), después de autenticación; fuera de T20. |

En la tabla anterior las rutas son relativas a `packages/server/src/modules/`,
salvo `auth/*`, relativas a `packages/server/src/`.

Expansión de la llamada indirecta de álbumes (`modules/albums/service.ts`):

| Función; invocación del helper | Mutación anterior |
|---|---|
| `createAlbum:170` | `repository.insert:153`. |
| `updateAlbum:217` | `repository.update:205`, guarda de versión. |
| `transitionAlbum:277` | `repository.update:262`, validación de transición previa y guarda de versión; la versión cambia en cada escritura del servicio (`nextVersion:76`). |
| `deleteAlbum:291` | `repository.remove:289`, DELETE con versión y CASCADE de fotos. |
| `addPhotos:328` | `repository.mutatePhotos:316`: fotos + versión del álbum en batch. |
| `orderPhotos:359` | `repository.mutatePhotos:352`: órdenes + versión en batch. |
| `updatePhoto:382` | `repository.mutatePhotos:375`: pie + versión en batch. |
| `removePhoto:407` | `repository.mutatePhotos:397`: quitar foto, limpiar portada si corresponde y versión en batch. |

### T20: API de auditoría y composición del batch

1. `modules/audit/service.ts` expone **`auditInsert(deps, entry, options?)`**,
   síncrona, sin ejecutar SQL. Centraliza exactamente la preparación actual:
   UUID v7, copia de correo, acción/entidad, JSON de metadata, IP y fecha
   (`audit/service.ts:15–41`). Devuelve un builder Drizzle aceptado por
   `deps.db.batch`, nunca una promesa ya ejecutada ni un `D1PreparedStatement`
   mezclado con builders. `options.onlyIfChanged` selecciona la variante
   condicional; su SQL se construye en `audit/repository.ts`, no en servicios.
   Mantener `record(deps, entry): Promise<void>` como `await auditInsert(...)`
   para auth/users y compatibilidad con pruebas actuales. No importa repositorios
   ajenos ni usa `waitUntil` en las operaciones CA-19.
2. Los repositorios de dominio exponen constructores de sentencias sin `async`
   ni `await`: INSERT/UPDATE/DELETE RETURNING, redirects y fotos. Los servicios
   validan, preparan `AuditEntry` y componen **un único** `deps.db.batch` con
   esos builders y `auditInsert`. El servicio decide el evento; cada repositorio
   conserva su SQL y sus tablas. No pasar callbacks que ejecuten un segundo
   batch, ni importar `audit/repository` desde otro módulo. Tipar las tuplas y
   resultados con los tipos reales de Drizzle; sin `any` ni cast indiscriminado.
3. Patrón normal: `[mutationReturning, auditInsert(..., {onlyIfChanged:true})]`.
   El SQL de auditoría equivale a `INSERT INTO audit_log (...) SELECT <valores
   parametrizados> FROM (SELECT 1) WHERE changes() > 0`. No depende de que la
   entidad todavía exista: también funciona tras DELETE. Todos los datos vienen
   de parámetros; conservar conversiones Drizzle de booleanos/fechas.
4. Consumir las filas RETURNING del **mismo batch** para decidir éxito o el error
   actual: `EDIT_CONFLICT`, `INVALID_TRANSITION` o `NOT_FOUND` según la operación.
   Un UPDATE/DELETE de cero filas no es un error SQL: por eso necesita auditoría
   condicional. Una relectura posterior puede servir para DTO o diagnóstico,
   pero no decide si insertar auditoría: ya sería tarde para la atomicidad.
5. Creaciones: generar ID antes de construir ambos statements. Mantener reintento
   de slug generado y mapeo específico `SLUG_TAKEN`; un fallo de auditoría nunca
   debe confundirse con colisión de slug ni disparar un bucle de reintentos
   (`posts/repository.ts:168`, `albums/repository.ts:179`).

**Evidencia experimental, no solo analogía con SQLite.** En
`/tmp/fo-plan2-d1/{vitest.config.ts,batch.test.ts,result.txt}` se ejecutó el pool
`@cloudflare/vitest-pool-workers@0.23.0` con D1 de Miniflare, Vitest 4.1.12,
Drizzle 0.45.4 y `compatibilityDate: 2026-08-22`; sin cambiar el repo:

```sh
node /home/dragodeidad/Documents/fuerza-obradorista/packages/server/node_modules/vitest/vitest.mjs run \
  --config /tmp/fo-plan2-d1/vitest.config.ts --root /tmp/fo-plan2-d1
```

Resultado: **9/9 verdes**. Casos: UPDATE ganador con RETURNING y auditoría;
UPDATE de cero filas incluso después de otro INSERT exitoso; DELETE auditado;
`EXISTS` con versión vigente/vencida antes de mutar; trigger que aborta auditoría
y revierte varias escrituras; DML intermedio que demuestra un falso positivo;
dos eliminaciones concurrentes tipo último admin con un solo ganador/auditoría;
INSERT SELECT genérico construido con Drizzle tras DELETE; UPDATE de orden mediante
`json_each` con un evento global. No se probó D1 remoto.
La [documentación de D1](https://developers.cloudflare.com/d1/worker-api/d1-database/#batch)
confirma ejecución secuencial y rollback del batch ante error.

**Invariante crítico:** `changes()` consulta la mutación inmediatamente anterior;
no insertar otro DML entre la escritura decisiva y su auditoría, ni usar el
contador de la última foto como indicador de toda la operación. El test negativo
produce una fila falsa si entre el UPDATE perdedor y audit se inserta otra fila.
Un SELECT no es una prueba de mutación; tampoco usar `total_changes()` acumulado.

**Alternativa evaluada:** `INSERT … SELECT … WHERE EXISTS(<misma guarda>)`
**antes** de mutar también pasó el spike y queda dentro del rollback. Es válida
si se necesita un testigo previo, repitiendo exactamente ID/versión/estado.
Se prefiere `changes()` adyacente por evitar duplicar predicados y por DELETE.
`EXISTS` después con solo ID/estado es insuficiente: puede observar la fila del
ganador y auditar al perdedor; comprobar una versión nueva calculada en la app
también puede colisionar entre dos escritores. Releer y llamar a `record` después
se descarta: conserva el fallo que CA-19 exige resolver.

### T20: guardas, varias sentencias y límites con R2

- **Versiones/transiciones.** Conservar el CAS `id + updatedAt` en notas,
  categorías, ajustes y álbumes; `updatedAt = max(now, anterior + 1 ms)`. En
  transiciones de notas conservar también estado (`posts/repository.ts:149–153`);
  en álbumes añadir estado a la guarda de transición para hacer explícita la
  misma condición comprobada por el servicio. No sustituir esas condiciones por
  un SELECT seguido de UPDATE incondicional. Si la guarda pierde, RETURNING vacío,
  ninguna auditoría, y el 409 existente. DELETE también debe devolver filas.
- **Slug de nota publicada.** Mantener orden actual: INSERT condicional de
  redirect con la versión anterior + UPDATE CAS RETURNING + auditoría condicional
  adyacente. Si no cambia slug, omitir solo el redirect. Si se publica tras haber
  cambiado el slug en borrador, no inventar una redirección nueva: la publicación
  actual solo actualiza estado/HTML (`posts/service.ts:301–359`). Un trigger de
  auditoría debe revertir tanto redirect como UPDATE.
- **Álbum/fotos.** Conservar `mutatePhotos` como unidad lógica: sentencias de
  añadir/ordenar/editar/quitar fotos guardadas por EXISTS de versión anterior,
  UPDATE de versión/portada del álbum al final y, justo después, auditoría.
  Evidencia: `albums/repository.ts:89–173`. Incluso sin fotos que actualizar,
  ejecutar UPDATE del álbum + auditoría. Consumir la posición RETURNING del
  álbum antes del resultado de audit; no usar el último resultado del batch como
  hace hoy `:172`. DELETE del álbum y CASCADE de fotos quedan con su auditoría.
- **Redes/reordenar.** Sustituir el batch interno (`social/repository.ts:60`)
  por un UPDATE RETURNING que asigne el orden desde `json_each(<ids JSON
  parametrizado>)`, seguido inmediatamente de audit condicional. Un parámetro
  JSON contiene la lista; el índice `key` se convierte a INTEGER para `sortOrder`;
  el WHERE restringe a los IDs de esa lista. El noveno caso del spike comprobó
  este UPDATE sobre D1. Evita un CASE con un parámetro por ID y conserva un solo
  evento global con `metadata.change="order"` e `ids`. Si todos los IDs ya se
  borraron, cero filas y cero audit; si queda alguno, el evento registra la
  operación sobre esas filas. La lista vacía devuelve `{ids:[]}` sin escritura
  ni auditoría (CA-19: cero mutaciones, cero filas). Mantener validación de lista
  completa/sin duplicados (`social/service.ts:121`). CA-19 no convierte el orden
  en una operación CAS de toda la colección; crear/borrar redes tras validar la
  lista sigue siendo un riesgo existente.
- **Subida R2.** Mantener validar ambos archivos → `put` original → `put`
  miniatura → batch `[INSERT media RETURNING, audit]`. Si falla cualquiera de
  los puts o el batch, borrar ambas claves de R2; el batch ya revierte D1, así
  que eliminar la compensación manual de una fila supuestamente confirmada.
  Esperar la compensación, registrar fallo de limpieza sin secretos y preservar
  el fallo original. No devolver éxito antes del batch. Un fallo de compensación
  puede dejar objetos huérfanos: D1/R2 no comparten transacción.
- **Borrado R2.** Conservar lo confirmado por t1y: validar usos → `R2.delete`
  idempotente de ambas claves → batch `[DELETE media RETURNING, audit]`.
  Fallo total/parcial de R2: 500, fila D1 con claves intacta y ninguna auditoría;
  reintentar DELETE como ya prueban `test/media/media.test.ts:542–589`. Fallo del
  batch/auditoría **después** del borrado R2: 500, fila D1 conservada y sin evento,
  pero objetos posiblemente ausentes; el reintento puede completar el borrado.
  CA-19 garantiza rollback de la mutación **D1**, no restauración de blobs.
  Cambiar a D1 primero dejaría objetos huérfanos sin fila con sus claves cuando
  R2 falle y rompería la recuperación actual; se descarta en esta tarea.
  La carrera entre comprobar usos y crear una referencia sigue siendo un riesgo
  existente, especialmente las referencias JSON sin FK; no afirmar exclusión
  transaccional entre R2 y escritores de contenido.
- **Último admin, excluido por defecto.** Hoy `users/repository.ts:48–69` incluye
  el COUNT de admins activos dentro del UPDATE. `users/service.ts:118–135`
  intercepta la escritura del adaptador de Better Auth; auditar después sigue
  sin ser atómico y se acepta. El spike comprobó que, **si** se migra una acción
  propia al batch, `[UPDATE con COUNT > 1 RETURNING, audit WHERE changes()>0]`
  deja un solo ganador y una sola fila. Nunca trasladar el COUNT fuera del SQL.

**Opción separada, fuera de CA-19/T20:** cambiar solo `changeUserRole` para usar
UPDATE propio guardado + auditoría en batch (promoción también). La ruta y el
servicio conservan admin/no actuar sobre sí mismo, Zod y `LAST_ADMIN`; la guarda
incluye la condición de admin activo actual. Riesgo: se omiten permisos, hooks,
normalización de roles y comportamiento futuro de `api.setRole`
(`better-auth/dist/plugins/admin/routes.mjs:45–79` de la versión instalada).
Además ADR-0015 prescribe gestionar usuarios sobre Better Auth. Requiere tarea
y decisión explícitas del coordinador/usuario; no se implementa como atajo de
T20. Ban/reset/create no son simples UPDATE: tienen sesiones y credenciales.
`auth/handler.ts`, `auth/better-auth.ts` y `modules/users/service.ts` permanecen
fuera del alcance de cambios; `record` se conserva para todos ellos.

### T21: aviso de HTML pendiente y re-render explícito (CA-20, S-14)

**Consulta y respuesta PATCH.** Añadir `staleContentForMedia(deps, mediaId)` a
`modules/media/repository.ts`. Es solo lectura sobre otras tablas, como ya hace
`usage:65–109`: notas con `status='published'` y
`instr(content_json, '"mediaId":"<uuid>"') > 0`; fila de ajustes `id=1` con la
misma búsqueda en `about_content_json` y `privacy_content_json`. Buscar el ID
completo y parametrizado; `JSON.stringify` compacto es el contrato de ADR-0022.
No devolver portadas, álbumes, hero u OG: esos campos se resuelven como medios y
no incrustan el alt en estos HTML. Los ajustes carecen de estado de publicación:
ambos documentos guardados son el contenido público.

Reutilizar un subconjunto explícito de tipos de `MediaUsage`, en
`packages/shared/src/schemas/media.ts`: `post_content`,
`settings_about_content`, `settings_privacy_content`. Cada elemento tiene
`{type,id,title}`; notas con su ID/título, ajustes con `id:"1"` y título legible
(`aboutTitle` o "Aviso de privacidad"). Una entrada por documento, aunque una
imagen se repita; orden estable por tipo/ID. El PATCH conserva el MediaItem en
la raíz y añade **siempre** `staleContent: [...]` (tipo de respuesta compartido,
por ejemplo `MediaPatchResult`). Solo consultar si `altText` está presente y es
distinto del valor guardado antes del UPDATE; crédito solo, alt idéntico o sin
usos → `[]`. Un editor recibe también los usos de ajustes: puede avisar al admin,
pero solo puede invocar el re-render de notas (S-14).

Para que la comparación del alt describa la escritura real, leer el medio actual
y usar un CAS interno con su `updatedAt` en la mutación de T20; no exigir un
`updatedAt` nuevo al cliente de medios. Si se pierde esa versión, devolver
`EDIT_CONFLICT` sin auditar; no comparar dos lecturas ajenas a la escritura.
Calcular la versión nueva de forma monótona. La lista de usos se obtiene tras el
batch exitoso y es informativa: no garantiza que nadie edite contenido después.

**`POST /api/admin/posts/rerender` (E+).** Ruta literal `/rerender`, declarada en
la cadena Hono y con `requireRole('editor')`, antes de rutas parametrizadas.
Zod compartido en `schemas/posts.ts`: objeto estricto `{ids: uuid[]}` con 1–50
IDs, sin duplicados; consulta vacía estricta; sin `contentHtml` ni JSON del cliente.
Respuesta tipada: `{updated:[{id,updatedAt}],skipped:[id]}` en orden de entrada.
Servicio `rerenderPosts(deps, actor, input)`:

1. Cargar cada nota por su repositorio. Si no existe o no está publicada, añadir
   a `skipped` sin escribir ni auditar. No publicar/restaurar ni modificar slugs.
2. Validar el JSON almacenado y usar `collectMediaIds` + `getMediaByIds` del
   **servicio** de medios; reutilizar la preparación/render actual
   (`posts/service.ts:102–128`, `content/render.ts:105–161`). Se resuelven alt,
   URLs y dimensiones vigentes; no copiar HTML del cliente ni añadir otro render.
3. Actualizar solo HTML, `updatedBy` y `updatedAt=max(now, anterior+1 ms)`, con
   guarda ID + versión leída + estado publicado. Cada nota usa un batch de T20
   con su auditoría `update post`, `metadata.change="content_rerendered"`.
   Mantener JSON, slug, `publishedAt`, estado y resto de campos.
4. Usar RETURNING para construir `updated`. Si una carrera dejó cero filas,
   releer **solo para clasificar/reintentar**, nunca para auditar: inexistente o
   no publicada → `skipped`; aún publicada → preparar de nuevo desde la versión
   actual y reintentar una vez; si vuelve a cambiar, 409 `EDIT_CONFLICT`. Ninguna
   escritura sobre una versión vencida ni auditoría del intento perdedor.

La atomicidad exigida es **por nota**, no por el conjunto de 50 IDs. Un fallo
posterior puede dejar notas anteriores ya actualizadas/auditadas; documentarlo
en `docs/api/posts.md`. El cliente puede repetir la lista completa: no duplica
entidades ni publica contenido, aunque cada re-render exitoso crea una nueva
versión y su evento. La alternativa de una transacción SQL larga con todos los
renders y reintentos se descarta: el render ocurre en aplicación, fuera de D1,
y la spec no exige atomicidad del lote de IDs. Ante imagen desaparecida, usar el
error de validación actual, no `skipped` (reservado para ausentes/no publicadas).

**`POST /api/admin/settings/rerender` (A).** `requireRole('admin')`, consulta
vacía y cuerpo `{}` estrictos validados con Zod en `schemas/settings.ts` (sin
`updatedAt` del cliente, porque no envía una edición). Servicio
`rerenderSettings` carga la fila vigente, normaliza `{}` del seed con
`readContent` (`settings/service.ts:19–29`), valida ambos documentos, reúne sus
medios y llama a `getMediaByIds`/`renderContent` como `updateSettings:107–132`.
UPDATE solo de ambos HTML, `updatedBy` y versión monótona, CAS con versión leída;
un batch con auditoría `update site_settings`, `entityId:"1"`,
`metadata.change="content_rerendered"`. Devuelve `SiteSettingsDetail` completo
con versión nueva. Cero filas → 409 `EDIT_CONFLICT` y sin auditoría. No hay
`skipped` en este endpoint: es una fila única; si falta → 404.

**Mensaje compartido de conflicto:** en `packages/shared/src/errors.ts:60`,
reemplazar el texto por:

> Este contenido cambió por otra persona o por una actualización automática. Recarga antes de guardar.

Aplica a notas y ajustes sin introducir un código distinto. Probar que una
nota/ajustes abiertos antes del re-render rechazan el PATCH/PUT con versión vieja
y muestran este mensaje; no basta probar que la fecha de la respuesta cambió.

**Sin ciclo ni render en lectura.** ADR-0018 ordena generar HTML al guardar,
ADR-0022 autoriza consultas de uso de medios y prohíbe `media → posts/settings`,
y `PROYECTO.md:390` (§9.3) confirma el HTML persistido. El PATCH de medios
únicamente informa; una acción posterior del panel llama al servicio dueño del
contenido por su endpoint. Las dependencias siguen `posts/settings → media`.
Las lecturas públicas continúan devolviendo `row.contentHtml`
(`modules/posts/public-service.ts:90`) y `settings.privacyContentHtml`
(`modules/settings/public-service.ts:42`). No se editan los módulos `public-*` ni
se introduce re-render en GET, tareas en segundo plano o llamadas desde medios.

**Documentación y endurecimiento.** Actualizar `docs/api/media.md` (PATCH,
tipos y ejemplo del aviso), `posts.md` y `settings.md` (endpoints, permisos,
respuestas, skipped, concurrencia), `content.md` (HTML persistido y acción
explícita), `README.md` de esa carpeta (texto de EDIT_CONFLICT y contratos).
`docs/api/audit.md` documenta la metadata y el límite de Better Auth en T20.

La matriz de T16 está en `packages/server/test/hardening/routes.ts:10–64` y
`permissions-matrix.test.ts:63`; el inventario compara todas las rutas montadas.
Añadir filas para ambos endpoints y flujos exitosos a
`hardening/audit-coverage.test.ts` (su helper `mutation:44` verifica eventos).
Posts: sin sesión 401; editor/admin 200 con cuerpo válido; settings: sin sesión
401, editor 403, admin 200; admin sin 2FA 403 en ambos. Matriz con cuerpos vacíos:
posts debe llegar a 400 de Zod para los roles permitidos, settings admite `{}`.
Mantener gates de cambio de contraseña y pruebas de S-13 intactos. Añadir
inferencia `hc<AppType>` en `test/core/app-type.test.ts` para ambas rutas.

### T23: spike frontend aislado (CA-21)

Rama propuesta `feat/001-T23-frontend-spike`, worktree propio creado por el
coordinador **después de T24**, partiendo de su lockfile corregido. No se integra,
no se publica y sus cambios de dependencias no se copian a la rama de API.
PLAN2 no instala estos paquetes: solo consultó `pnpm view <paquete> version
peerDependencies --json` en el registro para fijar candidatos concretos.

| Paquete | Versión candidata | Compatibilidad declarada que comprobar |
|---|---|---|
| `tailwindcss`, `@tailwindcss/vite` | 4.3.5 ambos | Plugin Vite declara `^5.2.0 || ^6 || ^7 || ^8`. |
| `shadcn-svelte` (CLI de generación) | 1.8.2 | Svelte `^5.0.0`; registrar también fecha/revisión del componente generado, porque fijar CLI no fija su registro remoto. |
| `bits-ui` | 2.22.0 | Svelte `^5.33.0`; resolver su peer `@internationalized/date` compatible con `^3.8.1` y fijar lo resuelto. |
| `sveltekit-superforms` | 3.1.0 | Kit `^2.12.0 || ^3.0.0`, Svelte `^5.56.4`, Zod `^3.25.0 || ^4.0.0`. |
| `formsnap` | 2.1.0 | Svelte `^5.0.0`, Superforms `^2.19.0 || ^3.0.0`. |
| `@fo/shared`, `zod` | `workspace:*`, 4.6.7 | Importación directa del esquema compartido y misma versión Zod que la API. |

Base que no se cambia para aparentar éxito: SvelteKit **3.4.1**, Svelte **5.59.2**,
Vite **8.4.0**, adapter-cloudflare **9.0.1**, plugin-svelte **7.3.2**
(`apps/web/package.json:17–26`). Los peers compatibles son una condición
necesaria; no prueban SSR, tipos ni funcionamiento. Consultar las instrucciones
vigentes de [shadcn-svelte](https://www.shadcn-svelte.com/docs/installation/sveltekit),
[Superforms](https://superforms.rocks/get-started) y
[Formsnap](https://formsnap.dev/docs/quick-start), contrastando imports/adaptador
Zod con **3.1.0 instalado**: el tutorial consultado de Superforms todavía se
rotula "Version 2". No aplicar ejemplos de otra versión sin comprobarlos.

Archivos previstos, solo en la rama del spike:

- `apps/web/package.json`, `pnpm-lock.yaml` y, si lo exige la generación,
  `pnpm-workspace.yaml`: dependencias exactas y reglas de build necesarias;
  no ampliar permisos de build indiscriminadamente.
- `apps/web/vite.config.ts`: añadir plugin Tailwind junto al plugin SvelteKit
  actual (configuración inline de Kit 3); `src/app.css` con `@import
  "tailwindcss"` y tokens `@theme`; `src/routes/+layout.svelte` importa CSS.
- `apps/web/components.json`, `src/lib/utils.ts`,
  `src/lib/components/ui/{button,input,checkbox,form}/**`: código generado de
  shadcn-svelte; Checkbox ejercita Bits UI, además de Input/Button/Form.
- `apps/web/src/routes/spike-form/{+page.server.ts,+page.svelte}` y prueba de
  formulario (por ejemplo `test/spike-form.test.ts` y configuración mínima
  local si se necesita). Sin cambios en `packages/shared` ni servidores.

Formulario sin persistencia: reutilizar `createSocialLinkSchema` de
`@fo/shared/schemas/social` (plataforma, URL https, visible); no duplicarlo ni
reducirlo a otro esquema local. `load`/acción inicializan y validan con el
adaptador Zod de la versión instalada; acción inválida retorna 400 con errores
y valores preservados, válida confirma éxito sin tocar D1. Superforms en el
cliente y campos/errores de Formsnap, con el Checkbox generado y bindings de
Svelte 5/runes. Evitar usar el esquema completo de ajustes solo para un campo.

Prueba automatizada mínima: POST de formulario con URL `http://…` → error en
`url` y sin éxito; URL `https://…` con plataforma permitida → éxito y datos
validados. Verificar en navegador el mismo flujo con `use:enhance` y, sin JS,
el POST progresivo; etiquetas, error asociado, navegación con Tab y Checkbox
con espacio; sin avisos de hidratación/SSR. Usar fixture de prueba, sin credenciales.

Éxito: `pnpm --filter @fo/web typecheck` (incluye `svelte-check`), `pnpm build`
y prueba del formulario verdes, más comprobación de navegador registrada.
Guardar versiones efectivamente resueltas, comandos y evidencias en
`checkpoints/T23.md`. Bloqueo: incompatibilidad de peers/tipos/SSR/API con error
reproducible y paso mínimo; registrar alternativa compatible de la misma familia
o corrección upstream, sin bajar Kit/Svelte ni reemplazar librerías por código
propio en silencio. No afirmar éxito con solo una instalación o un build.

### T24: grafo de producción y corrección mínima (CA-22)

Evidencia del árbol actual: `packages/db/package.json:22` ya tiene
`drizzle-kit@0.31.11` en **devDependencies**; `packages/server/package.json:19`
trae `better-auth@1.7.28` como dependency. Su manifest instalado declara
`drizzle-kit` como **peer opcional**, rango `>=0.31.4 || >=1.0.0-beta.1`.
pnpm 11.4.0 lo satisface desde el workspace y lo incorpora al snapshot de
Better Auth (`pnpm-lock.yaml:134`, `:5248`, `:5269`). Un peer opcional puede
resolverse si está disponible: opcional no significa que se excluya de
producción. `pnpm why --prod drizzle-kit` muestra `@fo/server → better-auth →
drizzle-kit`; `pnpm audit --prod --json` identifica `dev:false`, `optional:true`:

```text
packages__server > better-auth > drizzle-kit > @esbuild-kit/esm-loader
  > @esbuild-kit/core-utils > esbuild@0.18.20
```

PLAN2 usó una copia de `git archive HEAD` en `/tmp/fo-plan2-pnpm`, sin secretos,
sin editar manifest/lockfile del repo ni instalar frontend. Comparaciones reales
con pnpm 11.4.0:

| Variante | Resultado observado |
|---|---|
| Base | `audit --prod`: 1 moderada, esbuild ≤0.24.2; 362 dependencias totales del reporte. |
| `overrides: {'better-auth@1.7.28>drizzle-kit':'-'}` | `install --lockfile-only --offline --ignore-scripts` pasa, pero el peer cambia a `*` y sigue resuelto; audit conserva 1 moderada. No sirve en esta versión. |
| Selector `better-auth@1.7.28>drizzle-kit:peer` | `ERR_PNPM_INVALID_SELECTOR`; la sintaxis de la documentación más reciente no funciona en pnpm 11.4. |
| Hook `readPackage` acotado a Better Auth 1.7.28 | Audit prod: **0** en todas las severidades, 303 dependencias; `why --prod drizzle-kit` vacío; `why drizzle-kit` conserva `@fo/db` dev y CLI legacy dev. |

Propuesta mínima comprobada: crear `.pnpmfile.cjs` raíz con este hook y regenerar
**solo** el lockfile afectado; no mover drizzle-kit ni cambiar versiones de auth:

```js
module.exports = {
  hooks: {
    readPackage(pkg) {
      if (pkg.name === 'better-auth' && pkg.version === '1.7.28') {
        delete pkg.peerDependencies?.['drizzle-kit'];
        delete pkg.peerDependenciesMeta?.['drizzle-kit'];
      }
      return pkg;
    },
  },
};
```

Es una corrección del manifest consumido por el resolvedor, no una exclusión del
informe: el runtime usa el adaptador Drizzle ya instalado; no ejecuta generación
de migraciones desde Better Auth. El CLI legacy 1.4.21 conserva su peer en dev.
Revisar el diff para que solo desaparezca esa arista del snapshot de runtime y
aparezca el checksum del hook; no borrar manualmente entradas del lockfile.
Documentar la razón, versión y condición para retirar el hook cuando se actualice
Better Auth/pnpm. `README.md` es la ubicación propuesta de esta nota operativa.
La [referencia de pnpmfile](https://pnpm.io/pnpmfile#hooksreadpackagepkg-context-pkg--promisepkg)
explica que `readPackage` cambia la resolución antes de generar el lockfile.
La [referencia actual de overrides](https://pnpm.io/settings/dependency-resolution#overriding-peer-dependencies)
no sustituye la comprobación contra pnpm 11.4 fijado en este repo.

En la copia externa, `install --lockfile-only --offline --ignore-scripts
--frozen-lockfile` también pasó tras generar el lockfile con hook. **Límite de la
prueba de PLAN2:** no instaló un node_modules nuevo ni corrió la suite de la copia;
T24 aún debe hacer instalación completa congelada, pruebas y build.

Alternativas descartadas: volver a mover drizzle-kit a dev (ya está allí);
`peerDependencyRules.ignoreMissing/allowedVersions/allowAny` (regulan avisos y
rangos, no quitan esta arista); `packageExtensions` (extiende metadata, marcar
opcional de nuevo no quita un peer resuelto); forzar otro esbuild transitorio
(cambia un generador legacy sin necesidad y no elimina la dependencia de prod);
subir pnpm solo para usar un selector nuevo (amplía el cambio y exige revisar CI).
No usar `auditConfig.ignore*`, nivel de auditoría más permisivo, `--no-optional`
global ni retirar herramientas de migración para conseguir un reporte vacío.
Si el hook no conserva auth/migraciones en la validación completa, T24 reporta
el bloqueo con evidencia; CA-22 permite documentar la imposibilidad limpia.

### Pruebas previstas por criterio y archivos de verificación

| CA | Prueba/evidencia requerida en implementación | Comandos |
|---|---|---|
| CA-19 | `packages/server/test/audit-atomic/{audit,posts,albums,media,social-settings}.test.ts`: trigger de fallo, rollback y casos ganadores/perdedores; regresiones de módulos, auth/users fuera del batch. | `pnpm --filter @fo/server test -- audit-atomic`; suite completa. |
| CA-20 | `test/rerender/{posts,settings,media}.test.ts`, `test/media/media.test.ts`, esquemas/errores en shared, matriz e inventario de hardening y AppType. | `pnpm --filter @fo/server test -- rerender`; `pnpm --filter @fo/server test -- media`; `pnpm --filter @fo/shared test`; `pnpm --filter @fo/server test -- hardening`; `pnpm lint`. |
| CA-21 | Rama aislada y `checkpoints/T23.md`: formulario inválido/válido, SSR/hidratación, teclado y versiones. | `pnpm --filter @fo/web typecheck`; prueba de formulario elegida en la rama; `pnpm build`. |
| CA-22 | Reporte antes/después sin ignores; grafo prod sin peer de runtime; drizzle-kit dev disponible y migraciones sin deriva. | `pnpm audit --prod`; `pnpm why --prod drizzle-kit`; `pnpm install --frozen-lockfile`; suite completa. |

**Detalle CA-19.** Crear usuario/sesión y fixtures antes del trigger para no
abortar la auditoría de login. Instalar en cada prueba un trigger temporal
`BEFORE INSERT ON audit_log … SELECT RAISE(ABORT,'TEST_ONLY_audit_failure')`,
acotado por acción/entidad si hace falta. Ejecutar petición real con fixture
editor/admin admitido; esperar **500 `INTERNAL_ERROR`**, comparar snapshot D1
antes/después (incluidos `updatedAt`, estado, HTML, redirect, portada y fotos)
y comprobar ausencia del nuevo evento. Borrado fallido conserva fila e hijos;
creación fallida no crea fila; reordenación fallida conserva todos los órdenes.
Eliminar trigger en `finally`, nunca migración/trigger persistente. Cubrir todas
las funciones del inventario que entran en CA-19, incluidas las ocho de álbumes;
no basta un test genérico de dos tablas temporales.

Para cero filas, forzar carrera después de la lectura/validación antes del batch
(con repositorio builder y snapshots vencidos o barrera controlada), además del
caso simple `updatedAt` viejo rechazado antes de SQL: 409 correspondiente y cero
eventos del intento perdedor. Probar pérdida de transición, DELETE de fila ya
borrada, reordenación vacía y fallo de auditoría en la segunda/última sentencia.
En medios: fallo de batch de subida limpia ambos objetos; fallo de R2 conserva
D1/sin audit; fallo de audit en DELETE conserva D1/sin audit pero **no** exige
restaurar R2; reintento idempotente completa. Comprobar metadatos y correo del
actor en el camino exitoso. `record` conserva sus pruebas de auth/users.

**Detalle CA-20.** Compartir un medio entre dos notas publicadas, una borrador,
una archivada y ambos documentos de ajustes. Cambiar crédito o enviar alt idéntico
→ lista vacía; cambiar alt → solo documentos con coincidencia canónica completa,
una vez cada uno, visibles también para editor. Probar UUID parecido, medio que
no se usa, solo portada, y que el PATCH no cambió ningún HTML. Antes del botón,
la lectura pública conserva HTML anterior; después, nuevo alt escapado, timestamp
mayor y lectura pública del HTML nuevo, sin ejecutar render en GET.

Notas: IDs 0/51, duplicados, UUID inválido, claves/HTML extra → 400; mezcla de
existentes/publicadas, ausentes y no publicadas produce `updated`/`skipped`
correctos. Carrera de estado/versiones, timestamp fijo de `deps.now`, imagen
faltante y trigger de auditoría sin HTML/fecha persistidos para esa entidad.
Ajustes: re-render de ambos documentos en un batch, seed `{}`, preservación del
resto de campos, conflicto CAS y trigger que revierte los dos HTML. En ambos,
`metadata.change`, actor y nuevo `updatedAt`; PATCH/PUT previo a re-render →
409 con mensaje nuevo. Permisos por HTTP con cuerpos válidos, además de la
matriz de cuerpos inválidos; sin sesión/editor/admin y admin sin 2FA.

**Validación integrada por el coordinador:** `pnpm lint && pnpm typecheck &&
pnpm test && pnpm build`; `pnpm audit --prod` y flujo `pnpm api:smoke` donde
corresponda. La prueba nueva no sustituye los flujos de T16 ni la lista blanca
S-13. Esta planificación solo ejecutó los spikes externos y la auditoría de
lectura del árbol actual; no declara implementados CA-19…CA-22.

### Desglose propuesto (cada unidad ≤ 1 día)

Los sufijos de T20 son propuesta para el tablero del coordinador. Las zonas de
pruebas de `audit-atomic` se reparten por archivo; no crear un barrel/helper
compartido que todos deban editar. Cada worker agrega su checkpoint autorizado.
Ninguno modifica `tasks.md`, ADR ni el checkpoint general de la feature.

| ID | Entrega y tamaño | Depende de | Archivos previstos (además del checkpoint propio) |
|---|---|---|---|
| T20a | Builders de audit compatibles con record; spike trasladado a pruebas permanentes. 0.5 día. | Coordinador alinea ADR-0024/PROYECTO; base T16/T22 integrada. | `src/modules/audit/{service,repository}.ts`, `test/audit-atomic/audit.test.ts`, `test/core/services.test.ts` si cambia contrato interno; `docs/api/audit.md`. Rutas relativas a `packages/server` salvo docs. |
| T20b | Notas/categorías, slug+redirect+transiciones+delete en batch auditado. 0.75 día. | T20a | `src/modules/posts/{service,repository,categories.service,categories.repository}.ts`, `test/audit-atomic/posts.test.ts`, regresiones `test/{posts,posts-state}/**`. |
| T20c | Álbumes, ocho acciones y fotos/portada. 0.75 día. | T20a | `src/modules/albums/{service,repository}.ts`, `test/audit-atomic/albums.test.ts`, `test/albums/albums.test.ts`. |
| T20d | Medios, builders CAS interno, subida/borrado con orden R2 conservado. 0.75 día. | T20a | `src/modules/media/{service,repository}.ts`, `test/audit-atomic/media.test.ts`, `test/media/media.test.ts`, `docs/api/media.md` (límite R2). |
| T20e | Redes y ajustes, incluidos reorder y CAS. 0.75 día. | T20a | `src/modules/{social,settings}/{service,repository}.ts`, `test/audit-atomic/social-settings.test.ts`, regresiones `test/{social,settings}/**`. |
| T20f | Cobertura transversal y cierre de CA-19. 0.5 día. | T20b, T20c, T20d, T20e | `test/hardening/audit-coverage.test.ts`, `docs/api/audit.md` si requiere cierre; ejecutar suite completa, sin reabrir archivos de dominio salvo nuevo encargo. |
| T21 | Aviso de medios y endpoints explícitos de re-render con contratos/pruebas. 1 día. | T20f (usa T20b/d/e ya integradas) | `packages/server/src/modules/{media,posts,settings}/{service,repository,routes}.ts`; `packages/shared/src/{schemas/media,schemas/posts,schemas/settings,errors}.ts`; pruebas `packages/shared/test/**` relacionadas, `packages/server/test/rerender/**`, `test/media/media.test.ts`, `test/hardening/routes.ts`, `test/hardening/{permissions-matrix,audit-coverage,contracts}.test.ts`, `test/core/app-type.test.ts`; `docs/api/{media,posts,settings,content,README}.md`. No editar render ni public-* si basta reutilizarlos. |
| T23 | Spike frontend y formulario; conservar evidencia, no integrar. 0.75 día. | T24 integrado antes de crear rama; ADR-0031 | Archivos de `apps/web` enumerados arriba, manifest/lockfile de su rama y `checkpoints/T23.md`. No toca backend ni shared. |
| T24 | Hook de resolución, lockfile y comprobación prod/frozen/suite. 0.5 día. | Base actual; independiente de T20/T21 | `.pnpmfile.cjs`, `pnpm-lock.yaml`, `README.md` (nota de resolución); `pnpm-workspace.yaml` solo si configuración adicional justificada. No necesita cambiar package.json con el hook propuesto. |

**Paralelismo máximo: tres implementers.** T20a y T24 pueden arrancar juntos
(archivos disjuntos). Integrado T20a, T20b/T20c/T20d/T20e son independientes por
módulo y archivos: despachar como máximo tres. T20f corre al reunir las cuatro;
T21 va después, porque comparte archivos con T20b/d/e/f. T24 puede solaparse
con cualquiera de esas unidades sin tocar sus archivos.

T23 y T24 **no son independientes por rutas de dependencias**: aunque T23 no
se integre, ambos alteran lockfiles/manifests en sus ramas. Evitar el conflicto
creando la rama aislada T23 **después de integrar T24**; nunca cherry-pick de su
manifest/lockfile a la API. Puede correr junto con dos unidades de dominio T20,
o con T20f/T21 mientras esas unidades no editen `apps/web`/dependencias. Ejemplo
de tandas: (T20a + T24), luego (T20b + T20c + T23), luego (T20d + T20e + T23 si
sigue activo), luego T20f y T21. Integraciones siempre en serie y revisión por
worker distinto según flujo SDD. La opción de cambio de rol de users no forma
parte del camino crítico ni se despacha sin nueva decisión.

### Decisiones, riesgos residuales y preguntas

| Decisión | Alternativa descartada | Razón y riesgo residual |
|---|---|---|
| Builders y un batch por mutación lógica con audit condicional | Record después; fire-and-forget; auditoría siempre incondicional | Rollback D1 y cero eventos falsos. Depende de adyacencia de changes() y guardas reales; pruebas permanentes obligatorias. |
| Mantener guardas/versiones y multisentencia dentro del mismo batch | Releer y luego escribir sin predicado | Conserva conflictos y evita fotos/redirect de escritores perdedores. Validación de medios antes del batch aún puede competir con cambios de alt. |
| R2 en orden actual; compensar subida, borrar objetos antes de DELETE D1 | Borrar D1 primero; prometer transacción D1+R2 | Conserva reintento con claves D1. Un error de audit tras borrar blobs deja fila sin objetos hasta reintentar; confirmado por coordinador. |
| Auth/users siguen usando record | Reescribir Better Auth dentro de T20 | Riesgo aceptado por el usuario, no cubierto por CA-19. Actualizar documentación antes del despacho. |
| Media informa usos, servicio dueño hace re-render a petición del panel | Media llama posts/settings; render en visita; barrido automático | Respeta ADR-0018/0022 y coste público. El aviso puede quedar viejo; cada endpoint revalida. Alt puede cambiar durante un render: el resultado es el snapshot consultado, no un bloqueo global de medios. |
| Re-render atómico por entidad y CAS, conflicto si sigue cambiando | Sobrescribir una edición reciente o contar conflicto publicado como skipped | Lote de notas puede progresar parcialmente antes de error; documentar y permitir reintento. No prometer snapshot único entre D1, render y todas las notas. |
| Spike con versiones fijadas y base T24, sin integrar | Instalar frontend en rama de API o bajar Kit hasta que compile | Detecta incompatibilidad real sin mezclar producto. Peers compatibles no garantizan SSR/formulario. |
| Hook readPackage versionado y acotado en pnpm 11.4 | Ignore de advisory, override no funcional o upgrade general de herramientas | Elimina arista real de prod; migraciones/CLI siguen en dev y pueden conservar advisories de desarrollo. Retirar/revalidar hook al actualizar Better Auth/pnpm. |

**Preguntas bloqueantes:** ninguna tras la confirmación de t1y. La alineación de
ADR-0024/PROYECTO y el tablero actualizado son pasos del coordinador previos a
implementar; no autorización para que este planner los edite. Si la validación
completa de T24 o el spike T23 contradicen los resultados exploratorios, su worker
registra evidencia y bloqueo en su checkpoint antes de ampliar alcance.
