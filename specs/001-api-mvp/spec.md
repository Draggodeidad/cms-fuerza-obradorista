# 001 — API del MVP · Spec

- Fecha: 2026-11-26 23:17 CST (America/Mexico_City)
- Estado: aprobada (coordinador, a petición del usuario)
- Rama: `feat/001-api-mvp` (desde `chore/sdd-bootstrap` @ `83c789e`; ver S-1)

## Problema

El portal (`PROYECTO.md`) solo tiene planeación. El panel (`/admin`) y el sitio
público necesitan una capa de servidor que guarde y entregue notas, álbumes,
medios, redes, datos del sitio, usuarios y bitácora, con autenticación, roles y
auditoría. Esta feature construye esa capa, **la API**, antes del frontend. Así
la UI (Fases 2–5) se monta sobre contratos estables y ya probados.

Cubre la parte de servidor de las Fases 0–4 de `PROYECTO.md` §20, y los
servicios de lectura que usará la Fase 5 (las páginas públicas llaman a
servicios directamente, §7.2).

## Usuarios

- **Panel (frontend futuro):** consume `/api/admin/*` con el cliente `hc` tipado y `/api/auth/*` con el cliente de Better Auth.
- **Páginas públicas (frontend futuro):** importan los servicios de lectura pública de `packages/server`, sin pasar por HTTP.
- **Editor y admin:** los actores cuyas reglas de permisos se aplican (`PROYECTO.md` §3).
- **Operador:** levanta, migra y siembra el entorno local de forma reproducible.

## Requisitos del MVP que cubre (trazabilidad)

| Req | Origen | Resumen |
|-----|--------|---------|
| R-00 | §8, §16, §18.1, §20 F0 | Monorepo reproducible: instalar, verificar, levantar y probar la API. |
| R-01 | §9, `database.sql` | Esquema Drizzle equivalente a `database.sql`, migraciones y seed. |
| R-02 | §10.2, §14, §16.5 | Convenciones transversales: Zod, errores, paginación, cabeceras, request-id, logs, no-store. |
| R-03 | §3, §11 | Autenticación (Better Auth, Turnstile, límite de intentos, 2FA de admin, contraseña temporal) y autorización (`requireRole`). |
| R-04 | §3, §11.1 | Gestión de usuarios: crear, rol, bloquear, restablecer; último admin; sin cambiar el rol propio. |
| R-05 | §12, §9.3 | Medios: subida validada a R2, biblioteca, texto alternativo, dónde se usa, borrado seguro, `/media/*`. |
| R-06 | §5.3, §5.4, §14 | Contenido enriquecido: JSON Tiptap de lista cerrada, HTML generado en servidor y embeds `{provider,id,url}` con fachada. |
| R-07 | §2.1, §5.2, §10 | Notas: CRUD, slugs y redirecciones, categorías, concurrencia, estados y validación para publicar. |
| R-08 | §2.1, §10 | Galería: álbumes, fotos, pies, orden, portada y estados. |
| R-09 | §2.1, §10 | Redes sociales: CRUD y orden. |
| R-10 | §2.1, §10 | Datos del sitio: hero, quiénes somos, contacto, privacidad y SEO por defecto. |
| R-11 | §2.1, §14 | Bitácora: escritura en cada acción y lectura paginada para admin. |
| R-12 | §4, §7.2, §15.1 | Lectura pública: landing, listados, detalle con 301, galería, privacidad, sitemap y RSS. |
| R-13 | §2.3, §16.4 | Endurecimiento: instalación limpia, flujos integrados, matriz de permisos, logs, migraciones y CI. |

## Alcance

**Dentro:**
- Monorepo pnpm con `apps/web` (SvelteKit mínimo que monta Hono en `hooks.server.ts`) y `packages/{db,shared,server,config}`.
- Esquema Drizzle, migración inicial, seed de categorías y `site_settings`, y script del primer admin.
- Todos los endpoints de la tabla *Contrato HTTP* y los servicios de *Contrato de lectura pública*.
- Esquemas Zod compartidos (`packages/shared`), tipo `AppType` para `hc` y documentación de contratos con ejemplos en `docs/api/`.
- Pruebas unitarias (Vitest) y de integración contra D1/R2 reales en Miniflare (`@cloudflare/vitest-pool-workers`).
- Workflow de CI sin despliegue (lint, typecheck, test, build).

