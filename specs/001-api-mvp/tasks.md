# 001 — API del MVP · Tareas

> Tablero del coordinador. **Solo Claude edita este archivo.**
> Commit base de la feature: `2bd6bf8` (cada tarea usa como base la punta integrada al crear su worktree) · Rama de integración: `feat/001-api-mvp`
> **Seguimiento (2026-11-28):** T20a–T20f, T21, T23 y T24 se integran en `feat/001-seguimiento` (desde `main` @ `9e95e0a`); worktree con `scripts/sdd/new-worktree.sh 001-api-mvp TNN <slug> feat/001-seguimiento`. Diseño: `plan.md` §Seguimiento 2026-11-28.
> **Seguimiento 2 (2026-11-28):** T20a–T20e y T24 ya están en `main` (PR #3, `c6dd9f0`). T20f, T21 y T23 parten de `feat/001-seguimiento-2` (desde `main` @ `c6dd9f0`): `scripts/sdd/new-worktree.sh 001-api-mvp TNN <slug> feat/001-seguimiento-2`.
> Cada tarea: rama `feat/001-tNN-<slug>`, worktree `../fuerza-obradorista.worktrees/001-TNN`
> (`scripts/sdd/new-worktree.sh 001-api-mvp TNN <slug>`), creado **después** de integrar sus dependencias.

Estados: pendiente · lista · en-curso · en-revision · cambios · integrando · hecha · bloqueada

| ID | Tarea | Depende de | Archivos previstos | Criterios | Estado | Rama | Worker |
|----|-------|-----------|--------------------|-----------|--------|------|--------|
| T00 | Foundation: monorepo, configs, dependencias, SvelteKit + Hono, health | — | raíz (`package.json`, lock, configs), `packages/config/**`, esqueletos de paquetes, `apps/web/**`, `scripts/check-architecture.mjs`, `README.md` | CA-1 | hecha | `feat/001-t00-foundation` | `f001-t00-rev` (Codex) |
| T01 | Esquema Drizzle, migraciones y datos base | T00 | `packages/db/**`, `database.sql` | CA-2 | hecha | `feat/001-t01-db-schema` | `f001-t01-rev` (Codex) |
| T02 | Contratos base de la API (shared) | T00 | `packages/shared/src/{errors,pagination,enums,ids,slug,media,dto,auth,limits}.ts`, `packages/shared/test/**`, `docs/api/README.md` | CA-3 | hecha | `feat/001-t02-contracts` | `f001-t02-rev` (Codex) |
| T03 | Contenido enriquecido: esquema Tiptap, embeds y render HTML | T02 | `packages/shared/src/content/**`, `packages/shared/test/content*`, `packages/server/src/content/**`, `packages/server/test/content/**`, `docs/api/content.md` | CA-4 | hecha | `feat/001-t03-content` | `f001-t03-rev` (Codex) |
| T04 | Núcleo del servidor: app, errores, validación, logs, cabeceras, auditoría, lectura de medios, routers | T01, T02 | `packages/server/src/{app,env}.ts`, `src/http/**`, `src/modules/*/routes.ts`, `modules/audit/*`, `modules/media/{service,repository}.ts`, `test/{setup*,helpers/db.ts,helpers/request.ts,core/**}` | CA-5 | hecha | `feat/001-t04-core` | `f001-t04-rev` (Codex) |
| T05 | Autenticación y autorización (Better Auth, Turnstile, 2FA, gates, seed-admin) | T04 | `packages/server/src/auth/**`, `src/app.ts`, `scripts/seed-admin.ts`, `test/helpers/auth.ts`, `test/auth/**`, `docs/api/auth.md` (+ `packages/db` y `database.sql` solo si Better Auth exige columnas) | CA-6, CA-7 | hecha | `feat/001-t05-auth` | `f001-t05-rev` (Codex) |
| T06 | Servicios de lectura pública | T04 | `src/modules/{posts,albums,settings,social}/public-*.ts`, `src/public/**`, `packages/shared/src/schemas/public.ts`, `test/public/**`, `docs/api/public.md` | CA-8 | hecha | `feat/001-t06-public-read` | `f001-t06-rev` (Codex) |
| T07 | CI básica (sin despliegue) | T00 | `.github/workflows/ci.yml` | CA-9 | hecha | `feat/001-t07-ci` | `f001-t07-rev` (Codex) |
| T08 | Usuarios (admin) | T05 | `src/modules/users/**`, `schemas/users.ts`, `test/users/**`, `docs/api/users.md` | CA-10 | hecha | `feat/001-t08-users` | `f001-t08-rev` (Codex) |
| T09 | Medios: subida, biblioteca, uso, borrado y `/media/*` | T05 | `src/modules/media/**` (excepto firma de lectura), `schemas/media.ts`, `test/media/**`, `docs/api/media.md` | CA-11 | hecha | `feat/001-t09-media` | `f001-t09-rev` (Codex) |
| T10 | Notas: CRUD, slugs, redirecciones, concurrencia y categorías | T03, T05 | `src/modules/posts/{routes,service,repository}.ts` (+ `categories.*`), `schemas/posts.ts`, `test/posts/**`, `docs/api/posts.md` | CA-12 | hecha | `feat/001-t10-posts` | `f001-t10-rev` (Codex) |
| T11 | Notas: estados, validación para publicar y borrado | T10 | `src/modules/posts/{routes,service,repository}.ts`, `schemas/posts.ts`, `test/posts-state/**`, `docs/api/posts.md` | CA-13 | hecha | `feat/001-t11-posts-state` | `f001-t11-rev` (Codex) |
| T12 | Galería: álbumes, fotos, orden, portada y estados | T05 | `src/modules/albums/**` (excepto `public-*`), `schemas/albums.ts`, `test/albums/**`, `docs/api/albums.md` | CA-14 | hecha | `feat/001-t12-albums` | `f001-t12-rev` (Codex) |
| T13 | Redes sociales | T05 | `src/modules/social/**` (excepto `public-*`), `schemas/social.ts`, `test/social/**`, `docs/api/social.md` | CA-15 | hecha | `feat/001-t13-social` | `f001-t13-rev` (Codex) |
| T14 | Datos del sitio | T03, T05 | `src/modules/settings/**` (excepto `public-*`), `schemas/settings.ts`, `test/settings/**`, `docs/api/settings.md` | CA-16 | hecha | `feat/001-t14-settings` | `f001-t14-rev` (Codex) |
| T15 | Bitácora: lectura para admin | T05 | `src/modules/audit/routes.ts`, consultas de lectura en `modules/audit/*`, `schemas/audit.ts`, `test/audit/**`, `docs/api/audit.md` | CA-17 | hecha | `feat/001-t15-audit-read` | `f001-t15-rev` (Codex) |
| T16 | Endurecimiento del MVP | T06–T15, T17 (y T18, T19, T22 para cerrar) | `packages/server/test/hardening/**`, `scripts/api-smoke.mjs`, `README.md` (sección API) | CA-18 | hecha | `feat/001-t16-hardening` | `f001-t16-rev` (Codex) |
| T17 | fix(deps): SvelteKit ≥ 3.1.1 para que `pnpm audit --prod` no tenga altas | T00 | `apps/web/**`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `packages/server/package.json` (solo peers), `README.md` (sección *Desarrollo*) | CA-1, CA-9 (paso audit), CA-18 (audit) | hecha | `feat/001-t17-sveltekit-audit` | `f001-t17-rev` (Codex) |
| T18 | fix(auth): auditar las mutaciones de cuenta (D1 de T16) | T05 | `packages/server/src/auth/**`, `packages/server/test/auth/**`, `docs/api/auth.md` | CA-18 (auditoría), CA-6 | hecha | `feat/001-t18-auth-audit` | `f001-t18-rev` (Codex) |
| T19 | fix(users): la prueba de carrera de último admin aísla el guard SQL (D4 de T16) | T08 | `packages/server/test/users/**` | CA-10 | hecha | `feat/001-t19-users-race` | `f001-t19-rev` (Codex) |
| T20 | Bitácora atómica con la mutación (D2 de T16): **opción A, solo servicios** (decisión del usuario) | T16 | dividida en T20a–T20f | CA-19 | hecha (T20a–T20f) | — | — |
| T20a | Builders de auditoría (`auditInsert`, variante condicional) + pruebas permanentes del batch | ADR-0024 alineado | `src/modules/audit/{service,repository}.ts`, `test/audit-atomic/audit.test.ts`, `test/core/services.test.ts` (si cambia), `docs/api/audit.md` | CA-19 | hecha | `feat/001-t20a-audit-builders` | `f001-t20a-rev` (Codex) |
| T20b | Notas y categorías en batch auditado (slug/redirect, transiciones, borrado) | T20a | `src/modules/posts/{service,repository,categories.service,categories.repository}.ts`, `test/audit-atomic/posts.test.ts`, `test/{posts,posts-state}/**` | CA-19 | hecha | `feat/001-t20b-posts-audit` | `f001-t20b-rev` (Codex) |
| T20c | Álbumes (8 acciones, fotos y portada) en batch auditado | T20a | `src/modules/albums/{service,repository}.ts`, `test/audit-atomic/albums.test.ts`, `test/albums/**` | CA-19 | hecha | `feat/001-t20c-albums-audit` | `f001-t20c-rev` (Codex) |
| T20d | Medios en batch auditado (CAS interno; R2 en el orden actual) | T20a | `src/modules/media/{service,repository}.ts`, `test/audit-atomic/media.test.ts`, `test/media/**`, `docs/api/media.md` | CA-19 | hecha | `feat/001-t20d-media-audit` | `f001-t20d-rev` (Codex) |
| T20e | Redes y ajustes en batch auditado (reorder con `json_each`, CAS) | T20a | `src/modules/{social,settings}/{service,repository}.ts`, `test/audit-atomic/social-settings.test.ts`, `test/{social,settings}/**` | CA-19 | hecha | `feat/001-t20e-social-settings-audit` | `f001-t20e-rev` (Codex) |
| T20f | Cobertura transversal y cierre de CA-19 | T20b–T20e | `test/hardening/audit-coverage.test.ts`, `docs/api/audit.md` | CA-19 | hecha | `feat/001-t20f-audit-coverage` | `f001-t20f-rev` (Codex) |
| T21 | Aviso `staleContent` en `PATCH` de medios + `POST /api/admin/{posts,settings}/rerender` (**opción C con botón**) | T20f | `src/modules/{media,posts,settings}/{service,repository,routes}.ts`, `packages/shared/src/{schemas/media,schemas/posts,schemas/settings,errors}.ts`, `packages/shared/test/**`, `test/rerender/**`, `test/media/media.test.ts`, `test/hardening/{routes.ts,permissions-matrix,audit-coverage,contracts}.test.ts`, `test/core/app-type.test.ts`, `docs/api/{media,posts,settings,content,README}.md` | CA-20, S-14 | en-revisión | `feat/001-t21-rerender` | `f001-t21-rev` (Codex) |
| T22 | fix(auth): lista blanca de `/api/auth/*` (S-13; R1 de la revisión de T16) | T05, T18 | `packages/server/src/auth/**`, `packages/server/test/auth/**`, `docs/api/auth.md` | CA-7, CA-18 | hecha | `feat/001-t22-auth-allowlist` | `f001-t22-rev` (Codex) |
| T23 | Spike de frontend: Tailwind v4 + shadcn-svelte + Superforms/Formsnap en SvelteKit 3 (**no se integra**) | T24 | solo en su rama: `apps/web/**`, `pnpm-lock.yaml`, `pnpm-workspace.yaml` (si hace falta), `checkpoints/T23.md` | CA-21 | hecha (spike, no se integra; éxito con reservas) | `feat/001-t23-frontend-spike` | `f001-t23-impl` (Codex) |
| T24 | fix(deps): quitar el *peer* opcional `drizzle-kit` de `better-auth` del grafo de producción | — | `.pnpmfile.cjs`, `pnpm-lock.yaml`, `README.md` (nota), `pnpm-workspace.yaml` (solo si se justifica) | CA-22 | hecha | `feat/001-t24-prod-deps` | `f001-t24-rev` (Codex) |

Rutas abreviadas: `src/…` y `test/…` son `packages/server/src/…` y `packages/server/test/…`;
`schemas/…` es `packages/shared/src/schemas/…`.

---

## Tandas de ejecución

| Tanda | Tareas (en orden de prioridad) | Empieza cuando | Notas |
|-------|-------------------------------|----------------|-------|
| 0 | **T00** | ya | Un solo implementer. Todo lo demás depende de T00. |
| 1 | **T01**, **T02**, T07 | T00 `hecha` | Archivos disjuntos: `packages/db` / `packages/shared` / `.github`. |
| 2 | **T04**, T03 | T04: T01 y T02 `hecha` · T03: T02 `hecha` | T03 puede arrancar antes que T04 si T02 se integra primero. |
| 3 | **T05**, T06 | T04 `hecha` | T06 no necesita auth: corre en paralelo con T05. |
| 4 | **T10**, T09, T12, T14, T08, T13, T15 | T05 `hecha` (T10 y T14 también T03) | Cada uno en su módulo. Prioridad por camino crítico: T10 primero. |
| 5 | **T11** | T10 `hecha` | Mismo módulo que T10: en serie. |
| fix | T17 | T00 `hecha` | Única tarea que edita `pnpm-lock.yaml`; corre en paralelo con T01/T02 (no lo tocan). |
| 6 | **T16** | T06–T15 y T17 `hecha` | Si encuentra defectos, el coordinador crea tareas `fix` (T17+) para el módulo dueño. |

**Capacidad:** como máximo **3 implementers activos** a la vez, más un reviewer por tarea
en revisión (proceso Codex distinto). Mientras una tarea está `en-revision`, despacha la
siguiente `lista` de mayor prioridad si hay un hueco. Si la barra de Codex baja de ~15 %
de cuota de 5 h, no abras implementers nuevos; termina las revisiones en curso.

**Integración en serie:** una tarea a la vez sobre `feat/001-api-mvp` (`git cherry-pick <base>..<rama>`),
en el orden en que terminan su revisión, con la suite completa después de cada una.
Integra pronto las tareas del camino crítico (T01, T02, T04, T05, T10), porque los worktrees de las tandas
siguientes se crean desde la punta integrada.

**Camino crítico:** `T00 (L) → T01 (M) ∥ T02 (M) → T04 (L) → T05 (L) → T10 (L) → T11 (M) → T16 (L)`.
Siete pasos en serie; el resto va en paralelo con alguno de ellos.

---

## Tarjetas

Formato: objetivo · requisito · dependencias y condición para empezar · alcance de edición ·
entregable · criterios observables · verificación · tamaño · paralelo.
Cada encargo (`dispatch/TNN-implementer.md`) copia el alcance y los criterios de su tarjeta.
Siempre se permite además `specs/001-api-mvp/checkpoints/TNN.md`.
Decisiones de arquitectura: `docs/adr/` (índice en `docs/adr/README.md`; solo lectura para
los workers). Implementer y reviewer las respetan igual que la constitución.

### T00 — Foundation
- **Objetivo:** que cualquier worker pueda instalar, verificar, levantar y probar la API de forma reproducible.
- **Requisito:** R-00 · CA-1.
- **Depende de:** — · **Empieza:** ya (commit base de la feature comprometido).
- **Alcance:** `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `.npmrc`, `.nvmrc`, `.dev.vars.example`, `.prettierrc*`, `.prettierignore`, `eslint.config.js`, `tsconfig.json`, `.gitignore` (solo agregar), `scripts/check-architecture.mjs`, `README.md` (sección *Desarrollo*), `packages/config/**`, `packages/{shared,db,server}/{package.json,tsconfig.json,vitest.config.ts,src/index.ts}`, `packages/server/{wrangler.test.jsonc,src/app.ts,test/health.test.ts}`, `apps/web/**`.
- **Entregable:**
  - Monorepo pnpm (`engines` y `packageManager` fijados) con **todas** las dependencias de plan P-1 instaladas.
  - TS estricto (plan §Paquetes), ESLint flat con `no-explicit-any: error` y Prettier.
  - `check-architecture.mjs` con las reglas de capas del plan.
  - `@fo/shared` con `exports` por subrutas.
  - `apps/web` SvelteKit (Svelte 5) con `adapter-cloudflare` y `hooks.server.ts`, que delega `/api/*` y `/media/*` a `createApp()` con `platform.env` y `platform.ctx`.
  - `wrangler.jsonc`: `DB` (D1, `migrations_dir` → `../../packages/db/migrations`), `MEDIA` (R2), vars de §18.1, `compatibility_date` fijo, `nodejs_compat` y `observability.enabled`.
  - `vitest-pool-workers` configurado en `packages/server` con D1 y R2.
  - `GET /api/health`.
  - Scripts raíz: `dev`, `build`, `lint`, `format`, `typecheck`, `test`, `db:generate`, `db:migrate:local`, `db:seed`, `db:seed-admin`, `api:smoke`. Los que apuntan a archivos de tareas futuras quedan declarados.
- **Criterios:** CA-1. `pnpm lint` falla si se agrega a propósito un import `routes → repository` (probar y revertir). `.dev.vars` sigue ignorado y `.dev.vars.example` no contiene secretos reales (solo las claves de prueba públicas de Turnstile y un marcador para `BETTER_AUTH_SECRET`).
- **Verificación:** `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde; `pnpm dev` + `curl -s localhost:<p>/api/health` → `{"status":"ok"}`; `scripts/sdd/check.sh` → OK.
- **Tamaño:** L · **Paralelo:** no (es la base).

### T01 — Esquema Drizzle, migraciones y datos base
- **Objetivo:** fuente de verdad de datos, equivalente a `database.sql`.
- **Requisito:** R-01 · CA-2 · S-7.
- **Depende de:** T00 · **Empieza:** T00 `hecha`.
- **Alcance:** `packages/db/**` (excepto `package.json`), `database.sql`.
- **Entregable:** `src/schema/{auth,media,posts,albums,social,settings,audit}.ts` (`timestamp_ms`, `CHECK`, índices, FKs como en `database.sql`); `createDb(d1)`; `drizzle.config.ts`; `migrations/0000_*.sql` (esquema) y `0001_*.sql` (datos fijos: 3 categorías y `site_settings` id 1); `src/seed.sql` de demostración (opcional, sin usuarios); `database.sql` con la columna de S-7; prueba de integración del esquema.
- **Criterios:** CA-2. Cada tabla, índice y `CHECK` de `database.sql` tiene equivalente (lista de comprobación en el checkpoint).
- **Verificación:** `pnpm --filter @fo/db test`; `pnpm db:generate && git status --short packages/db` vacío; `pnpm db:migrate:local` en un estado local limpio (`.wrangler/` borrado).
- **Tamaño:** M · **Paralelo:** sí, con T02 y T07.

### T02 — Contratos base de la API
- **Objetivo:** fijar lo que comparten todos los workers y el frontend.
- **Requisito:** R-02 · CA-3 · S-5, S-8, S-11 · ADR-0008, ADR-0016.
- **Depende de:** T00 · **Empieza:** T00 `hecha`.
- **Alcance:** `packages/shared/src/{errors,pagination,enums,ids,slug,media,dto,auth,limits}.ts`, `packages/shared/test/**` (excepto `content*`), `docs/api/README.md`.
- **Entregable:**
  - `errors.ts`: envelope, `ErrorCode` y mapa a HTTP, con los códigos de la spec y mensajes por defecto en español.
  - `pagination.ts`: query (`page`, `pageSize` ≤ 50) y respuesta genérica.
  - `enums.ts`: roles, estados, plataformas, acciones y entidades de bitácora, proveedores de embed.
  - `ids.ts` (UUID v7), `slug.ts`, `media.ts` (`mediaUrl(key, baseUrl)`, MIME permitidos).
  - `dto.ts`: `MediaItem`, `UserSummary` y `isoDate`.
  - `auth.ts`: `AuthUser` (`id`, `email`, `name`, `role`, `twoFactorEnabled`, `mustChangePassword`).
  - `limits.ts`: tamaños y ventanas.
  - `docs/api/README.md`: convenciones con ejemplos de error, paginación, concurrencia y uso de `hc` (ADR-0016, ADR-0017).
- **Criterios:** CA-3. Los enums coinciden con los `CHECK` de `database.sql` (prueba que lee una copia literal de las listas). `slugify` cubre acentos, ñ, signos, espacios dobles y cadena vacía.
- **Verificación:** `pnpm --filter @fo/shared test && pnpm typecheck && pnpm lint`.
- **Tamaño:** M · **Paralelo:** sí, con T01 y T07.

### T03 — Contenido enriquecido y embeds
- **Objetivo:** documento Tiptap seguro por construcción y su HTML.
- **Requisito:** R-06 · CA-4 · S-10 · ADR-0018, ADR-0019, ADR-0020.
- **Depende de:** T02 · **Empieza:** T02 `hecha`.
- **Alcance:** `packages/shared/src/content/**`, `packages/shared/test/content*.test.ts`, `packages/server/src/content/**`, `packages/server/test/content/**`, `docs/api/content.md`.
- **Entregable:**
  - Esquema Zod del documento: `paragraph`, `heading` (2|3), `bold`, `italic`, `underline`, `link` (`href` con protocolo permitido), `bulletList`, `orderedList`, `listItem`, `blockquote`, `horizontalRule`, `image` `{mediaId, caption?}`, `embed` `{provider,id,url}`, `text` y `hardBreak`.
  - Límites de profundidad y tamaño, y `collectMediaIds(doc)`.
  - `parseEmbedUrl(url)` para YouTube, X, Facebook, Instagram y TikTok.
  - `renderContent(doc, { resolveMedia })` → HTML escapado; imágenes con `width`/`height`/`alt`/`srcset` (400w y 1920w) desde el resolver; embeds como fachada (enlace a la publicación original + botón con `data-provider`/`data-id`; miniatura `i.ytimg.com` para YouTube).
  - `docs/api/content.md` con ejemplos JSON → HTML.
- **Criterios:** CA-4. Probar el texto `<script>`, `javascript:` en enlaces, atributos extra, nodos desconocidos y una URL válida e inválida por plataforma.
- **Verificación:** `pnpm --filter @fo/shared test && pnpm --filter @fo/server test -- content`.
- **Tamaño:** M · **Paralelo:** sí, con T04 (no toca `app.ts` ni `http/`).

### T04 — Núcleo del servidor
- **Objetivo:** piezas transversales que usan todos los módulos.
- **Requisito:** R-02, R-11 (escritura) · CA-5 · ADR-0014, ADR-0016, ADR-0024, ADR-0027.
- **Depende de:** T01, T02 · **Empieza:** ambas `hecha`.
- **Alcance:** `packages/server/src/{app,env}.ts`, `src/http/**`, `src/modules/{users,media,posts,albums,social,settings,audit}/routes.ts` (routers vacíos), `src/modules/audit/{service,repository}.ts`, `src/modules/media/{service,repository}.ts` (solo `getMediaByIds`), `packages/server/test/{setup.ts,helpers/db.ts,helpers/request.ts,core/**}`, `packages/server/test/health.test.ts`. **Ampliado por el coordinador (2026-11-28):** `packages/server/{vitest.config.ts,wrangler.test.jsonc,src/index.ts}` y `packages/server/test/env.d.ts` (setup de migraciones y bindings de prueba; ninguna tarea activa los toca). Segunda ampliación (2026-11-28): `apps/web/wrangler.jsonc` (solo `MEDIA_BASE_URL` = raíz, sin `/media`) y `apps/web/src/worker-configuration.d.ts` (regenerado con `pnpm --filter @fo/web types`).
- **Entregable:**
  - `createApp()` con request-id, logger JSON, `secureHeaders`, `no-store` en `/api/*`, deps por petición, `onError` y `notFound` con envelope.
  - `validator()` y `AppError`.
  - Routers montados en `/api/admin/<m>` (y `/media` para `media`).
  - `audit.record()` y `getMediaByIds()`.
  - Setup de pruebas que aplica migraciones; helpers de fixtures y peticiones.
  - Exporta `AppType`.
- **Criterios:** CA-5. Una prueba fuerza una excepción y verifica que el cuerpo no contiene la traza. Otra captura el log y verifica que no aparece una cookie enviada.
- **Verificación:** `pnpm --filter @fo/server test -- core && pnpm lint && pnpm typecheck`.
- **Tamaño:** L · **Paralelo:** sí, con T03.

### T05 — Autenticación y autorización
- **Objetivo:** login seguro y la barrera real de permisos.
- **Requisito:** R-03 · CA-6, CA-7 · S-2, S-6, S-7, S-8, S-11 · ADR-0010…0015, ADR-0017.
- **Depende de:** T04 · **Empieza:** T04 `hecha`.
- **Alcance** (ampliado por el coordinador el 2026-11-28 con `packages/server/{wrangler.test.jsonc,vitest.config.ts}` y `test/env.d.ts`, solo para bindings de prueba de auth; y con `packages/server/test/core/app-type.test.ts` para usar la sesión de editor tras la barrera global): `packages/server/src/auth/**`, `packages/server/src/app.ts` (montar `/api/auth/*`, sesión y gates), `packages/server/scripts/seed-admin.ts`, `packages/server/test/helpers/auth.ts`, `packages/server/test/auth/**`, `docs/api/auth.md`. Solo si `@better-auth/cli generate` difiere: `packages/db/src/schema/auth.ts`, `packages/db/migrations/0002_*.sql` (nueva) y `database.sql`.
- **Entregable:**
  - Factory de Better Auth por petición (plan §Better Auth).
  - Middleware de sesión → `c.var.user: AuthUser | null`; `requireRole('editor'|'admin')`; gates de 2FA y de contraseña.
  - Bloqueo de `sign-up` y `admin/*`; auditoría de `login`, `login_failed` y `logout`; limpieza de `mustChangePassword` al cambiar la contraseña; rechazo de que un admin desactive su 2FA.
  - `seed-admin` (lee `ADMIN_EMAIL`/`ADMIN_PASSWORD` del entorno o de un prompt, nunca de argumentos que queden en el historial; escribe en D1 local).
  - Helpers `asAnon`, `asEditor`, `asAdmin` y `asAdminWithout2FA`.
  - `docs/api/auth.md`: secuencia de login con 2FA, primer ingreso y ejemplos con el cliente de Better Auth.
- **Criterios:** CA-6, CA-7. Salida de `@better-auth/cli generate` comparada con `packages/db` y anotada en el checkpoint.
- **Verificación:** `pnpm --filter @fo/server test -- auth`; con `pnpm db:migrate:local && pnpm db:seed-admin` + `pnpm dev`, login real con la clave de prueba de Turnstile (anotar el resultado).
- **Tamaño:** L · **Paralelo:** sí, con T06 (y T03 si sigue abierta).

### T06 — Servicios de lectura pública
- **Objetivo:** lo que necesitan las páginas públicas, sin HTTP.
- **Requisito:** R-12 · CA-8 · ADR-0025.
- **Depende de:** T04 · **Empieza:** T04 `hecha`.
- **Alcance:** `packages/server/src/modules/{posts,albums,settings,social}/public-{service,repository}.ts`, `packages/server/src/public/**`, `packages/shared/src/schemas/public.ts`, `packages/server/test/public/**`, `docs/api/public.md`.
- **Entregable:** funciones de la spec §Contrato de lectura pública, con DTOs públicos (sin `content_json`, sin IDs de autor, con URLs de medios vía `mediaUrl`); relacionadas = misma categoría, publicadas y excluyendo la actual (máx. 3); orden por `published_at DESC`. Ajustes y redes se leen a través de una interfaz `ReadCache` inyectada cuya implementación inicial no cachea (ADR-0009, ADR-0025).
- **Criterios:** CA-8. Las fixtures incluyen borradores y archivados, que nunca aparecen.
- **Verificación:** `pnpm --filter @fo/server test -- public`.
- **Tamaño:** M · **Paralelo:** sí, con T05.

### T07 — CI básica
- **Objetivo:** las mismas verificaciones en cada PR.
- **Requisito:** R-13 · CA-9.
- **Depende de:** T00 · **Empieza:** T00 `hecha`.
- **Alcance:** `.github/workflows/ci.yml`.
- **Entregable:** workflow en `pull_request` y `push` a `main`: checkout, pnpm y Node de `.nvmrc`, `pnpm install --frozen-lockfile`, lint, typecheck, test, build y `pnpm audit --prod --audit-level high`. Permisos `contents: read` y sin secretos.
- **Criterios:** CA-9.
- **Verificación:** los mismos comandos en local en verde; YAML válido (`python3 -c 'import yaml…'` o `pnpm dlx` si no hay PyYAML; anotar cuál).
- **Tamaño:** S · **Paralelo:** sí, con T01 y T02.

### T08 — Usuarios
- **Objetivo:** gestión de cuentas con las reglas de §3.
- **Requisito:** R-04 · CA-10 · S-2, S-8 · ADR-0015.
- **Depende de:** T05 · **Empieza:** T05 `hecha`.
- **Alcance:** `packages/server/src/modules/users/**`, `packages/shared/src/schemas/users.ts`, `packages/server/test/users/**`, `docs/api/users.md`.
- **Entregable:** endpoints de usuarios de la spec. El servicio llama a la API interna de Better Auth (`auth.api.*`) con las reglas de último admin y cuenta propia; bloquear revoca sesiones. Todo auditado. Docs con ejemplos y errores.
- **Criterios:** CA-10 + matriz de permisos del módulo.
- **Verificación:** `pnpm --filter @fo/server test -- users`.
- **Tamaño:** M · **Paralelo:** sí (tanda 4).

### T09 — Medios
- **Objetivo:** subida segura a R2 y biblioteca.
- **Requisito:** R-05 · CA-11 · S-9, S-11 · ADR-0021, ADR-0022, ADR-0023.
- **Depende de:** T05 · **Empieza:** T05 `hecha`.
- **Alcance:** `packages/server/src/modules/media/**` (sin cambiar la firma de `getMediaByIds`) + (ampliado por el coordinador el 2026-11-28) el caso `/media/*` de `packages/server/test/core/http.test.ts`, `packages/shared/src/schemas/media.ts`, `packages/server/test/media/**`, `docs/api/media.md`.
- **Entregable:** endpoints de medios y `GET /media/*` de la spec; detección de magic bytes (WebP, JPEG, PNG, AVIF); claves del servidor; limpieza de R2 si falla la BD; consulta de usos (S-9) y 409 con usos.
- **Criterios:** CA-11 + matriz de permisos. Los bytes de prueba se generan en el test (cabeceras mínimas), sin binarios en el repo.
- **Verificación:** `pnpm --filter @fo/server test -- media`.
- **Tamaño:** L · **Paralelo:** sí (tanda 4).

### T10 — Notas: CRUD
- **Objetivo:** crear y editar notas sin pisarse.
- **Requisito:** R-07 · CA-12 · S-3.
- **Depende de:** T03, T05 · **Empieza:** ambas `hecha`.
- **Alcance:** `packages/server/src/modules/posts/{routes,service,repository}.ts`, `packages/server/src/modules/posts/categories.{service,repository}.ts`, `packages/shared/src/schemas/posts.ts`, `packages/server/test/posts/**`, `docs/api/posts.md`.
- **Entregable:** endpoints de notas (CRUD) y categorías de la spec. Slug con sufijo, redirección al cambiar el slug de una publicada, `updatedAt` → 409, `content_json` validado y `content_html` generado con `renderContent` + `getMediaByIds`. DTO de detalle con `cover: MediaItem | null`, `author: UserSummary | null`, `category`. Docs.
- **Criterios:** CA-12 + matriz de permisos.
- **Verificación:** `pnpm --filter @fo/server test -- posts`.
- **Tamaño:** L · **Paralelo:** sí (tanda 4; máxima prioridad).

### T11 — Notas: estados y borrado
- **Objetivo:** flujo editorial de §5.2.
- **Requisito:** R-07 · CA-13 · S-8 · ADR-0023, ADR-0024.
- **Depende de:** T10 · **Empieza:** T10 `hecha`.
- **Alcance:** `packages/server/src/modules/posts/{routes,service,repository}.ts`, `packages/shared/src/schemas/posts.ts`, `packages/server/test/posts-state/**`, `docs/api/posts.md`.
- **Entregable:** `publish`, `unpublish`, `archive`, `restore` y `DELETE` (admin). Los requisitos para publicar se devuelven como lista. Corrección de `publishedAt` por `PATCH`. Docs del diagrama de estados.
- **Criterios:** CA-13 + matriz de permisos.
- **Verificación:** `pnpm --filter @fo/server test -- posts-state && pnpm --filter @fo/server test -- posts`.
- **Tamaño:** M · **Paralelo:** no con T10 (mismo módulo); sí con el resto de la tanda 4.

### T12 — Galería
- **Objetivo:** álbumes completos del panel.
- **Requisito:** R-08 · CA-14 · S-4.
- **Depende de:** T05 · **Empieza:** T05 `hecha`.
- **Alcance:** `packages/server/src/modules/albums/{routes,service,repository}.ts`, `packages/shared/src/schemas/albums.ts`, `packages/server/test/albums/**`, `docs/api/albums.md`.
- **Entregable:** endpoints de álbumes de la spec. Registrar `photos/order` antes de `photos/:mediaId`. Al quitar la foto que es portada, la portada pasa a `null`. Docs.
- **Criterios:** CA-14 + matriz de permisos.
- **Verificación:** `pnpm --filter @fo/server test -- albums`.
- **Tamaño:** L · **Paralelo:** sí (tanda 4).

### T13 — Redes sociales
- **Requisito:** R-09 · CA-15. **Objetivo:** lista editable de redes.
- **Depende de:** T05 · **Empieza:** T05 `hecha`.
- **Alcance:** `packages/server/src/modules/social/{routes,service,repository}.ts`, `packages/shared/src/schemas/social.ts`, `packages/server/test/social/**`, `docs/api/social.md`.
- **Entregable:** CRUD + `order` (la lista debe ser exactamente la existente → 400 si no). Todo auditado. Docs.
- **Criterios:** CA-15 + matriz de permisos.
- **Verificación:** `pnpm --filter @fo/server test -- social`.
- **Tamaño:** S · **Paralelo:** sí (tanda 4).

### T14 — Datos del sitio
- **Requisito:** R-10 · CA-16. **Objetivo:** hero, quiénes somos, contacto, privacidad y SEO.
- **Depende de:** T03, T05 · **Empieza:** ambas `hecha`.
- **Alcance:** `packages/server/src/modules/settings/{routes,service,repository}.ts`, `packages/shared/src/schemas/settings.ts`, `packages/server/test/settings/**`, `docs/api/settings.md`.
- **Entregable:** `GET`/`PUT` con validación completa; HTML de quiénes somos y privacidad con `renderContent`; medios con `getMediaByIds`; DTO con `hero`, `about`, `contact`, `privacy` y `seo` agrupados. Docs.
- **Criterios:** CA-16 + matriz de permisos.
- **Verificación:** `pnpm --filter @fo/server test -- settings`.
- **Tamaño:** M · **Paralelo:** sí (tanda 4).

### T15 — Bitácora (lectura)
- **Requisito:** R-11 · CA-17. **Objetivo:** que el admin responda "¿quién hizo esto?".
- **Depende de:** T05 · **Empieza:** T05 `hecha`.
- **Alcance:** `packages/server/src/modules/audit/routes.ts`, funciones de lectura nuevas en `modules/audit/{service,repository}.ts` (sin cambiar `record`), `packages/shared/src/schemas/audit.ts`, `packages/server/test/audit/**`, `docs/api/audit.md`.
- **Entregable:** `GET /api/admin/audit-log` con filtros y paginación; `metadata` devuelta como objeto JSON. Docs.
- **Criterios:** CA-17 + matriz de permisos.
- **Verificación:** `pnpm --filter @fo/server test -- audit`.
- **Tamaño:** S · **Paralelo:** sí (tanda 4).

### T16 — Endurecimiento del MVP
- **Objetivo:** probar que la API integrada funciona en conjunto, desde cero.
- **Requisito:** R-13 · CA-18.
- **Depende de:** T06–T15 · **Empieza:** todas `hecha` y la suite integrada en verde.
- **Alcance:** `packages/server/test/hardening/**`, `scripts/api-smoke.mjs`, `README.md` (sección *API: levantar y verificar*). **No** corrige código de módulos: los defectos se reportan.
- **Entregable:**
  - `permissions-matrix.test.ts`: tabla de todas las rutas de `AppType` × {anon, editor, admin} con el estado esperado según la spec.
  - `logs.test.ts`: recorre flujos con contraseña, cookie y token conocidos y verifica que no aparecen en ninguna línea de log.
  - `audit-coverage.test.ts`: cada ruta que modifica algo deja su fila.
  - `contracts.test.ts`: todas las rutas aparecen en `docs/api/*.md`, y cada código de error usado está en el catálogo.
  - `api-smoke.mjs`: flujo por HTTP real, incluido el 2FA con TOTP calculado en el script (`node:crypto`, sin dependencias nuevas).
  - README con el procedimiento desde un clon limpio.
- **Criterios:** CA-18. Reporte en `checkpoints/T16.md` con: comandos y resultados, migración desde cero dos veces, `pnpm audit --prod` y lista de defectos (o "ninguno").
- **Verificación:** `git clone <repo> -b feat/001-api-mvp /tmp/...` (o el scratchpad), luego `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm db:migrate:local && pnpm db:migrate:local && pnpm db:seed-admin`, `pnpm dev &` y `pnpm api:smoke`.
- **Tamaño:** L · **Paralelo:** no (cierra la feature).

### T17 — fix(deps): SvelteKit sin vulnerabilidades altas
- **Origen:** T07 (`checkpoints/T07.md`): `pnpm audit --prod --audit-level high` falla por GHSA-3r8g-jcqq-3p5j (alta, DoS en form data de remote functions) en `@sveltejs/kit` 2.70.4, vía `@fo/server > better-auth` (peer opcional). Vulnerable `>=2.42.0 <=3.1.0`, corregida `>=3.1.1`; la rama 2.x termina en 2.70.4 sin parche. Además, dos avisos bajos y uno moderado de kit solo se corrigen en 3.x. El runtime de kit va en el Worker desde `apps/web`, así que ocultar el peer no basta.
- **Requisito:** R-13 · CA-1, CA-9 (paso de auditoría), CA-18 (`pnpm audit --prod` sin altas ni críticas) · ADR-0002.
- **Depende de:** T00 · **Empieza:** ya. Creada por el coordinador el 2026-11-28 (plan §Propiedad de archivos: cambio de lockfile con otras tareas activas → tarea `fix` serial).
- **Alcance:** `apps/web/**` (incluido su `package.json`), `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `packages/server/package.json` (solo si hace falta para los peers de Better Auth), `README.md` (sección *Desarrollo*, si cambian versiones o comandos).
- **Entregable:** `@sveltejs/kit` ≥ 3.1.1 (preferible la última 3.x estable) con `@sveltejs/adapter-cloudflare`, `@sveltejs/vite-plugin-svelte` y `svelte-check` compatibles. `hooks.server.ts` sigue delegando `/api/*` y `/media/*` a `createApp()` con los bindings y el contexto de ejecución **por petición** (ADR-0002, constitución II.4). Si kit 3 ya no expone `platform.env`/`platform.ctx`, se usa el mecanismo oficial del adaptador o de `cloudflare:workers`, citando la fuente, sin estado global de módulo. Otras dependencias sin cambios salvo las que exija la subida.
- **Criterios:** `pnpm audit --prod --audit-level high` → exit 0 (los avisos bajos o moderados que queden se listan en el checkpoint). CA-1 sigue en verde, incluido el health por `hooks.server.ts` en `pnpm dev`.
- **Verificación:** `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm audit --prod --audit-level high`; `pnpm dev` (puerto propio) + `curl -s localhost:<p>/api/health` → `{"status":"ok"}`.
- **Tamaño:** S–M · **Paralelo:** sí con T01 y T02 (no tocan estos archivos); ninguna otra tarea edita el lockfile mientras T17 esté abierta.

### T18 — fix(auth): auditar las mutaciones de cuenta
- **Origen:** T16, defecto D1 (`checkpoints/T16.md`): `POST /api/auth/two-factor/enable`, la confirmación con `two-factor/verify-totp` con sesión, `two-factor/disable`, `change-password` y `revoke-other-sessions` responden 200 sin fila en `audit_log`. Incumple CA-18 y ADR-0024.
- **Depende de:** T05 (dueño de `src/auth/**`) · **Empieza:** ya.
- **Alcance:** `packages/server/src/auth/**`, `packages/server/test/auth/**`, `docs/api/auth.md`.
- **Entregable:** una fila por acción con el actor: `update` sobre `user` (`entity_id` = el usuario) con `metadata.change` = `two_factor_enabled` (al confirmar el alta), `two_factor_enrollment_started` (al iniciar `enable`: la prueba de T16 exige una fila `update`/`user` en esa llamada), `two_factor_disabled` o `password_changed`; `update` sobre `session` con `metadata.change = "revoke_other_sessions"`. Solo en respuestas 2xx; sin secretos, códigos TOTP ni contraseñas en `metadata`.
- **Criterios:** las pruebas de `packages/server/test/hardening/audit-coverage.test.ts` (T16) para esas rutas pasan una vez integradas; regresiones propias en `test/auth/**`.
- **Verificación:** `pnpm --filter @fo/server test -- auth && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck`.
- **Tamaño:** S · **Paralelo:** sí, con T19.

### T19 — fix(users): carrera de último admin aislada
- **Origen:** T16 D4 y revisión de T08 (H1 menor): `test/users/users.test.ts` (~línea 431–492) acepta `FORBIDDEN`/`UNAUTHENTICATED` además de `LAST_ADMIN` y usa un actor sin 2FA, así que no demuestra el guard SQL.
- **Depende de:** T08 · **Empieza:** ya.
- **Alcance:** `packages/server/test/users/**`.
- **Entregable:** carrera con dos fixtures `asAdmin()` y peticiones HTTP sincronizadas justo antes del UPDATE protegido (por ejemplo, con un `deps`/repositorio instrumentado solo en la prueba), que exija exactamente un éxito y un 409 `LAST_ADMIN`, y que quede un admin activo. Sin cambiar código de producción.
- **Verificación:** `pnpm --filter @fo/server test -- users`.
- **Tamaño:** S · **Paralelo:** sí, con T18.

### T20 — Bitácora atómica (opción A, decidida el 2026-11-28)
- **Decisión del usuario:** opción A **solo en los servicios propios**. Better Auth (login, `login_failed`, sign-out, 2FA, cambio de contraseña) y `users` (llamadas a la API interna de Better Auth) siguen con `record` como riesgo aceptado (ADR-0024 @ `d9348e1`, `PROYECTO.md` §7.4). Diseño: `plan.md` §Seguimiento (inventario de 23 llamadas, `changes() > 0` adyacente, límites con R2).
- Dividida en T20a–T20f. La opción de reescribir `changeUserRole` como `UPDATE` propio **no** se despacha sin una decisión nueva.

### T20a — Builders de auditoría
- **Depende de:** ADR-0024 alineado (hecho) · **Empieza:** ya.
- **Alcance:** `packages/server/src/modules/audit/{service,repository}.ts`, `packages/server/test/audit-atomic/audit.test.ts`, `packages/server/test/core/services.test.ts` (solo si cambia el contrato interno), `docs/api/audit.md`.
- **Entregable:** `auditInsert(deps, entry, { onlyIfChanged? })`, síncrona, que devuelve un *builder* Drizzle válido para `deps.db.batch`. La variante condicional equivale a `INSERT … SELECT … WHERE changes() > 0` y su SQL vive en `audit/repository.ts`. `record` se conserva como `await auditInsert(...)` para auth/users. Las pruebas permanentes en D1 de Miniflare reproducen el spike de PLAN2: ganador auditado, cero filas sin fila de bitácora, DELETE, *trigger* que revierte, DML intermedio (falso positivo documentado) y carrera tipo último admin. `docs/api/audit.md` explica la atomicidad y el límite con Better Auth.
- **Verificación:** `pnpm --filter @fo/server test -- audit-atomic && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck`.
- **Tamaño:** S · **Paralelo:** sí, con T24.

### T20b — Notas y categorías
- **Depende de:** T20a · **Alcance:** ver tablero.
- **Entregable:** `createPost`, `updatePost` (incluido el redirect de slug), `transitionPost`, `deletePost` y `renameCategory` componen un único `db.batch` con sus *builders* y `auditInsert(..., { onlyIfChanged: true })` justo después de la sentencia decisiva. Deciden el éxito o el 409/404 a partir del RETURNING del mismo batch, conservan el reintento de slug y el mapeo `SLUG_TAKEN`, y no usan `waitUntil`.
- **Criterios:** CA-19 para cada función: con un *trigger* que aborta la auditoría → 500 `INTERNAL_ERROR` y la D1 igual que antes (incluidos `updatedAt`, estado, HTML y redirect); una carrera forzada después de validar → 409 sin fila; regresiones de `posts`/`posts-state` en verde.
- **Verificación:** `pnpm --filter @fo/server test -- audit-atomic/posts && pnpm --filter @fo/server test -- posts && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck`.

### T20c — Álbumes
- **Depende de:** T20a · **Entregable:** las 8 acciones de `albums/service.ts` (crear, editar, transición con el estado en la guarda, borrar y las 4 de fotos) en un batch con la auditoría adyacente al UPDATE del álbum. Se lee el RETURNING del álbum, no el último resultado del batch.
- **Criterios:** CA-19 por acción (trigger → 500 sin cambios en álbum, fotos ni portada; carrera → 409 sin fila).
- **Verificación:** `pnpm --filter @fo/server test -- audit-atomic/albums && pnpm --filter @fo/server test -- albums && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck`.

### T20d — Medios
- **Depende de:** T20a · **Entregable:** `patchMedia` con un CAS interno por `updatedAt` leído (sin exigirlo al cliente; si pierde → `EDIT_CONFLICT` sin auditoría). `uploadMedia`: R2 original → R2 miniatura → batch `[INSERT RETURNING, audit]`; si algo falla, se borran ambas claves y se quita la compensación manual de la fila. `deleteMedia`: usos → `R2.delete` de ambas claves → batch `[DELETE RETURNING, audit]`. `docs/api/media.md` documenta que el rollback solo cubre D1.
- **Criterios:** CA-19, más: un fallo del batch de subida limpia R2; un fallo de R2 al borrar conserva D1 y no deja fila de bitácora; un fallo de auditoría al borrar conserva D1 y no deja fila (no exige restaurar R2), y el reintento completa el borrado.
- **Verificación:** `pnpm --filter @fo/server test -- audit-atomic/media && pnpm --filter @fo/server test -- media && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck`.

### T20e — Redes y ajustes
- **Depende de:** T20a · **Entregable:** `create/update/delete/reorderSocialLinks` y `updateSettings` en un batch auditado. El reorder pasa a un `UPDATE … FROM json_each(?)` RETURNING con un evento global; con una lista vacía no hay escritura ni auditoría. `updateSettings` conserva el CAS.
- **Criterios:** CA-19 para cada función; reorder fallido → todos los órdenes intactos.
- **Verificación:** `pnpm --filter @fo/server test -- audit-atomic/social-settings && pnpm --filter @fo/server test -- social && pnpm --filter @fo/server test -- settings && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck`.

### T20f — Cierre de CA-19
- **Depende de:** T20b–T20e integradas · **Arrastra:** H1 (menor) de la revisión de T20a: la prueba ganadora de `test/audit-atomic/audit.test.ts:105` no compara `action` ni `entityType`. También H1 (menor) de la revisión de T20b: el caso `state` de `test/audit-atomic/posts.test.ts:449` cambia `updatedAt` por el `$onUpdate` del esquema; debe fijar `updatedAt: row.updatedAt` para aislar la guarda de estado. Se agregan al alcance `packages/server/test/audit-atomic/{audit,posts}.test.ts`. · **Entregable:** `test/hardening/audit-coverage.test.ts` comprueba la atomicidad de todas las funciones del inventario de CA-19 y que auth/users siguen auditando con `record`; `docs/api/audit.md` queda cerrado. No reabre archivos de dominio (si encuentra un hueco, lo reporta como bloqueo).
- **Verificación:** `pnpm --filter @fo/server test -- hardening && pnpm lint && pnpm typecheck && pnpm test && pnpm build`.

### T21 — Re-render explícito tras cambiar el alt (opción C con botón, decidida el 2026-11-28)
- **Depende de:** T20f · **Alcance:** ver tablero. No edita `content/render.ts` ni `public-*`.
- **Arrastra:** H1 (menor) de la revisión de T20f (`checkpoints/T20f-review.md`): `rollbackCases` en `test/hardening/audit-coverage.test.ts:186` cuenta como cobertura casos dentro de un `describe.skip`/`.only`/`.todo`/`skipIf`. Hay que rechazar ancestros omitidos o condicionales en `test/audit-atomic/**` y agregar una contraprueba permanente.
- **Entregable:** el diseño de `plan.md` §Seguimiento (T21):
  - `staleContentForMedia` en `media/repository.ts`: solo lectura, notas publicadas más about/privacy por coincidencia canónica de `"mediaId":"<id>"`.
  - El `PATCH` de medios responde con el `MediaItem` más `staleContent` siempre presente, que solo se llena si el alt cambió de verdad.
  - `POST /api/admin/posts/rerender` (E+) recibe `{ ids }` (1–50, sin duplicados). Re-render por nota en un batch con CAS y auditoría `update` con `metadata.change = "content_rerendered"`. Devuelve `{ updated, skipped }`, con un reintento por carrera y, después, 409.
  - `POST /api/admin/settings/rerender` (A) recibe `{}`, hace un batch con CAS y devuelve `SiteSettingsDetail`.
  - Nuevo texto de `EDIT_CONFLICT`: "Este contenido cambió por otra persona o por una actualización automática. Recarga antes de guardar."
  - Matriz de permisos, inventario de T16, `AppType` y `docs/api/**`.
- **Criterios:** CA-20 y S-14 (detalle de pruebas en el plan). `media` no importa `posts` ni `settings` (`pnpm lint` → check-architecture).
- **Verificación:** `pnpm --filter @fo/server test -- rerender && pnpm --filter @fo/server test -- media && pnpm --filter @fo/server test -- hardening && pnpm --filter @fo/shared test && pnpm lint && pnpm typecheck && pnpm test`.

### T22 — fix(auth): lista blanca de `/api/auth/*`
- **Origen:** revisión 1 de T16 (R1, `checkpoints/T16-review-r1.md`): la lista negra de T05 deja accesibles endpoints de Better Auth fuera del contrato (`update-user`, `revoke-sessions`, `revoke-session`, `list-sessions`, `two-factor/generate-backup-codes`, `change-email`, `delete-user`…), sin contrato ni auditoría. Decisión del coordinador S-13 (MEMORY.md).
- **Depende de:** T05, T18 · **Empieza:** ya.
- **Alcance:** `packages/server/src/auth/**`, `packages/server/test/auth/**`, `docs/api/auth.md`.
- **Entregable:** `/api/auth/*` solo deja pasar (método + ruta normalizada) `POST sign-in/email`, `POST sign-out`, `GET get-session`, `POST two-factor/{enable,disable,verify-totp,verify-backup-code}`, `POST change-password`, `POST revoke-other-sessions`; todo lo demás → 404 con el mismo formato que el bloqueo actual, sin llegar a Better Auth. Exporta la lista (p. ej. `allowedAuthEndpoints`) para que T16 la contraste con `createAuth(...).api`.
- **Criterios:** prueba que enumera los endpoints de `createAuth(...).api` y comprueba que cada uno, salvo los permitidos, responde 404 (incluidas variantes de mayúsculas, barra final, dobles barras y `%2F`); los permitidos siguen funcionando (suite `auth` en verde).
- **Verificación:** `pnpm --filter @fo/server test -- auth && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck`.
- **Tamaño:** S · **Paralelo:** sí, con los cambios de T16 (archivos disjuntos).

### T23 — Spike de frontend (no se integra)
- **Depende de:** T24 integrada (la rama del spike parte de su lockfile) · **Alcance:** solo su rama, `feat/001-t23-frontend-spike`: `apps/web/**`, `pnpm-lock.yaml`, `pnpm-workspace.yaml` (si hace falta) y `checkpoints/T23.md`. No toca `packages/**`.
- **Entregable:** Tailwind CSS v4 (`@tailwindcss/vite`), shadcn-svelte (Button, Input, Checkbox y Form generados), Superforms 3 y Formsnap 2 sobre SvelteKit 3.4.1 / Svelte 5.59.2 / Vite 8.4.0, sin cambiar esas versiones. Ruta `/spike-form` que valida `createSocialLinkSchema` de `@fo/shared`. Versiones resueltas exactas.
- **Criterios:** CA-21. `pnpm --filter @fo/web typecheck`, `pnpm build` y una prueba del formulario (POST con `http://` → errores; con `https://` → éxito) en verde. Si se puede, se comprueba en el navegador (`use:enhance`, sin JS, teclado); si no hay navegador, se anota como no verificado. Ante una incompatibilidad: error reproducible, paso mínimo y alternativa, sin bajar Kit/Svelte.
- **Integración:** **ninguna**. El coordinador copia la conclusión a `MEMORY.md` y a una nota en ADR-0031. La rama se conserva como referencia para la feature de frontend.

### T24 — fix(deps): `drizzle-kit` fuera del grafo de producción
- **Depende de:** — · **Empieza:** ya.
- **Alcance:** `.pnpmfile.cjs` (nuevo), `pnpm-lock.yaml`, `README.md` (nota en *Desarrollo*), `pnpm-workspace.yaml` solo si se justifica. Sin cambiar versiones ni `package.json`.
- **Entregable:** el *hook* `readPackage` acotado a `better-auth@1.7.28` que quita el *peer* opcional `drizzle-kit` (`plan.md` §Seguimiento, T24). Lockfile regenerado sin tocar entradas a mano. En `README.md`, la razón y cuándo retirar el *hook*. Si ESLint lo analiza, el archivo CommonJS no rompe `pnpm lint`.
- **Criterios:** CA-22. `pnpm audit --prod` → 0 avisos sin `auditConfig.ignore*`; `pnpm why --prod drizzle-kit` vacío; `pnpm db:generate` sin deriva; `pnpm install --frozen-lockfile` y la suite completa en verde (incluido CI: no exige cambios en `.github/`).
- **Verificación:** `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm audit --prod && pnpm db:generate && git diff --exit-code packages/db`.
- **Tamaño:** S · **Paralelo:** sí, con T20a.