**Fuera:**
- UI pública y del panel (Tailwind, shadcn-svelte, Tiptap en el navegador, compresión de imágenes en el navegador). Solo se crea el shell de SvelteKit necesario para montar la API.
- Despliegue a staging/producción y job de deploy en CI: necesitan la cuenta de Cloudflare y los IDs de D1/R2 de staging (`PROYECTO.md` §20, "Antes de la Fase 0"). Es una feature posterior.
- CSP de las páginas (`kit.csp`), Lighthouse, axe y E2E de Playwright sobre la UI.
- Pre-commit con lefthook: se agrega con el frontend, para no interferir con los commits de los workers en sus worktrees.
- Todo lo de `PROYECTO.md` §2.2 y §22.

## Contrato HTTP (normativo)

Base `/api`. JSON, salvo la subida de medios (`multipart/form-data`). Detalle,
ejemplos y esquemas en `docs/api/` (los escribe cada tarea). Rol: `—` público,
`E+` editor o admin, `A` solo admin.

| Método y ruta | Rol | Tarea | Notas |
|---------------|-----|-------|-------|
| `GET /api/health` | — | T00 | `{ "status": "ok" }` |
| `POST /api/auth/sign-in/email` | — | T05 | Turnstile en cabecera `x-captcha-response`. Si hay 2FA, responde `twoFactorRedirect`. |
| `POST /api/auth/two-factor/{verify-totp,verify-backup-code}` | — | T05 | Segundo paso del login. |
| `POST /api/auth/two-factor/{enable,disable}` | sesión | T05 | Un admin no puede desactivar el 2FA (S-6). |
| `POST /api/auth/sign-out` · `GET /api/auth/get-session` | sesión | T05 | La sesión incluye `role`, `twoFactorEnabled` y `mustChangePassword`. |
| `POST /api/auth/change-password` | sesión | T05 | Turnstile. Limpia `mustChangePassword`. |
| `POST /api/auth/revoke-other-sessions` | sesión | T05 | Cerrar las demás sesiones. |
| `/api/auth/sign-up/*`, `/api/auth/admin/*`, recuperación por correo | — | T05 | **Bloqueados por HTTP** (S-2, D-A4). |
| `GET /api/admin/users` · `POST /api/admin/users` | A | T08 | Listado (`q`, `role`, `banned`, paginación) / crear con contraseña temporal. |
| `PUT /api/admin/users/:id/role` | A | T08 | 409 `LAST_ADMIN` · 403 `SELF_ACTION_FORBIDDEN`. |
| `POST /api/admin/users/:id/{ban,unban}` | A | T08 | Bloquear revoca las sesiones. 409 `LAST_ADMIN`. |
| `POST /api/admin/users/:id/password` | A | T08 | Contraseña temporal nueva; marca `mustChangePassword`. |
| `GET /api/admin/media` · `POST /api/admin/media` | E+ | T09 | Biblioteca (`q`, paginación) / subida multipart. 413 · 415. |
| `GET · PATCH /api/admin/media/:id` | E+ | T09, T21 | Leer / `altText`, `credit`. Si `PATCH` cambia `altText`, la respuesta incluye `staleContent` con el contenido publicado cuyo HTML usa ese medio (T21). |
| `GET /api/admin/media/:id/usage` | E+ | T09 | Lista de usos. |
| `DELETE /api/admin/media/:id` | A | T09 | 204 · 409 `MEDIA_IN_USE` con los usos. |
| `GET /media/*` | — | T09 | Objeto de R2, `Cache-Control: public, max-age=31536000, immutable`. |
| `GET /api/admin/categories` | E+ | T10 | Las 3 del seed. |
| `PATCH /api/admin/categories/:id` | A | T10 | Solo renombrar (D-A9, S-3). |
| `GET · POST /api/admin/posts` | E+ | T10 | Listado (`q`, `status`, `category`, `page`, `pageSize`) / crear borrador. |
| `GET · PATCH /api/admin/posts/:id` | E+ | T10 | `PATCH` exige `updatedAt` → 409 `EDIT_CONFLICT`. |
| `POST /api/admin/posts/:id/{publish,unpublish,archive,restore}` | E+ | T11 | 400 `PUBLISH_REQUIREMENTS` · 409 `INVALID_TRANSITION`. |
| `DELETE /api/admin/posts/:id` | A | T11 | Borrado definitivo, auditado. |
| `POST /api/admin/posts/rerender` | E+ | T21 | `{ ids }` (1–50): vuelve a generar el HTML de esas notas publicadas con los medios vigentes. `{ updated: [{ id, updatedAt }], skipped: [id] }`. |
| `GET · POST /api/admin/albums` | E+ | T12 | Listado / crear. |
| `GET · PATCH /api/admin/albums/:id` · `DELETE` (A) | E+ | T12 | Incluye fotos ordenadas y portada. |
| `POST /api/admin/albums/:id/{publish,unpublish,archive,restore}` | E+ | T12 | S-4. |
| `POST /api/admin/albums/:id/photos` | E+ | T12 | `{ mediaIds }`; se agregan al final. |
| `PATCH /api/admin/albums/:id/photos/order` | E+ | T12 | `{ mediaIds }` en el orden nuevo (todas las fotos). |
| `PATCH · DELETE /api/admin/albums/:id/photos/:mediaId` | E+ | T12 | Pie de foto / quitar del álbum. |
| `GET · POST /api/admin/social-links` · `PATCH · DELETE /:id` | A | T13 | `url` con `https://`, plataforma de lista cerrada. |
| `PUT /api/admin/social-links/order` | A | T13 | `{ ids }`. |
| `GET · PUT /api/admin/settings` | A | T14 | Fila única. `PUT` exige `updatedAt`. |
| `POST /api/admin/settings/rerender` | A | T21 | Vuelve a generar el HTML de Quiénes somos y Privacidad con los medios vigentes. Devuelve los ajustes con su `updatedAt` nuevo. |
| `GET /api/admin/audit-log` | A | T15 | Filtros `userId`, `action`, `entityType`, `entityId`, `from`, `to`; paginación. |

**Convenciones (R-02, `PROYECTO.md` §10.2):**

- Error: `{ "error": { "code": "…", "message": "<español, mostrable>", "details"?: … } }`. Códigos estables: `VALIDATION_ERROR` 400, `PUBLISH_REQUIREMENTS` 400, `UNAUTHENTICATED` 401, `FORBIDDEN` 403, `TWO_FACTOR_REQUIRED` 403, `PASSWORD_CHANGE_REQUIRED` 403, `SELF_ACTION_FORBIDDEN` 403, `NOT_FOUND` 404, `CONFLICT` 409, `SLUG_TAKEN` 409, `EDIT_CONFLICT` 409, `INVALID_TRANSITION` 409, `MEDIA_IN_USE` 409, `LAST_ADMIN` 409, `PAYLOAD_TOO_LARGE` 413, `UNSUPPORTED_MEDIA_TYPE` 415, `RATE_LIMITED` 429, `INTERNAL_ERROR` 500. `/api/auth/*` conserva el formato de Better Auth (S-2).
- Paginación: `page` (≥ 1, por defecto 1) y `pageSize` (1–50, por defecto 20) → `{ items, page, pageSize, total }`.
- Fechas en JSON: cadenas ISO 8601 UTC con milisegundos; IDs propios: UUID v7 (S-5).
- Concurrencia: los `PATCH`/`PUT` de nota, álbum, ajustes y categoría reciben el `updatedAt` leído; si no coincide → 409 `EDIT_CONFLICT`.
- Cada respuesta de `/api/*` lleva `x-request-id`, `Cache-Control: private, no-store` y las cabeceras de `secureHeaders`.

## Contrato de lectura pública (normativo)

Servicios de `packages/server` (sin HTTP; `PROYECTO.md` §7.2). Solo exponen contenido `published` y redes visibles. DTOs en `packages/shared` (T06).

| Función | Devuelve |
|---------|----------|
| `getHome()` | ajustes del sitio, destacada más reciente, 6 notas recientes, últimos álbumes y redes visibles (D-A7) |
| `listPublishedPosts({ page, categorySlug? })` | página de 12 notas (§4) |
| `getPostBySlug(slug)` | `{ kind: "post", post, related }` · `{ kind: "redirect", slug }` (slug anterior → 301) · `null` |
| `listPublishedAlbums({ page })` · `getAlbumBySlug(slug)` | álbumes publicados / álbum con fotos ordenadas o `null` |
| `getSiteSettings()` · `getPrivacyNotice()` · `listVisibleSocialLinks()` | datos públicos del sitio |
| `listSitemapEntries()` · `listRssItems()` | URLs públicas con `lastmod` / últimas notas para RSS |

## Criterios de aceptación

Cada `CA-n` se verifica con una prueba o un comando (constitución IV.3).
Los comandos son los scripts raíz que define T00.

- **CA-1 (T00)** — Desde un clon limpio, `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` termina en verde. `GET /api/health` responde 200 `{"status":"ok"}` en una prueba de integración del Worker y en `pnpm dev`, a través de `hooks.server.ts`. · Verificación: los comandos y `curl -s localhost:<puerto>/api/health`.
- **CA-2 (T01)** — El esquema Drizzle es equivalente a `database.sql` (más S-7). `pnpm db:generate` no produce cambios sobre la migración comprometida. `pnpm db:migrate:local` aplica en D1 local desde cero. Las migraciones dejan las 3 categorías y `site_settings.id = 1` (migración de datos, porque son fijas, D-A9). `pnpm db:seed` carga datos de demostración locales opcionales. Una prueba de integración comprueba tablas, `CHECK` y FKs (por ejemplo, `post` publicado sin `published_at` es rechazado). · Verificación: `pnpm --filter @fo/db test`, `pnpm db:generate && git diff --exit-code packages/db`.
- **CA-3 (T02)** — `packages/shared` exporta el envelope de error, el catálogo de códigos con su estado HTTP, paginación, enums (iguales a los `CHECK`), `slugify` ("Asamblea en Tabasco" → `asamblea-en-tabasco`), UUID v7, `mediaUrl` y los DTOs comunes. Las pruebas unitarias los cubren. `docs/api/README.md` documenta las convenciones con ejemplos. · Verificación: `pnpm --filter @fo/shared test`.
- **CA-4 (T03)** — El esquema de contenido acepta solo los nodos y marcas de la lista cerrada (§5.3). Rechaza HTML, nodos desconocidos y enlaces que no sean `https:`, `http:` o `mailto:`. El render a HTML escapa todo el texto. Los embeds de las 5 plataformas se reconocen como `{provider,id,url}` y una URL ajena se rechaza con "Esta URL no es de una plataforma permitida". El HTML de un embed es la fachada: sin `<script>` ni `<iframe>`. · Verificación: `pnpm --filter @fo/shared test && pnpm --filter @fo/server test -- content`.
- **CA-5 (T04)** — Toda respuesta de `/api/*` (también las de error) lleva `x-request-id`, `Cache-Control: private, no-store` y las cabeceras de seguridad. Una entrada inválida responde 400 `VALIDATION_ERROR` con `details`; una ruta inexistente, 404 `NOT_FOUND`; una excepción no controlada, 500 `INTERNAL_ERROR` sin traza. Cada petición emite una línea de log JSON con `requestId`, `method`, `path`, `status`, `durationMs` y `userId`, sin cuerpos, cookies ni cabeceras de autorización. `auditService.record()` inserta en `audit_log`. · Verificación: `pnpm --filter @fo/server test -- core`.
- **CA-6 (T05)** — Login: sin token de Turnstile o con uno inválido se rechaza; con credenciales correctas se emite una cookie `HttpOnly` y `SameSite=Lax`. El registro público está desactivado. Tras N intentos fallidos se responde 429. `login` y `login_failed` quedan en `audit_log`. · Verificación: `pnpm --filter @fo/server test -- auth`.
- **CA-7 (T05)** — `requireRole`: sin sesión → 401; editor en ruta de admin → 403; admin → 2xx. Un admin sin 2FA → 403 `TWO_FACTOR_REQUIRED` en `/api/admin/*`. Un usuario con `mustChangePassword` → 403 `PASSWORD_CHANGE_REQUIRED` hasta que cambia la contraseña. Un usuario bloqueado no puede iniciar sesión. `/api/auth/admin/*` y `sign-up` no son accesibles. `pnpm db:seed-admin` crea un admin que puede iniciar sesión. · Verificación: `pnpm --filter @fo/server test -- auth` y el procedimiento de `docs/api/auth.md`.
- **CA-8 (T06)** — Los servicios de lectura pública devuelven solo contenido publicado: borradores y archivados → `null`. Un slug anterior → `{kind:"redirect"}`. Las páginas son de 12, filtradas por categoría. La home muestra la destacada más reciente y las 6 recientes. Los álbumes traen fotos ordenadas y las redes visibles salen en orden. Sitemap y RSS listan solo lo publicado. · Verificación: `pnpm --filter @fo/server test -- public`.
- **CA-9 (T07)** — `.github/workflows/ci.yml` ejecuta install con lockfile congelado, lint, typecheck, test y build en Node y pnpm fijados, sin pasos de despliegue ni secretos. · Verificación: los mismos comandos en local y validación del YAML.
- **CA-10 (T08)** — El admin lista, crea (contraseña temporal ≥ 12, `mustChangePassword = 1`), cambia de rol, bloquea (revoca sesiones), desbloquea y restablece la contraseña. Quitar el rol o bloquear al último admin activo → 409 `LAST_ADMIN`. Actuar sobre la cuenta propia (rol o bloqueo) → 403 `SELF_ACTION_FORBIDDEN`. Un editor → 403. Cada acción se audita (`create`, `role_change`, `ban`, `unban`, `update`). · Verificación: `pnpm --filter @fo/server test -- users`.
- **CA-11 (T09)** — La subida acepta imagen y miniatura WebP, JPEG, PNG o AVIF de hasta 5 MB, comprobando los magic bytes. Un MIME fuera de lista, un SVG o bytes que no coinciden → 415; más de 5 MB → 413. Las claves `media/AAAA/MM/<uuid>.<ext>` y `_thumb` las genera el servidor. Si falla la BD, se borran los objetos de R2. `GET /media/*` sirve el objeto con `immutable` o responde 404. La biblioteca se pagina y busca, y `PATCH` edita `altText` y `credit`. `usage` lista portadas, cuerpos de notas, fotos y portadas de álbum, y hero/about/OG. `DELETE` (admin) → 409 `MEDIA_IN_USE` con usos, o 204 borrando R2. · Verificación: `pnpm --filter @fo/server test -- media`.
- **CA-12 (T10)** — Se crean borradores incompletos. El slug se genera sin acentos y con sufijo si ya existe; un slug explícito duplicado → 409 `SLUG_TAKEN`. El listado filtra por `q`, `status` y `category` y pagina hasta 50. `PATCH` sin el `updatedAt` vigente → 409 `EDIT_CONFLICT`. Cambiar el slug de una nota publicada guarda `post_slug_redirect`. `content_json` se valida y `content_html` se genera al guardar. La portada y las imágenes del cuerpo deben existir. Categorías: listar (E+) y renombrar (A). Se audita `create` y `update`. · Verificación: `pnpm --filter @fo/server test -- posts`.
- **CA-13 (T11)** — `publish` exige título, resumen, categoría, portada con texto alternativo y texto alternativo en las imágenes del cuerpo (400 `PUBLISH_REQUIREMENTS` con los faltantes). Asigna `published_at` solo la primera vez y lo conserva al republicar; se puede corregir con `PATCH publishedAt`. Transiciones válidas: borrador→publicada, publicada→borrador, publicada/borrador→archivada, archivada→borrador; el resto → 409 `INVALID_TRANSITION`. `DELETE` solo admin (editor 403). Se audita `publish`, `unpublish`, `archive`, `update` (restaurar) y `delete`. · Verificación: `pnpm --filter @fo/server test -- posts-state`.
- **CA-14 (T12)** — CRUD de álbumes con slug, fecha y lugar del evento. Se agregan fotos (medios existentes), se reordenan (la lista debe ser exactamente la del álbum), se edita el pie y se quitan. Portada: un medio del álbum o `null`. Transiciones como en notas; publicar exige ≥ 1 foto y texto alternativo en todas. `DELETE` solo admin. Todo se audita. · Verificación: `pnpm --filter @fo/server test -- albums`.
- **CA-15 (T13)** — El admin crea, edita, oculta, borra y reordena redes. `platform` es de lista cerrada y `url` debe ser `https://` (400). Un editor → 403. Todo se audita. · Verificación: `pnpm --filter @fo/server test -- social`.
- **CA-16 (T14)** — El admin lee y actualiza `site_settings`. Quiénes somos y privacidad se validan como contenido (T03) y generan su HTML. Los medios referidos deben existir. `hero_cta_url` es `https://` o una ruta relativa. Un `updatedAt` viejo → 409. Un editor → 403. Se audita `update site_settings`. · Verificación: `pnpm --filter @fo/server test -- settings`.
- **CA-17 (T15)** — El admin lee la bitácora paginada (más reciente primero) con filtros. Un editor → 403. No hay ruta que modifique ni borre filas de `audit_log`. · Verificación: `pnpm --filter @fo/server test -- audit`.
- **CA-18 (T16)** — En un clon limpio de `feat/001-api-mvp`: instalar, verificar, migrar desde cero (dos veces, la segunda sin cambios), sembrar, `db:seed-admin`, levantar y correr `pnpm api:smoke`, que recorre por HTTP real login → 2FA → notas → medios → álbum → redes → ajustes → bitácora. La matriz de permisos (sin sesión / editor / admin) cubre **todas** las rutas de `AppType` y está en verde. Ningún log contiene contraseñas, tokens ni cookies. Cada acción que modifica algo deja su fila en `audit_log`. `pnpm audit --prod` sin altas ni críticas. Todas las rutas aparecen en `docs/api/`. · Verificación: `pnpm test`, `pnpm api:smoke` y el reporte `checkpoints/T16.md`.
- **CA-19 (T20)** — En cada servicio que modifica datos (`media`, `posts`, categorías, `albums`, `social`, `settings`), la mutación y su fila de `audit_log` se confirman juntas en un `db.batch`. Si la inserción en `audit_log` falla (prueba con un *trigger* que la aborta), la respuesta es 500 y la mutación no persiste. Si la mutación no afecta filas (por ejemplo, 409 `EDIT_CONFLICT` por una carrera), no queda fila de bitácora. Las acciones que ocurren dentro de Better Auth (login, `login_failed`, `sign-out`, 2FA, cambio de contraseña y las llamadas de `users` a su API interna) quedan fuera, como riesgo aceptado y documentado en ADR-0024. · Verificación: `pnpm --filter @fo/server test -- audit-atomic` y la suite completa.
- **CA-20 (T21)** — Al cambiar el `altText` de un medio usado en el cuerpo de notas publicadas o de Quiénes somos/Privacidad, `PATCH /api/admin/media/:id` responde con `staleContent: [{ type, id, title }]` (vacío si no cambia el alt o no hay usos publicados). `POST /api/admin/posts/rerender` regenera el `content_html` de esas notas con el alt vigente, cambia su `updatedAt`, audita `update` con `metadata.change = "content_rerendered"` y omite (`skipped`) las que ya no existen o no están publicadas. `POST /api/admin/settings/rerender` hace lo mismo con los ajustes (solo admin). El mensaje de `EDIT_CONFLICT` explica que la nota pudo cambiar por otra persona o por una actualización automática. `media` no importa `posts` ni `settings` (ADR-0022). · Verificación: `pnpm --filter @fo/server test -- rerender && pnpm --filter @fo/server test -- media && pnpm lint`.
- **CA-21 (T23, spike, no se integra)** — En una rama propia, `apps/web` con Tailwind CSS v4, un componente de shadcn-svelte y un formulario mínimo con Superforms + Formsnap que valida un esquema Zod de `@fo/shared` sobre SvelteKit 3.4.1 y Svelte 5. `pnpm build`, `svelte-check` y una prueba del formulario (inválido → errores, válido → éxito) en verde, o un bloqueo documentado con la evidencia (versiones y errores) y las alternativas. · Verificación: `checkpoints/T23.md`.
- **CA-22 (T24)** — `pnpm audit --prod` ya no cuenta `drizzle-kit`/`esbuild` como dependencia de producción a través del *peer* opcional de `better-auth`, sin silenciar avisos (`auditConfig.ignore*`); o, si no hay forma limpia, el motivo queda documentado. `pnpm install --frozen-lockfile` y la suite completa en verde. · Verificación: `pnpm audit --prod` y la suite completa.

## Restricciones de la constitución que aplican

- II.1–II.6: capas `routes → service → repository → db`; ningún módulo importa el repository de otro; dependencias por parámetro; el esquema Drizzle es la fuente de verdad y no se edita una migración aplicada.
- III.1–III.5: Zod en toda entrada; el HTML solo lo genera el servidor; `requireRole` en cada `/api/admin/*`; los secretos solo en `.dev.vars`/`wrangler secret`; embeds de lista cerrada; subidas con MIME, magic bytes, tamaño y sin SVG.
- IV.1–IV.4: TypeScript estricto sin `any`; prueba de permisos (sin sesión, editor, admin) en cada endpoint; cada CA con prueba o comando; código en inglés y mensajes en español.
- V.2–V.4: sin código sin tarea comprometida; Conventional Commits; sin push ni coautoría de agentes.

## Supuestos (reversibles) y tareas que afectan

| ID | Supuesto | Afecta | Cómo revertir |
|----|----------|--------|---------------|
| S-1 | La rama de la feature sale de `chore/sdd-bootstrap` (contiene el flujo SDD; `main` solo tiene la planeación). Al llevar a `main`, primero va el PR de `chore/sdd-bootstrap`. | todas | Rebase de `feat/001-api-mvp` sobre `main` tras ese PR. |
| S-2 | La gestión de usuarios se expone en `/api/admin/users` (módulo `users`, servicios con las reglas de §3) y llama a la API interna de Better Auth. `/api/auth/admin/*` queda bloqueado por HTTP para que las reglas no se salten. `/api/auth/*` conserva el formato de error de Better Auth. | T05, T08 | **Confirmado** por el usuario (ADR-0015, ADR-0017). |
| S-3 | Categorías: solo listar (E+) y renombrar (A), por D-A9. No hay `POST` ni `DELETE` aunque §10.1 los liste. | T10 | Agregar los endpoints; el esquema ya lo permite. |
| S-4 | Los álbumes tienen endpoints de transición como las notas (§10.1 no los lista, pero `album.status` existe). | T12 | Cambiar el estado por `PATCH`. |
| S-5 | JSON con fechas ISO 8601 UTC; IDs UUID v7 con la librería que fije T00. | T02 y siguientes | Cambiar el serializador en `shared`. |
| S-6 | Un admin no puede desactivar su 2FA (D-A3); un editor sí. Turnstile se exige en `sign-in/email` y `change-password`, y el límite de intentos cubre también `two-factor/*`. | T05 | Ajustar la lista de endpoints del plugin `captcha` y del límite. |
| S-7 | Para D-A4 se agrega la columna `user.must_change_password INTEGER NOT NULL DEFAULT 0 CHECK (… IN (0,1))` a `database.sql` y a la migración inicial (no está en el esquema de referencia). | T01, T05, T08 | Nueva migración en dos pasos (§9.4). |
| S-8 | Las acciones de bitácora usan el `CHECK` existente: restaurar → `update` con `metadata.transition = "restore"`; restablecer contraseña → `update` sobre `user` con `metadata.change = "password_reset"`. | T05, T08, T11, T12 | Migración que amplía el `CHECK`. |
| S-9 | `media.usage` y su bloqueo de borrado los resuelve el repositorio de `media` con consultas de solo lectura sobre las tablas que referencian medios, más una búsqueda de `"mediaId":"<id>"` en `content_json` (formato fijado en T03). No hay dependencia circular con los servicios de `posts`, `albums` y `settings`. | T03, T09 | **Confirmado** por el usuario (ADR-0022). |
| S-10 | Facebook: solo URLs de publicación o video con ID en la ruta (`/posts/`, `/videos/`, `/reel/`, `watch?v=`, `permalink.php?story_fbid=`). Los enlaces cortos (`fb.watch`, `vm.tiktok.com`) se rechazan porque no se pueden resolver sin red. | T03 | Agregar patrones. |
| S-11 | Límites: subida de 5 MB por archivo (imagen y miniatura); login con 5 intentos por minuto por IP (`cf-connecting-ip`). | T05, T09 | Constantes en `shared`. |
| S-12 | Todas las dependencias de la API se instalan en T00 (un solo `pnpm-lock.yaml`). Las tareas siguientes no editan `package.json` ni el lockfile salvo autorización del coordinador (ver plan §Propiedad de archivos). | todas | — |
| S-13 | `/api/auth/*` es una **lista blanca**: solo los endpoints de la tabla *Contrato HTTP*; el resto → 404. Cada endpoint que se reabra lleva su auditoría y su prueba de permisos. | T05, T22 | **Confirmado** por el usuario (2026-11-28). |
| S-14 | T21 incluye Quiénes somos y Privacidad, cuyo HTML también lleva el alt de los medios. Su re-render es solo para admin, porque los ajustes son de admin. Un editor ve el aviso, pero solo puede actualizar las notas. | T21 | Quitar `settings/rerender` y avisar solo de notas. |

## Preguntas abiertas

- (ninguna bloqueante). Fuera de esta feature y pendientes del usuario: la cuenta de Cloudflare y los IDs de D1/R2 de staging para el despliegue, y los activos de marca para el frontend.
