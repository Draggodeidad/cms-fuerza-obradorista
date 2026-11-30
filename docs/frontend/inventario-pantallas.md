# Inventario de pantallas del frontend

> Derivado del código de la API en `main` (commit `03e75c8`), 2026-11-29 23:24 CST (America/Mexico_City).
> Versión anterior: commit `9e95e0a` (2026-11-28 17:25 CST). Los cambios entre las dos están en §6.
> **La API del MVP está terminada y desplegada**: features 001 (API), 002 (despliegue en Cloudflare)
> y 003 (rendimiento en el plan gratuito) fusionadas en `main` (PR #1–#7). El frontend es lo siguiente.
> La API es la fuente de verdad. Cuando `PROYECTO.md` dice otra cosa, se anota
> en §4 (Discrepancias). Lo que el código no resuelve está en §5 (Preguntas abiertas).

Fuentes leídas:

- `packages/server/src/app.ts` (montaje de rutas y middlewares globales).
- `packages/server/src/auth/*` (Better Auth, lista blanca, gates, `requireRole`).
- `packages/server/src/modules/*/routes.ts`, `service.ts` y `repository.ts`.
- `packages/server/src/public/index.ts` y `modules/*/public-service.ts` (sitio público).
- `packages/shared/src/**` (Zod, enums, límites, errores, contenido, embeds).
- `packages/db/src/schema/*` y `packages/db/migrations/0001_datos_base.sql`.
- `PROYECTO.md` §3, §4, §5 (y §10–§12 para contrastar).
- `docs/api/auth.md` (comportamiento observado de Better Auth 1.7.28).
- `docs/api/{media,posts,settings,content,audit}.md` (re-render explícito del HTML y bitácora atómica).
- `specs/002-despliegue-cloudflare/` y `specs/003-rendimiento-plan-gratuito/` (entornos, noindex, alcance de la sesión y presupuesto de CPU).

Convenciones que aplican a **todas** las pantallas del panel:

- Todo `/api/admin/*` pasa por `requireRole('editor')` y `accountGates()` (`packages/server/src/app.ts:36`). Orden de rechazo: 401 `UNAUTHENTICATED` → 403 `TWO_FACTOR_REQUIRED` (admin sin 2FA) → 403 `PASSWORD_CHANGE_REQUIRED` → 403 `FORBIDDEN` (si la ruta pide `admin`).
- Envoltura de error: `{ error: { code, message, details? } }` (`packages/shared/src/errors.ts`). `message` ya viene en español y se puede mostrar tal cual.
- `/api/auth/*` usa el formato de Better Auth: `{ code, message }` (mensaje en inglés, la UI debe traducir por `code`); el limitador responde 429 `{ message }` con cabecera `X-Retry-After`.
- `VALIDATION_ERROR` tiene **dos formas** de `details`:
  - Del validador Zod (`packages/server/src/http/validator.ts`): arreglo `[{ path, code, message }]`.
  - De los servicios: `{ fields: [...] }` o `{ mediaIds: [...] }`.
  - Cuerpo JSON mal formado: `[{ code: 'invalid_body', message: 'El cuerpo de la petición no es válido.' }]`.
- Las consultas (`query`) son `.strict()` (un parámetro desconocido produce 400), salvo `mediaQuerySchema` en `GET /api/admin/media`.
- Paginación (`packages/shared/src/pagination.ts`): `page` entero ≥ 1 (por defecto 1), `pageSize` entero 1–50 (por defecto 20). Respuesta `{ items, page, pageSize, total }`.
- Las transiciones y borrados con cuerpo validado aceptan `{}` (esquemas `.strict()` vacíos).
- Fechas en la API: ISO 8601 UTC con milisegundos (`isoDateSchema = z.iso.datetime({ precision: 3 })`). La UI muestra en `America/Mexico_City`.
- **Entornos** (`apps/web/wrangler.jsonc`, `docs/operacion/`):
  - Local: `http://127.0.0.1:5310` (`pnpm dev`), claves de prueba de Turnstile de `.dev.vars.example`.
  - Staging: `https://fuerza-obradorista-staging.worker-menu-max.workers.dev`, se despliega en cada push a `main`. Usa las **claves de prueba** de Turnstile (siempre pasan; `pnpm api:smoke` envía un token ficticio).
  - Producción: `https://fuerza-obradorista.worker-menu-max.workers.dev`, despliegue manual con aprobación. Usa el **widget real** de Turnstile (site key `0x4AAAAAAGY8W2HSRWKVLcDG`, dominio `fuerza-obradorista.worker-menu-max.workers.dev`). Sin la pantalla P-01 no se puede iniciar sesión en producción: el token solo lo genera el widget en el navegador.
  - La site key se lee de la var `TURNSTILE_SITE_KEY` del entorno; no se escribe en el código.
- **Presupuesto de CPU** (Workers Free, 10 ms por petición; ADR-0034, ADR-0035): cada petición del sitio público y del panel debe quedar muy por debajo de 10 ms. Medido en staging con la API actual: `GET /` 1 ms, `/media/*` 1 ms y `/api/admin/*` 7 ms de mediana. El SSR público no debe hacer trabajo pesado (render de contenido, transformaciones de imágenes o bucles grandes): el HTML de las notas ya viene generado y guardado. Solo el login, la 2FA y el cambio de contraseña superan el límite (scrypt, ~120–350 ms), lo cual se acepta porque son infrecuentes (un admin).
- `X-Robots-Tag: noindex` en **todas** las respuestas (hook de SvelteKit, Hono, `apps/web/_headers` para los assets y `vite dev`) mientras no haya dominio propio (PROYECTO §18.3).

---

## 0. Resumen

- **Panel (`/admin`)**: 15 pantallas. 13 salen de las 12 filas de PROYECTO.md §5.1: la fila de galería se separa en listado y editor, y `/admin/notas/nueva` con `/admin/notas/[id]` se cuenta como una sola pantalla. Las otras 2 no están en §5.1: Categorías (P-12) y Cambio obligatorio de contraseña (P-15, estado de `/admin/cuenta`).
- **Flujos de autenticación y cuenta (§3)**: 9 estados o pantallas (A-01…A-09), que se apoyan en P-01 y P-14.
- **Sitio público**: 8 pantallas para personas (S-01…S-08) y 3 recursos generados (S-09 sitemap, S-10 robots, S-11 RSS).

### Panel

| #    | Ruta                                                | Pantalla                         | Rol mínimo                                         | Endpoints principales                                                                                                                                                                                                                                                   |
| ---- | --------------------------------------------------- | -------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P-01 | `/admin/login`                                      | Inicio de sesión                 | — (anónimo)                                        | `POST /api/auth/sign-in/email`, `POST /api/auth/two-factor/verify-totp`, `POST /api/auth/two-factor/verify-backup-code`, `GET /api/auth/get-session`                                                                                                                    |
| P-02 | `/admin`                                            | Inicio                           | editor                                             | `GET /api/admin/posts` (dos veces: recientes y `status=draft`), `GET /api/admin/albums`                                                                                                                                                                                 |
| P-03 | `/admin/notas`                                      | Listado de notas                 | editor                                             | `GET /api/admin/posts`, `GET /api/admin/categories`, transiciones, `DELETE /api/admin/posts/:id` (admin)                                                                                                                                                                |
| P-04 | `/admin/notas/nueva` · `/admin/notas/[id]`          | Editor de nota                   | editor                                             | `POST` · `GET` · `PATCH /api/admin/posts[/:id]`, `POST /api/admin/posts/:id/{publish,unpublish,archive,restore}`, `GET /api/admin/categories`, `GET` · `POST` · `PATCH /api/admin/media`, `POST /api/admin/posts/rerender` (desde el aviso de contenido por actualizar) |
| P-05 | `/admin/notas/[id]/vista-previa`                    | Vista previa de nota             | editor                                             | `GET /api/admin/posts/:id` (+ servicio público `getSiteSettings`)                                                                                                                                                                                                       |
| P-06 | `/admin/galeria`                                    | Listado de álbumes               | editor                                             | `GET /api/admin/albums`, `POST /api/admin/albums`, `DELETE /api/admin/albums/:id` (admin)                                                                                                                                                                               |
| P-07 | `/admin/galeria/[id]`                               | Editor de álbum                  | editor                                             | `GET` · `PATCH /api/admin/albums/:id`, `/photos`, `/photos/order`, `/photos/:mediaId`, transiciones, `POST /api/admin/media`                                                                                                                                            |
| P-08 | `/admin/medios`                                     | Biblioteca de medios             | editor                                             | `GET` · `POST /api/admin/media`, `GET` · `PATCH /api/admin/media/:id`, `GET /api/admin/media/:id/usage`, `DELETE /api/admin/media/:id` (admin), `POST /api/admin/posts/rerender`, `POST /api/admin/settings/rerender` (admin)                                           |
| P-09 | `/admin/redes`                                      | Redes sociales                   | admin                                              | `GET` · `POST /api/admin/social-links`, `PATCH` · `DELETE /api/admin/social-links/:id`, `PUT /api/admin/social-links/order`                                                                                                                                             |
| P-10 | `/admin/sitio`                                      | Datos del sitio                  | admin                                              | `GET` · `PUT /api/admin/settings`, `POST /api/admin/settings/rerender`, `GET` · `POST` · `PATCH /api/admin/media`                                                                                                                                                       |
| P-11 | `/admin/usuarios`                                   | Usuarios                         | admin                                              | `GET` · `POST /api/admin/users`, `PUT /api/admin/users/:id/role`, `POST /api/admin/users/:id/{ban,unban,password}`                                                                                                                                                      |
| P-12 | _(sin ruta en §5.1; propuesta `/admin/categorias`)_ | Categorías                       | admin                                              | `GET /api/admin/categories`, `PATCH /api/admin/categories/:id`                                                                                                                                                                                                          |
| P-13 | `/admin/bitacora`                                   | Bitácora de auditoría            | admin                                              | `GET /api/admin/audit-log`, `GET /api/admin/users` (para el filtro por usuario)                                                                                                                                                                                         |
| P-14 | `/admin/cuenta`                                     | Mi cuenta                        | editor (y admin sin 2FA o con contraseña temporal) | `GET /api/auth/get-session`, `POST /api/auth/change-password`, `POST /api/auth/two-factor/{enable,verify-totp,disable}`, `POST /api/auth/revoke-other-sessions`, `POST /api/auth/sign-out`                                                                              |
| P-15 | `/admin/cuenta` (estado forzado)                    | Cambio obligatorio de contraseña | cualquier sesión con `mustChangePassword`          | `POST /api/auth/change-password`                                                                                                                                                                                                                                        |

### Sitio público

| #    | Ruta                           | Pantalla            | Rol mínimo | Servicios (`createPublicReader`, `packages/server/src/public/index.ts`)                       |
| ---- | ------------------------------ | ------------------- | ---------- | --------------------------------------------------------------------------------------------- |
| S-01 | `/`                            | Landing             | público    | `getHome()`                                                                                   |
| S-02 | `/notas`                       | Listado de notas    | público    | `listPublishedPosts({ page, categorySlug })`, `getSiteSettings()`, `listVisibleSocialLinks()` |
| S-03 | `/notas/[slug]`                | Detalle de nota     | público    | `getPostBySlug(slug)`, `getSiteSettings()`                                                    |
| S-04 | `/galeria`                     | Listado de álbumes  | público    | `listPublishedAlbums({ page })`                                                               |
| S-05 | `/galeria/[slug]`              | Álbum con visor     | público    | `getAlbumBySlug(slug)`                                                                        |
| S-06 | `/aviso-de-privacidad`         | Aviso de privacidad | público    | `getPrivacyNotice()`                                                                          |
| S-07 | _(cualquier ruta inexistente)_ | 404 con la marca    | público    | `getSiteSettings()`, `listVisibleSocialLinks()` (encabezado y pie)                            |
| S-08 | _(error)_                      | Error genérico      | público    | — (no debe depender de la BD)                                                                 |
| S-09 | `/sitemap.xml`                 | Sitemap             | público    | `listSitemapEntries()`                                                                        |
| S-10 | `/robots.txt`                  | Robots              | público    | — (archivo estático `apps/web/static/robots.txt`)                                             |
| S-11 | `/notas/rss.xml`               | Feed RSS            | público    | `listRssItems()`, `getSiteSettings()`                                                         |

Elementos globales del sitio público (encabezado, pie con redes, contacto y aviso): `getSiteSettings()` y `listVisibleSocialLinks()`.

---

## 1. Fichas por pantalla

### Panel

### P-01 · Inicio de sesión

- Ruta: `/admin/login`
- Rol mínimo: ninguno. Con sesión válida se redirige a `/admin` (o a `/admin/cuenta` si aplica un gate, ver §3).
- Objetivo del usuario: entrar al panel con correo y contraseña, y con el segundo factor si lo tiene activo.
- Endpoints (`packages/server/src/auth/allowed-endpoints.ts`, `packages/server/src/auth/better-auth.ts`, `packages/server/src/auth/handler.ts`):
  - `POST /api/auth/sign-in/email` → enviar credenciales, con cabecera `x-captcha-response` (token Turnstile).
  - `POST /api/auth/two-factor/verify-totp` → completar el segundo factor con TOTP.
  - `POST /api/auth/two-factor/verify-backup-code` → completar el segundo factor con un código de respaldo.
  - `GET /api/auth/get-session` → leer `user.role`, `user.twoFactorEnabled` y `user.mustChangePassword` para decidir a dónde redirigir.
- Datos que se muestran: ninguno del servidor, salvo el widget Turnstile (`TURNSTILE_SITE_KEY`, `packages/server/src/env.ts`).
- Formulario:
  - `email` → `input type="email"`, `autocomplete="username"` → requerido. El servidor solo lee `z.string().max(320)` para la bitácora (`handler.ts:16`). Better Auth valida el formato.
  - `password` → `input type="password"` con botón mostrar/ocultar, `autocomplete="current-password"` → requerido. No hay límite propio en el login.
  - Turnstile → widget en modo _managed_ → requerido. Se pide un token nuevo por intento.
  - Ayuda sugerida: "Si olvidaste tu contraseña, pide a un administrador que la restablezca." (no hay recuperación por correo).
- Filtros, búsqueda y paginación: no aplica.
- Acciones:
  - "Entrar" → `POST /api/auth/sign-in/email` → sin confirmación → la respuesta puede ser de dos tipos:
    - Sesión creada → `GET /api/auth/get-session` → redirección (§3, A-01).
    - `{ twoFactorRedirect: true, twoFactorMethods: [...] }` → pasar al desafío 2FA (A-02). Todavía no hay sesión.
- Transiciones de estado: no aplica.
- Errores que puede recibir (formato Better Auth `{ code, message }`):
  - 400 `MISSING_RESPONSE` → "Completa la verificación de seguridad."
  - 403 `VERIFICATION_FAILED` → "No pudimos verificar que eres una persona. Inténtalo de nuevo." Reiniciar el widget.
  - 401 `INVALID_EMAIL_OR_PASSWORD` → "Correo o contraseña incorrectos." No decir cuál de los dos falló.
  - 403 `BANNED_USER` → pantalla de cuenta bloqueada (A-06).
  - 429 (sin `code`, con `X-Retry-After`) → "Has realizado demasiados intentos. Espera {n} segundos." Desactivar el botón durante ese tiempo. Límite: `LOGIN_RATE_LIMIT_ATTEMPTS = 5` en `LOGIN_RATE_LIMIT_WINDOW_SECONDS = 60` (`packages/shared/src/limits.ts`).
  - 5xx / red → "Ocurrió un error. Inténtalo de nuevo más tarde."
- Estados: carga (botón con spinner, campos deshabilitados) · vacío (no aplica) · error (mensaje arriba del formulario, enfocado y anunciado con `aria-live`) · sin permiso (no aplica).
- Diálogos o subpantallas: desafío 2FA (A-02 / A-03) en la misma ruta.
- Consideraciones móviles: una sola columna. El widget Turnstile mide ~300 px de ancho y cabe en 375 px. Teclado `email` en el primer campo. Botón a todo lo ancho.

### P-02 · Inicio

- Ruta: `/admin`
- Rol mínimo: editor. El admin ve lo mismo; si se agregan accesos a Redes, Sitio, Usuarios o Bitácora, solo se muestran al admin.
- Objetivo del usuario: retomar el trabajo pendiente y crear contenido nuevo rápido.
- Endpoints:
  - `GET /api/admin/posts?pageSize=5` → últimas notas (el orden es `updatedAt` desc, `packages/server/src/modules/posts/repository.ts:29`).
  - `GET /api/admin/posts?status=draft&pageSize=5` → borradores pendientes.
  - `GET /api/admin/albums?pageSize=…` → opcional, para mostrar álbumes recientes (`packages/server/src/modules/albums/routes.ts`).
  - `POST /api/admin/albums` → "Nuevo álbum" (ver P-06).
- Datos que se muestran (de `PostSummary`, `packages/shared/src/schemas/posts.ts`): `title` → string (vacío en borradores sin título: mostrar "Sin título"), `status` → `'draft' | 'published' | 'archived'`, `category.name` → string, `updatedAt` → ISO, `author.name` → string | null, `cover.thumbUrl` → string | null. Las dos listas salen de `GET /api/admin/posts`.
- Formulario: no aplica.
- Filtros, búsqueda y paginación: fijos (`pageSize=5`, `status=draft`). Enlace "Ver todas" → `/admin/notas` (con `?status=draft` para borradores).
- Acciones:
  - "Nueva nota" → navega a `/admin/notas/nueva`.
  - "Nuevo álbum" → `POST /api/admin/albums` con `{}` o con `{ title }` → sin confirmación → redirección a `/admin/galeria/{id}`.
  - Clic en una nota → `/admin/notas/{id}`.
- Transiciones de estado: no se hacen desde aquí.
- Errores: 401 `UNAUTHENTICATED` → login (A-07). 403 `TWO_FACTOR_REQUIRED` / `PASSWORD_CHANGE_REQUIRED` → `/admin/cuenta` (A-05 / P-15). 500 `INTERNAL_ERROR` → aviso en la tarjeta afectada con "Reintentar".
- Estados: carga (esqueletos de tarjetas) · vacío: "Aún no hay notas. Crea la primera." / "No tienes borradores pendientes." · error (por tarjeta, no de página completa) · sin permiso (no aplica al editor).
- Diálogos o subpantallas: ninguno.
- Consideraciones móviles: los accesos rápidos van arriba como dos botones grandes. Las listas se apilan y cada nota se muestra como fila compacta (título, badge de estado, fecha relativa).

### P-03 · Listado de notas

- Ruta: `/admin/notas`
- Rol mínimo: editor. Solo el admin ve "Eliminar definitivamente".
- Objetivo del usuario: encontrar una nota para editarla o cambiar su estado.
- Endpoints (`packages/server/src/modules/posts/routes.ts`):
  - `GET /api/admin/posts` → listado paginado.
  - `GET /api/admin/categories` → opciones del filtro de categoría.
  - `POST /api/admin/posts/:id/{publish,unpublish,archive,restore}` → acciones rápidas por fila.
  - `DELETE /api/admin/posts/:id` → solo admin, responde 204.
- Datos que se muestran (de `PostSummary`): `title`, `slug`, `excerpt` (opcional en tabla), `status`, `isFeatured` → boolean (icono), `cover.thumbUrl`, `category.name`, `author.name`, `publishedAt` → ISO | null, `updatedAt` → ISO. Paginación: `page`, `pageSize`, `total`.
- Formulario: no aplica.
- Filtros, búsqueda y paginación (`postsQuerySchema`):
  - `q` → `z.string().trim().max(200)`, opcional. Busca en `title` **o** `excerpt`, sin distinguir mayúsculas (`instr(lower(...))`).
  - `status` → `'draft' | 'published' | 'archived'`, opcional.
  - `category` → **ID** de categoría (`categoryIdSchema = z.string().trim().min(1).max(100)`), p. ej. `cat_noticia`, `cat_comunicado`, `cat_actualizacion`. No acepta slug.
  - `page`, `pageSize` (1–50).
  - Orden fijo: `updatedAt` desc, luego `id` desc. No hay parámetro de orden.
  - Se sugiere reflejar los filtros en la URL del panel (`?q=&status=&category=&page=`).
- Acciones:
  - "Nueva nota" → `/admin/notas/nueva`.
  - Fila → `/admin/notas/{id}`.
  - "Publicar" → `POST …/publish` → sin confirmación → toast "Nota publicada." Si responde `PUBLISH_REQUIREMENTS`, abrir el editor con la lista de faltantes.
  - "Despublicar" → `POST …/unpublish` → confirmación simple → toast "Nota devuelta a borrador."
  - "Archivar" → `POST …/archive` → **confirmación con el nombre** (PROYECTO §5.5) → toast "Nota archivada."
  - "Restaurar" → `POST …/restore` → sin confirmación → toast "Nota restaurada como borrador."
  - "Eliminar definitivamente" (admin) → `DELETE /api/admin/posts/:id` → **diálogo destructivo con el título** → toast "Nota eliminada." y se recarga la página actual.
- Transiciones de estado (`transitionPost`, `packages/server/src/modules/posts/service.ts:469`):
  - `draft` → `publish`, `archive`
  - `published` → `unpublish` (vuelve a `draft`), `archive`
  - `archived` → `restore` (vuelve a `draft`)
  - Cualquier otra → 409 `INVALID_TRANSITION`.
- Errores:
  - 400 `VALIDATION_ERROR` (filtro inválido) → limpiar el filtro y avisar.
  - 400 `PUBLISH_REQUIREMENTS` → "Completa los requisitos de la nota antes de publicarla." + lista de `details.missing`.
  - 404 `NOT_FOUND` → "No encontramos esta nota." y se recarga la lista.
  - 409 `INVALID_TRANSITION` → "No puedes cambiar al estado solicitado." o "La nota cambió durante la operación. Recarga e inténtalo de nuevo." y se recarga.
  - 403 `FORBIDDEN` (editor en `DELETE`) → no debería ocurrir porque el botón está oculto. Mostrar el mensaje del servidor.
  - 401 / 403 de gates → ver §3.
- Estados: carga (filas esqueleto) · vacío sin filtros: "Aún no hay notas. Crea la primera." · vacío con filtros: "No hay notas que coincidan. Prueba con otros filtros." + "Limpiar filtros" · error (banner con "Reintentar") · sin permiso (no aplica).
- Diálogos o subpantallas: confirmar archivar (con nombre), confirmar eliminar (con nombre), confirmar despublicar.
- Consideraciones móviles: la tabla pasa a tarjetas (miniatura, título, badges de estado y categoría, fecha). Los filtros van en un panel desplegable "Filtros (n)". Las acciones por fila van en un menú "⋯".

### P-04 · Editor de nota

- Ruta: `/admin/notas/nueva` (crear) y `/admin/notas/[id]` (editar).
- Rol mínimo: editor. Solo el admin ve "Eliminar definitivamente".
- Objetivo del usuario: redactar, ilustrar y publicar una nota.
- Endpoints:
  - `POST /api/admin/posts` → crear borrador (201, `PostDetail`). Todos los campos son opcionales; sin `categoryId` se usa `cat_noticia` (`service.ts:319`). Sin `slug` se genera con `slugify(title)` y un sufijo `-2`, `-3`… si hace falta; si queda vacío, el slug es `nota`.
  - `GET /api/admin/posts/:id` → cargar (`PostDetail`).
  - `PATCH /api/admin/posts/:id` → guardar. Requiere `updatedAt`.
  - `POST /api/admin/posts/:id/{publish,unpublish,archive,restore}` → estado.
  - `DELETE /api/admin/posts/:id` → admin.
  - `GET /api/admin/categories` → opciones de categoría (`CategoryItem[]`, ordenadas por `sortOrder`).
  - `GET /api/admin/media`, `POST /api/admin/media`, `PATCH /api/admin/media/:id` → portada e imágenes del cuerpo, y corrección del texto alternativo.
- Datos que se muestran (de `PostDetail`):
  - `id`, `slug`, `title`, `excerpt`, `status`, `isFeatured`.
  - `contentJson` (documento Tiptap) y `contentHtml` (render del servidor, solo para la vista previa).
  - `coverMediaId` y `cover` (`MediaItem` con `url`, `thumbUrl`, `altText`, `width`, `height`, `credit`).
  - `categoryId` y `category` (`CategoryItem`).
  - `author` (`UserSummary`: `id`, `email`, `name`, `role`) · `authorId` · `updatedBy` (**solo ID**).
  - `seoTitle`, `seoDescription`.
  - `publishedAt`, `createdAt`, `updatedAt`.
- Formulario (`editableFields` en `packages/shared/src/schemas/posts.ts`):
  - `title` → input de texto grande (H1) → `z.string().trim().max(300)`, opcional para guardar y obligatorio para publicar → ayuda: "Es el título principal de la nota."
  - `slug` → input con prefijo `/notas/` y botón "Generar del título" → `z.string().min(1).max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)`, mensaje "Usa letras minúsculas sin acentos, números y guiones." → ayuda: "Si la nota ya está publicada, el enlace anterior seguirá funcionando." (se guarda en `post_slug_redirect`). Para previsualizar se usa `slugify` de `packages/shared/src/slug.ts`.
  - `excerpt` → textarea con contador → `z.string().trim().max(2000)`, obligatorio para publicar → ayuda: "Aparece en listados y al compartir en redes."
  - `contentJson` → editor Tiptap con la lista cerrada → `contentDocumentSchema` (`packages/shared/src/content/schema.ts`):
    - Nodos: `paragraph`, `heading` (`level` 2 o 3), `bulletList`, `orderedList`, `listItem` (debe empezar con párrafo: "La lista debe comenzar con un párrafo"), `blockquote`, `horizontalRule`, `image` (`attrs.mediaId` UUID v7 y `attrs.caption` ≤ 2000), `embed` (`attrs: { provider, id, url }`), `text`, `hardBreak`.
    - Marcas: `bold`, `italic`, `underline`, `link` (`href` 1–2048, protocolos `https:`, `http:` o `mailto:`; mensaje "El enlace debe usar https:, http: o mailto:"). Máximo 4 marcas por texto y sin repetir ("No se permiten marcas repetidas").
    - Límites: `MAX_CONTENT_BYTES` = 1 MiB, `MAX_CONTENT_DEPTH` = 32, `MAX_CONTENT_NODES` = 10 000, `MAX_TEXT_LENGTH` = 100 000 por nodo de texto. Mensaje: "El contenido supera los límites de tamaño o profundidad o no es JSON".
  - `coverMediaId` → selector de imagen (portada) con vista previa y texto alternativo → `uuidSchema.nullable()` → obligatorio para publicar, con `altText` no vacío.
  - `categoryId` → `select` con las categorías → `z.string().trim().min(1).max(100)`. Si no existe: "Selecciona una categoría existente." (`details.fields: ['categoryId']`).
  - `isFeatured` → interruptor → `z.boolean()` → ayuda: "La landing muestra en grande la nota destacada publicada más reciente."
  - `seoTitle` → input (sección plegable "SEO") → `z.string().trim().max(300).nullable()` → ayuda: "Si lo dejas vacío se usa el título."
  - `seoDescription` → textarea → `z.string().trim().max(2000).nullable()` → ayuda: "Si lo dejas vacío se usa el resumen."
  - `publishedAt` → selector de fecha y hora, **solo visible si la nota ya tiene `publishedAt`** → `isoDateSchema` (ISO UTC con ms). Si se envía antes de la primera publicación: "La fecha solo puede corregirse después de la primera publicación." (`details.fields: ['publishedAt']`).
  - `updatedAt` → oculto, el último recibido del servidor → token de concurrencia.
  - Embeds: campo "Pega la URL" → validar en el navegador con `embedUrlSchema` (`packages/shared/src/content/embeds.ts`), que deduce `{ provider, id, url }`. URL ≤ 2048, id ≤ 256. Mensaje: "Esta URL no es de una plataforma permitida". Formatos aceptados:
    - YouTube: `watch?v=`, `youtu.be/…`, `/shorts/`, `/embed/`, `/live/`.
    - X o Twitter: `/{usuario}/status/{id}`.
    - Facebook: `/{página}/posts/{id}`, `/videos/{id}`, `/reel/{id}`, `/watch?v=`, `/permalink.php?story_fbid=`.
    - Instagram: `/p/`, `/reel/`, `/tv/`.
    - TikTok: `/@{usuario}/video/{id}`.
- Filtros, búsqueda y paginación: dentro del selector de imagen (ver §2).
- Acciones:
  - "Guardar":
    - En `/nueva`: `POST /api/admin/posts` → redirección a `/admin/notas/{id}` y toast "Borrador creado."
    - En `[id]`: `PATCH /api/admin/posts/:id` con los campos cambiados y `updatedAt` → toast "Cambios guardados." Se reemplaza el estado local por la respuesta, incluido el nuevo `updatedAt`.
  - "Publicar" (en `draft`) → **guardar primero si hay cambios** y después `POST …/publish`. La transición usa el estado guardado en la BD y no recibe `updatedAt` → toast "Nota publicada."
  - "Despublicar" (en `published`) → `POST …/unpublish` → confirmación simple.
  - "Archivar" (en `draft` o `published`) → `POST …/archive` → confirmación con el título.
  - "Restaurar" (en `archived`) → `POST …/restore`.
  - "Vista previa" → abre `/admin/notas/{id}/vista-previa` en otra pestaña. Pedir guardar primero si hay cambios (la vista previa usa `contentHtml` guardado).
  - "Eliminar definitivamente" (admin) → `DELETE` → diálogo destructivo con el título → redirección a `/admin/notas` y toast "Nota eliminada."
  - Respaldo local en `localStorage` cada pocos segundos y aviso al salir con cambios sin guardar (PROYECTO §5.2; solo cliente). Al volver, ofrecer "Recuperar la versión local".
- Transiciones de estado: iguales a P-03. Se muestra la barra de acciones según `status`.
- Errores:
  - 400 `VALIDATION_ERROR`:
    - Del validador: marcar cada `details[].path` en su campo.
    - "Una o más imágenes ya no existen en la biblioteca." con `details.mediaIds` → resaltar esas imágenes en el cuerpo o la portada.
    - `details.fields: ['categoryId' | 'publishedAt']` → marcar ese campo.
  - 400 `PUBLISH_REQUIREMENTS` → panel "Antes de publicar" con `details.missing[]`. Cada elemento tiene `field` (`'title' | 'excerpt' | 'categoryId' | 'coverMediaId' | 'cover.altText' | 'contentJson.images.altText'`) y `mediaId?`. Para `*.altText`, abrir la edición de texto alternativo de esa imagen (`PATCH /api/admin/media/:id`).
  - 404 `NOT_FOUND` → "No encontramos esta nota." y enlace al listado. También "No encontramos la categoría de esta nota."
  - 409 `SLUG_TAKEN` → en el campo slug: "Esta dirección ya está en uso. Elige otra."
  - 409 `EDIT_CONFLICT` → diálogo con el mensaje del servidor ("Este contenido cambió por otra persona o por una actualización automática. Recarga antes de guardar.") y las opciones "Recargar" (perder cambios locales) o "Copiar mi texto". **Un PATCH sin `updatedAt` también da `EDIT_CONFLICT`.** La "actualización automática" es un re-render del HTML (`POST /api/admin/posts/rerender`, ver P-08): avanza `updatedAt` aunque nadie haya tocado el texto, así que una nota abierta antes queda obsoleta.
  - 409 `INVALID_TRANSITION` → recargar la nota y avisar.
  - 413 / 415 al subir imágenes desde el editor → ver P-08.
  - 401 / 403 de gates → §3.
- Estados: carga (esqueleto del editor) · vacío (documento nuevo con marcador "Empieza a escribir…") · error al cargar (pantalla con "Reintentar" y "Volver a notas") · sin permiso (no aplica; el botón de eliminar se oculta al editor) · guardando / guardado / cambios sin guardar (indicador junto a "Guardar").
- Diálogos o subpantallas:
  - Selector de imagen (portada e imagen del cuerpo), con pestaña "Subir".
  - Edición de texto alternativo y crédito de una imagen. Si cambia el alt de una imagen usada en el cuerpo de notas publicadas, la respuesta trae `staleContent` y se muestra el aviso de contenido por actualizar (§2). Si la nota abierta es una de ellas, conviene guardar la nota en lugar de usar el re-render: guardar ya regenera su HTML.
  - Insertar publicación de redes (embed) con botón "Probar" (carga real en el panel).
  - Insertar o editar enlace.
  - Requisitos para publicar.
  - Confirmar archivar o eliminar.
  - Aviso de cambios sin guardar.
  - Recuperar respaldo local.
  - Conflicto de edición.
- Consideraciones móviles: barra de herramientas de Tiptap fija sobre el teclado, con desplazamiento horizontal. Los metadatos (categoría, portada, destacada, SEO, slug) se mueven a un panel "Detalles" (hoja inferior). "Guardar" fijo abajo. El selector de imagen se abre a pantalla completa y ofrece la cámara (`accept="image/*"`).

### P-05 · Vista previa de nota

- Ruta: `/admin/notas/[id]/vista-previa`
- Rol mínimo: editor.
- Objetivo del usuario: ver la nota tal como se verá en el sitio público, incluso si es un borrador.
- Endpoints:
  - `GET /api/admin/posts/:id` → `contentHtml`, `title`, `excerpt`, `cover`, `category`, `publishedAt`, `updatedAt`, `seoTitle`, `seoDescription`.
  - Encabezado y pie públicos: el `load` de SvelteKit en el servidor usa `createPublicReader().getSiteSettings()` y `listVisibleSocialLinks()`. **No** usa `GET /api/admin/settings`, que exige admin (ver §5).
- Datos que se muestran: los mismos que S-03, pero con datos de `PostDetail` (`cover` es `MediaItem`, no `PublicMedia`). No hay "relacionadas" (no existe endpoint admin).
- Formulario: no aplica.
- Filtros, búsqueda y paginación: no aplica.
- Acciones: "Volver al editor" → `/admin/notas/{id}`. Los embeds se muestran con la fachada; "Probar" carga el contenido real.
- Transiciones de estado: ninguna.
- Errores: 404 `NOT_FOUND` → "No encontramos esta nota." · 401 / 403 → §3.
- Estados: carga · vacío (si `contentHtml` está vacío: "Esta nota aún no tiene contenido.") · error · sin permiso (no aplica). Se muestra siempre una franja fija "Vista previa · Borrador | Publicada | Archivada".
- Diálogos o subpantallas: ninguno.
- Consideraciones móviles: igual que S-03 en 375 px. La franja de vista previa no debe tapar el encabezado.

### P-06 · Listado de álbumes

- Ruta: `/admin/galeria`
- Rol mínimo: editor. Solo el admin ve "Eliminar definitivamente".
- Objetivo del usuario: encontrar o crear un álbum.
- Endpoints (`packages/server/src/modules/albums/routes.ts`):
  - `GET /api/admin/albums` → listado (`AlbumSummary`).
  - `POST /api/admin/albums` → crear (201, `AlbumDetail`). Todos los campos son opcionales. **No acepta `coverMediaId`**: "Primero agrega la portada a las fotos del álbum."
  - `POST /api/admin/albums/:id/{publish,unpublish,archive,restore}` → acciones rápidas.
  - `DELETE /api/admin/albums/:id` → admin, 204.
- Datos que se muestran (de `AlbumSummary`, `packages/shared/src/schemas/albums.ts`): `title`, `slug`, `description`, `status`, `cover` (`MediaItem | null`, usar `thumbUrl`), `eventDate`, `location`, `publishedAt`, `createdAt`, `updatedAt`. No incluye el número de fotos (ver §5).
- Formulario: creación rápida (diálogo) con `title` → `z.string().trim().max(300)`. El resto se edita en P-07.
- Filtros, búsqueda y paginación (`albumsQuerySchema`): `q` (`trim().max(200)`; busca en `title`, `description` y `location`) · `status` (`'draft' | 'published' | 'archived'`) · `page`, `pageSize`. Orden fijo: `updatedAt` desc.
- Acciones:
  - "Nuevo álbum" → `POST /api/admin/albums` → redirección a `/admin/galeria/{id}`.
  - Publicar, despublicar, archivar y restaurar → igual que en notas; archivar pide confirmación con el nombre.
  - "Eliminar definitivamente" (admin) → `DELETE` → diálogo destructivo con el título → toast "Álbum eliminado." Las imágenes siguen en la biblioteca.
- Transiciones de estado (`transitionAlbum`, `albums/service.ts:222`): `draft` → `publish` | `archive`; `published` → `unpublish` | `archive`; `archived` → `restore`.
- Errores:
  - 400 `PUBLISH_REQUIREMENTS` → "Agrega al menos una foto y texto alternativo en todas las imágenes." con `details.missing[]` (`{ field: 'photos' }` o `{ field: 'altText', mediaId }`).
  - 404 `NOT_FOUND` → "No encontramos este álbum."
  - 409 `INVALID_TRANSITION` → "No puedes cambiar al estado solicitado."
  - 409 `EDIT_CONFLICT` (en transición o borrado concurrente) → recargar.
  - 409 `SLUG_TAKEN` (si se envía `slug` al crear).
- Estados: carga · vacío: "Aún no hay álbumes. Crea el primero." · vacío con filtros: "No hay álbumes que coincidan." · error · sin permiso (no aplica).
- Diálogos o subpantallas: nuevo álbum (título), confirmar archivar, confirmar eliminar.
- Consideraciones móviles: rejilla de tarjetas a 1 columna con la portada 16:9. Filtros plegables.

### P-07 · Editor de álbum

- Ruta: `/admin/galeria/[id]`
- Rol mínimo: editor. Solo el admin ve "Eliminar definitivamente".
- Objetivo del usuario: subir fotos, escribir pies, ordenarlas, elegir portada y publicar.
- Endpoints (`packages/server/src/modules/albums/routes.ts`):
  - `GET /api/admin/albums/:id` → `AlbumDetail`.
  - `PATCH /api/admin/albums/:id` → datos del álbum (requiere `updatedAt`).
  - `POST /api/admin/albums/:id/photos` → agregar `{ mediaIds }` ya subidos.
  - `PATCH /api/admin/albums/:id/photos/order` → `{ mediaIds }` con **todas** las fotos en el nuevo orden.
  - `PATCH /api/admin/albums/:id/photos/:mediaId` → `{ caption }`.
  - `DELETE /api/admin/albums/:id/photos/:mediaId` → quitar del álbum (la imagen sigue en la biblioteca). Si era la portada, `coverMediaId` pasa a `null`.
  - `POST /api/admin/albums/:id/{publish,unpublish,archive,restore}`.
  - `DELETE /api/admin/albums/:id` → admin.
  - `POST /api/admin/media` → subir cada foto (imagen y miniatura). `GET /api/admin/media` → "Agregar desde la biblioteca". `PATCH /api/admin/media/:id` → texto alternativo y crédito.
- Datos que se muestran (de `AlbumDetail`): los de `AlbumSummary` más `coverMediaId`, `createdBy` y `updatedBy` (**solo IDs**) y `photos[]`. Cada foto es un `MediaItem` con `caption` y `sortOrder`, ordenadas por `sortOrder` y luego `mediaId`.
- Formulario (`createAlbumSchema` / `updateAlbumSchema`):
  - `title` → input → `trim().max(300)`.
  - `slug` → input con prefijo `/galeria/` → `min(1).max(200)`, regex `^[a-z0-9]+(?:-[a-z0-9]+)*$`, mensaje "Usa letras minúsculas sin acentos, números y guiones." → ayuda: "Cambiarlo rompe los enlaces compartidos del álbum." (no hay redirecciones para álbumes; ver §4).
  - `description` → textarea → `trim().max(10000)`.
  - `eventDate` → selector de fecha → `isoDateSchema.nullable()` (ISO UTC con ms; ver §5 sobre la zona horaria).
  - `location` → input → `trim().max(500).nullable()`.
  - `coverMediaId` → elegir con una estrella sobre una de las fotos → `uuidSchema.nullable()`. Debe ser una foto del álbum: "La portada debe ser una de las fotos del álbum." (`details.fields: ['coverMediaId']`).
  - `updatedAt` → oculto.
  - `caption` por foto → textarea en línea → `z.string().trim().max(2000)`.
  - `mediaIds` (agregar) → al menos uno ("Selecciona al menos una imagen.") y sin repetidos ("No repitas imágenes en la lista.").
- Filtros, búsqueda y paginación: en "Agregar desde la biblioteca" (ver §2). `AlbumDetail.photos` no se pagina.
- Acciones:
  - "Subir fotos" → uploader múltiple: compresión en el navegador → `POST /api/admin/media` de 3 en 3 → al terminar el lote, `POST /api/admin/albums/:id/photos` con los `id` → toast "Fotos agregadas al álbum."
  - "Agregar desde la biblioteca" → selector múltiple → `POST …/photos`. Si alguna ya está: "Una imagen seleccionada ya está en el álbum."
  - Arrastrar para reordenar → `PATCH …/photos/order` al soltar, con el orden completo. Alternativa accesible: botones "Mover antes" y "Mover después".
  - Editar pie → `PATCH …/photos/:mediaId` al perder el foco o con "Guardar pie".
  - "Usar como portada" → `PATCH /api/admin/albums/:id` con `{ coverMediaId, updatedAt }`.
  - "Quitar del álbum" → `DELETE …/photos/:mediaId` → confirmación simple → toast "Foto quitada del álbum."
  - "Guardar" (datos) → `PATCH /api/admin/albums/:id` → toast "Álbum actualizado."
  - Transiciones y eliminación como en P-06.
- Transiciones de estado: iguales a P-06. Para publicar se exige ≥ 1 foto y `altText` no vacío en **todas** (`albums/service.ts:236`). La portada no es obligatoria.
- Errores:
  - 400 `VALIDATION_ERROR`:
    - "Una o más imágenes ya no existen en la biblioteca." (`details.mediaIds`).
    - "Una imagen seleccionada ya está en el álbum."
    - "El orden debe incluir exactamente todas las fotos del álbum."
    - "La portada debe ser una de las fotos del álbum."
    - Errores de campo del validador.
  - 400 `PUBLISH_REQUIREMENTS` → panel de faltantes; para cada `mediaId` sin alt, abrir su edición.
  - 404 `NOT_FOUND` → "No encontramos este álbum." · "Esta foto no está en el álbum." · "Una imagen de este álbum ya no existe."
  - 409 `EDIT_CONFLICT` → en `PATCH` (token viejo o ausente) y cuando otra operación de fotos ganó la carrera → recargar el álbum.
  - 409 `SLUG_TAKEN`, 409 `INVALID_TRANSITION`.
  - 413 `PAYLOAD_TOO_LARGE` / 415 `UNSUPPORTED_MEDIA_TYPE` al subir → error por foto con "Reintentar".
- Estados: carga · vacío de fotos: "Este álbum aún no tiene fotos. Sube las primeras." · error · sin permiso (no aplica) · progreso por foto (en cola, comprimiendo, subiendo %, listo, error).
- Diálogos o subpantallas:
  - Uploader múltiple.
  - Selector de imagen múltiple.
  - Edición de texto alternativo y crédito.
  - Confirmar quitar foto.
  - Confirmar archivar o eliminar (con nombre).
  - Requisitos para publicar.
  - Aviso de cambios sin guardar (datos del álbum).
- Consideraciones móviles: rejilla de 2 columnas. Arrastrar con pulsación larga, más los botones "Mover antes" y "Mover después". Datos del álbum en un acordeón sobre las fotos. Botón "Subir fotos" fijo, que abre cámara o galería.

### P-08 · Biblioteca de medios

- Ruta: `/admin/medios`
- Rol mínimo: editor. Solo el admin ve "Eliminar".
- Objetivo del usuario: buscar imágenes, corregir su texto alternativo y crédito, y ver dónde se usan.
- Endpoints (`packages/server/src/modules/media/routes.ts`):
  - `GET /api/admin/media` → listado paginado de `MediaItem`.
  - `POST /api/admin/media` → `multipart/form-data` (201).
  - `GET /api/admin/media/:id` → detalle (útil para el enlace directo del panel lateral).
  - `PATCH /api/admin/media/:id` → `altText` y/o `credit`. Responde `MediaPatchResult`: todos los campos de `MediaItem` más `staleContent: StaleContent[]`, siempre presente (`packages/shared/src/schemas/media.ts`).
  - `GET /api/admin/media/:id/usage` → `MediaUsage[]`.
  - `DELETE /api/admin/media/:id` → admin, 204.
  - `POST /api/admin/posts/rerender` → editor. Cuerpo `{ ids: uuid[] }` (1–50, sin repetir). Responde `RerenderPostsResult` `{ updated: [{ id, updatedAt }], skipped: string[] }`.
  - `POST /api/admin/settings/rerender` → **admin**. Cuerpo `{}`. Responde `SiteSettingsDetail` con la versión nueva.
- Datos que se muestran (de `MediaItem`, `packages/shared/src/dto.ts`):
  - `id`, `url`, `thumbUrl`, `originalName`, `mimeType`, `sizeBytes`, `width`, `height`, `altText`, `credit`.
  - `uploadedBy` (**solo ID**), `createdAt`, `updatedAt`.
  - `r2Key` y `thumbR2Key`: no mostrarlos.
  - Usos (`mediaUsageSchema`): `{ type, id, title }`, con `type` en `post_cover`, `post_content`, `album_photo`, `album_cover`, `settings_hero`, `settings_about`, `settings_og`, `settings_about_content`, `settings_privacy_content`. Para los ajustes, `id` es `"1"` y `title` es fijo ("Portada del sitio", "Quiénes somos", "Imagen para compartir", "Texto de quiénes somos", "Aviso de privacidad").
- Formulario:
  - Subida (`mediaUploadSchema`, `.strict()`):
    - `image` → `File` ("Selecciona una imagen.").
    - `thumbnail` → `File` ("Selecciona una miniatura."). El navegador la genera (~400 px).
    - `width` y `height` → enteros positivos, opcionales. El servidor usa las dimensiones del archivo.
    - `altText` → `max(1000)`, opcional.
    - `credit` → `max(500)`, opcional.
    - Cada archivo debe pesar ≤ `MAX_UPLOAD_BYTES` (5 MiB) y ser `image/webp`, `image/jpeg`, `image/png` o `image/avif`. Se comprueba la firma de bytes. Cuerpo total ≤ 10 MiB + 64 KiB.
  - Edición (`mediaPatchSchema`):
    - `altText` → textarea → `z.string().max(1000)` → ayuda: "Describe lo que se ve. Es obligatorio para publicar."
    - `credit` → input → `z.string().max(500).nullable()` → ayuda: "Autor o fuente de la foto (opcional)."
    - Debe venir al menos uno: "Indica el texto alternativo o el crédito que deseas cambiar."
- Filtros, búsqueda y paginación (`mediaQuerySchema`, **no** `.strict()`): `q` (`trim().max(200)`; busca en `originalName`, `altText` y `credit`) · `page`, `pageSize`. Orden fijo: `createdAt` desc. No hay filtro por "sin texto alternativo", "sin usar" ni tipo (ver §5).
- Acciones:
  - "Subir imágenes" → uploader múltiple → `POST /api/admin/media` → toast "Imagen subida."
  - Clic en una imagen → panel de detalle: `GET /api/admin/media/:id/usage` + formulario de edición.
  - "Guardar" → `PATCH /api/admin/media/:id` → toast "Datos de la imagen actualizados." Si `staleContent` no está vacío, mostrar el **aviso de contenido por actualizar** (§2):
    - `staleContent` (`StaleContent`, `{ type, id, title }`) solo se llena cuando cambia `altText`. Lista una entrada por **nota publicada** que usa la imagen en su cuerpo (`type: 'post_content'`) y por cada texto del sitio (`settings_about_content`, `settings_privacy_content`, con `id: "1"`). No incluye portadas, álbumes, hero, imagen de "Quiénes somos" ni OG (`docs/api/media.md`): solo los cuerpos con HTML guardado.
    - Texto sugerido: "El sitio público todavía muestra el texto alternativo anterior en estos contenidos." + la lista con enlaces.
    - "Actualizar notas" → `POST /api/admin/posts/rerender` `{ ids }` con los `post_content`. Toast "Notas actualizadas." Si `skipped` trae IDs, avisar: "Algunas notas ya no están publicadas y no se actualizaron."
    - "Actualizar textos del sitio" → `POST /api/admin/settings/rerender` `{}`. **Solo admin**: el editor ve las entradas de ajustes, pero en lugar del botón recibe el aviso "Pide a un administrador que actualice los textos del sitio."
    - El aviso es informativo: cerrar sin actualizar deja el HTML anterior hasta que alguien guarde ese contenido. No hay re-render automático ni en segundo plano.
  - "Copiar URL" → portapapeles (`url`).
  - "Eliminar" (admin) → primero `GET …/usage`. Si hay usos, mostrar la lista y deshabilitar el borrado. Si no, diálogo destructivo con `originalName` → `DELETE` → toast "Imagen eliminada."
  - Cada uso enlaza a su pantalla: `post_*` → `/admin/notas/{id}`, `album_*` → `/admin/galeria/{id}`, `settings_*` → `/admin/sitio` (solo admin).
- Transiciones de estado: no aplica.
- Errores:
  - 400 `VALIDATION_ERROR` (campos, o falta `image` / `thumbnail`).
  - 404 `NOT_FOUND`.
  - 409 `MEDIA_IN_USE` → "Esta imagen está en uso y no se puede borrar." con `details` = `MediaUsage[]`.
  - 413 `PAYLOAD_TOO_LARGE` → "El archivo supera el tamaño máximo de 5 MB."
  - 415 `UNSUPPORTED_MEDIA_TYPE` → "Solo se permiten imágenes WebP, JPEG, PNG o AVIF."
  - 403 `FORBIDDEN` (editor en `DELETE`, o en `settings/rerender`).
  - 409 `EDIT_CONFLICT` en `PATCH` → otra petición cambió o borró la imagen mientras se guardaba: recargar el detalle.
  - En los re-render: 400 `VALIDATION_ERROR` (una imagen del cuerpo ya no existe; nunca llega como `skipped`) · 409 `EDIT_CONFLICT` (la nota o los ajustes cambiaron durante la operación; se puede repetir) · 500 `INTERNAL_ERROR`. En notas, la atomicidad es **por nota**: si falla a la mitad, las anteriores ya quedaron actualizadas, y repetir la lista completa es seguro.
- Estados: carga (rejilla esqueleto) · vacío: "Aún no hay imágenes. Sube la primera." · vacío de búsqueda: "No encontramos imágenes con ese texto." · error · sin permiso (no aplica) · insignia "Sin texto alternativo" cuando `altText.trim() === ''`.
- Diálogos o subpantallas: uploader múltiple, panel o hoja de detalle (edición y usos), confirmar eliminación.
- Consideraciones móviles: rejilla de 2 o 3 columnas con miniaturas. El detalle se abre como hoja a pantalla completa. Subida desde cámara o galería.

### P-09 · Redes sociales

- Ruta: `/admin/redes`
- Rol mínimo: **admin** (todas las rutas tienen `requireRole('admin')`). El editor no debe ver la entrada en el menú.
- Objetivo del usuario: mantener la lista de redes que aparece en el sitio, con su orden y visibilidad.
- Endpoints (`packages/server/src/modules/social/routes.ts`):
  - `GET /api/admin/social-links` → listado paginado (`SocialLinkItem`), ordenado por `sortOrder` y `id`.
  - `POST /api/admin/social-links` → crear (201). Se agrega al final.
  - `PATCH /api/admin/social-links/:id` → editar, ocultar o mostrar.
  - `DELETE /api/admin/social-links/:id` → 204.
  - `PUT /api/admin/social-links/order` → `{ ids }` con **todas** las redes. Responde `{ ids }`.
- Datos que se muestran (de `SocialLinkItem`, `packages/shared/src/schemas/social.ts`): `id`, `platform`, `label`, `handle`, `url`, `visible`, `sortOrder`, `createdAt`, `updatedAt`.
- Formulario (`createSocialLinkSchema` / `updateSocialLinkSchema`):
  - `platform` → `select` con icono → `'facebook' | 'instagram' | 'x' | 'tiktok' | 'youtube' | 'threads' | 'whatsapp' | 'telegram' | 'linkedin' | 'website'` ("Elige una plataforma permitida."). Se puede repetir plataforma.
  - `url` → `input type="url"` → debe empezar por `https://`, sin espacios, caracteres de control ni credenciales ("Escribe una URL válida con https://, sin espacios, caracteres de control ni credenciales.").
  - `label` → input → `trim().max(200).nullable()`, opcional → ayuda: "Texto que verá el público. Si lo dejas vacío se usa el nombre de la red."
  - `handle` → input → `trim().max(200).nullable()`, opcional → ayuda: "Por ejemplo, @fuerzaobradorista."
  - `visible` → interruptor → `z.boolean()` (al crear, por defecto `true`).
  - Al editar debe haber al menos un cambio: "Indica al menos un cambio."
- Filtros, búsqueda y paginación (`socialQuerySchema`): `page`, `pageSize` (1–50). Sin búsqueda. Para reordenar se recomienda cargar con `pageSize=50` (ver §5).
- Acciones:
  - "Agregar red" → diálogo → `POST` → toast "Red agregada."
  - "Editar" → diálogo → `PATCH` → toast "Red actualizada."
  - Interruptor "Visible" en la fila → `PATCH { visible }` → toast "Red oculta." / "Red visible."
  - Arrastrar o "Mover antes" / "Mover después" → `PUT /order` con todos los `ids` → toast "Orden guardado."
  - "Eliminar" → diálogo destructivo con `label` o plataforma → `DELETE` → toast "Red eliminada."
- Transiciones de estado: `visible` true ↔ false.
- Errores:
  - 400 `VALIDATION_ERROR`: campos, o "Incluye todas las redes sociales una sola vez para reordenarlas." → recargar la lista.
  - 404 `NOT_FOUND` → "No encontramos esta red social."
  - 403 `FORBIDDEN` → pantalla "sin permiso".
  - 401 / 403 de gates → §3.
- Estados: carga · vacío: "Aún no hay redes. Agrega la primera." · error · sin permiso: "Solo un administrador puede gestionar las redes sociales."
- Diálogos o subpantallas: crear o editar red, confirmar eliminación.
- Consideraciones móviles: lista vertical con asa de arrastre y menú "⋯". El diálogo se abre como hoja a pantalla completa.

### P-10 · Datos del sitio

- Ruta: `/admin/sitio`
- Rol mínimo: **admin**.
- Objetivo del usuario: editar portada, quiénes somos, contacto, aviso de privacidad y SEO por defecto.
- Endpoints (`packages/server/src/modules/settings/routes.ts`):
  - `GET /api/admin/settings` → `SiteSettingsDetail`.
  - `PUT /api/admin/settings` → **reemplaza todo**. Se envía el objeto completo con `updatedAt`.
  - `POST /api/admin/settings/rerender` → `{}` → regenera el HTML de "Quiénes somos" y del aviso de privacidad con el alt vigente de sus imágenes. Devuelve `SiteSettingsDetail` con un `updatedAt` nuevo. Se ofrece desde el aviso de contenido por actualizar (§2, P-08). Guardar con `PUT` también regenera ambos HTML.
  - `GET` · `POST` · `PATCH /api/admin/media` → selectores de imagen e imágenes dentro del texto.
- Datos que se muestran (de `SiteSettingsDetail`, `packages/shared/src/schemas/settings.ts`):
  - `id` (= 1), `siteName`, `tagline`.
  - `hero`: `title`, `subtitle`, `mediaId`, `media` (`MediaItem | null`), `ctaLabel`, `ctaUrl`.
  - `about`: `title`, `contentJson`, `contentHtml`, `mediaId`, `media`.
  - `contact`: `email`, `phone`, `address`, `mapUrl`.
  - `privacy`: `contentJson`, `contentHtml`.
  - `seo`: `title`, `description`, `ogMediaId`, `ogMedia`.
  - `updatedBy` (**solo ID**), `updatedAt`.
- Formulario (`updateSettingsSchema`, `.strict()` en todos los niveles):
  - `siteName` → input → `trim().max(300).min(1)`.
  - `tagline` → input → `trim().max(2000)`.
  - `hero.title` → input → `trim().max(300)`.
  - `hero.subtitle` → textarea → `trim().max(2000)`.
  - `hero.mediaId` → selector de imagen → UUID o `null`.
  - `hero.ctaLabel` → input → `trim().max(300).nullable()`.
  - `hero.ctaUrl` → input → `max(2048).nullable()`, URL `https://` o ruta que empiece por `/` sin `//` ("Usa una URL https:// o una ruta que empiece por /, sin //.").
  - `about.title` → input → `trim().max(300)`.
  - `about.contentJson` → editor Tiptap (misma lista cerrada que P-04) → `contentDocumentSchema`.
  - `about.mediaId` → selector de imagen → UUID o `null`.
  - `contact.email` → `input type="email"` → `z.email().max(254).nullable()`.
  - `contact.phone` → `input type="tel"` → `trim().max(100).nullable()`.
  - `contact.address` → textarea → `trim().max(2000).nullable()`.
  - `contact.mapUrl` → `input type="url"` → `max(2048).nullable()`, `https://` válida ("Usa una URL https:// válida.").
  - `privacy.contentJson` → editor Tiptap → `contentDocumentSchema` → ayuda: "El texto lo proporciona el área jurídica."
  - `seo.title` → input → `trim().max(300)`.
  - `seo.description` → textarea → `trim().max(2000)`.
  - `seo.ogMediaId` → selector de imagen → UUID o `null` → ayuda: "Imagen por defecto al compartir en redes (1200×630 recomendado)."
  - `updatedAt` → oculto, **requerido** (`isoDateSchema` sin `.optional()`).
  - Los campos de texto que se dejan vacíos deben enviarse como `null` en los campos nullable (no `""`), porque `""` es una URL o un correo inválido.
- Filtros, búsqueda y paginación: no aplica.
- Acciones: "Guardar cambios" (un solo botón para toda la página, o uno por sección que envíe el objeto completo) → `PUT` → toast "Datos del sitio actualizados." La página se organiza en pestañas o secciones: Portada · Quiénes somos · Contacto · Aviso de privacidad · SEO.
- Transiciones de estado: no aplica.
- Errores:
  - 400 `VALIDATION_ERROR`: errores de campo (el `path` llega anidado, p. ej. `['hero','ctaUrl']`; ir a la pestaña correspondiente), o "Algunas imágenes ya no están disponibles. Selecciónalas de nuevo." con `details.mediaIds`.
  - 404 `NOT_FOUND` → "No encontramos los datos del sitio." (falta la fila única; error operativo).
  - 409 `EDIT_CONFLICT` → mensaje del servidor ("Este contenido cambió por otra persona o por una actualización automática. Recarga antes de guardar."). Un `settings/rerender` hecho desde otra pestaña o por otro admin también avanza `updatedAt`.
  - 403 `FORBIDDEN` → sin permiso.
- Estados: carga · vacío (no aplica; la fila existe por migración) · error · sin permiso: "Solo un administrador puede editar los datos del sitio." · cambios sin guardar por pestaña.
- Diálogos o subpantallas: selector de imagen (×3 más las imágenes en el texto), insertar enlace, insertar embed (el esquema lo permite también aquí), aviso de cambios sin guardar, conflicto de edición.
- Consideraciones móviles: las pestañas pasan a acordeón o a un `select`. "Guardar" fijo abajo. Los editores Tiptap usan la misma barra fija sobre el teclado.

### P-11 · Usuarios

- Ruta: `/admin/usuarios`
- Rol mínimo: **admin**.
- Objetivo del usuario: crear cuentas con contraseña temporal, cambiar roles, bloquear o desbloquear y restablecer contraseñas.
- Endpoints (`packages/server/src/modules/users/routes.ts`):
  - `GET /api/admin/users` → listado paginado de `UserItem`.
  - `POST /api/admin/users` → crear (201). Marca `mustChangePassword: true`.
  - `PUT /api/admin/users/:id/role` → `{ role }`.
  - `POST /api/admin/users/:id/ban` → `{}`. Bloquea y revoca sesiones.
  - `POST /api/admin/users/:id/unban` → `{}`.
  - `POST /api/admin/users/:id/password` → `{ password }`. Marca `mustChangePassword` y revoca sesiones.
- Datos que se muestran (de `UserItem`, `packages/shared/src/schemas/users.ts`): `id`, `name`, `email`, `role`, `banned`, `twoFactorEnabled`, `mustChangePassword`, `createdAt`, `updatedAt`. Insignias: "Bloqueada", "2FA activo" / "Sin 2FA" (en un admin sin 2FA: "Debe activar 2FA"), "Contraseña temporal".
- Formulario:
  - Crear (`createUserSchema`, `.strict()`):
    - `name` → input → `trim().min(1).max(200)`.
    - `email` → `input type="email"` → `z.email().max(254)`, se guarda en minúsculas.
    - `role` → `select` o radio → `'admin' | 'editor'` → ayuda: "Un administrador deberá activar la verificación en dos pasos antes de usar el panel."
    - `password` → input con "Generar" y "Copiar" → `min(12)` "La contraseña temporal debe tener al menos 12 caracteres." · `max(128)` "La contraseña temporal debe tener como máximo 128 caracteres." → ayuda: "Compártela por un canal seguro. Se pedirá cambiarla en el primer inicio de sesión."
  - Cambiar rol (`changeUserRoleSchema`): `role` → `'admin' | 'editor'`.
  - Restablecer contraseña (`resetUserPasswordSchema`): `password` → mismas reglas que al crear.
- Filtros, búsqueda y paginación (`usersQuerySchema`, `.strict()`): `q` (`trim().max(200)`; busca en `name` y `email`) · `role` (`'admin' | 'editor'`) · `banned` (`'true' | 'false'`) · `page`, `pageSize`. Orden fijo: `createdAt` desc.
- Acciones:
  - "Nueva cuenta" → diálogo → `POST` → toast "Cuenta creada." Dejar visible la contraseña temporal con "Copiar" hasta cerrar el diálogo.
  - "Cambiar rol" → `PUT …/role` → confirmación ("¿Cambiar a {nombre} a {rol}?") → toast "Rol actualizado." **Oculto en la fila propia.**
  - "Bloquear" → `POST …/ban` → diálogo destructivo con el nombre: "Se cerrarán todas sus sesiones." → toast "Cuenta bloqueada." **Oculto en la fila propia.**
  - "Desbloquear" → `POST …/unban` → confirmación simple → toast "Cuenta desbloqueada."
  - "Restablecer contraseña" → diálogo con la nueva temporal → `POST …/password` → toast "Contraseña restablecida. Se cerraron sus sesiones."
- Transiciones de estado:
  - `banned`: false → true (`ban`), true → false (`unban`).
  - `role`: admin ↔ editor.
  - `mustChangePassword` → true (`password`). Se limpia cuando el usuario cambia su contraseña.
  - Reglas: no sobre uno mismo (`SELF_ACTION_FORBIDDEN` en rol y bloqueo) y no dejar cero admins activos (`LAST_ADMIN` al degradar o bloquear).
- Errores:
  - 400 `VALIDATION_ERROR` → campos, o "No se pudo actualizar la cuenta con estos datos."
  - 403 `SELF_ACTION_FORBIDDEN` → "No puedes realizar esta acción sobre tu propia cuenta."
  - 404 `NOT_FOUND` → "No encontramos esta cuenta."
  - 409 `CONFLICT` → "Ya existe una cuenta con este correo." (en el campo `email`).
  - 409 `LAST_ADMIN` → "Debe quedar al menos una cuenta administradora activa."
  - 403 `FORBIDDEN` → sin permiso.
- Estados: carga · vacío con filtros: "No hay cuentas que coincidan." (sin filtros nunca está vacío: existe al menos el admin actual) · error · sin permiso: "Solo un administrador puede gestionar cuentas."
- Diálogos o subpantallas: crear cuenta, cambiar rol, confirmar bloqueo (con nombre), restablecer contraseña.
- Consideraciones móviles: tarjetas con nombre, correo, insignias y menú "⋯". Los diálogos se abren a pantalla completa. La contraseña generada se muestra en un bloque monoespaciado con "Copiar".

### P-12 · Categorías

- Ruta: **no existe en PROYECTO.md §5.1**. Se propone `/admin/categorias`, o una sección "Categorías" dentro de `/admin/sitio` (ver §5).
- Rol mínimo: **admin** para renombrar (`PATCH`). `GET` es editor, pero solo se usa en los selectores de P-03 y P-04.
- Objetivo del usuario: renombrar las tres categorías fijas (D-A9).
- Endpoints (`packages/server/src/modules/posts/routes.ts:144`):
  - `GET /api/admin/categories` → `CategoryItem[]` (sin paginar).
  - `PATCH /api/admin/categories/:id` → `{ name, updatedAt }`.
- Datos que se muestran (de `CategoryItem`): `id`, `slug` (solo lectura; aparece en la URL pública `?categoria=`), `name`, `sortOrder`, `createdAt`, `updatedAt`. Valores iniciales (`packages/db/migrations/0001_datos_base.sql`): `cat_noticia` / `noticias` / "Noticia", `cat_comunicado` / `comunicados` / "Comunicado", `cat_actualizacion` / `actualizaciones` / "Actualización".
- Formulario (`renameCategorySchema`): `name` → input en línea → `trim().min(1).max(100)` · `updatedAt` → oculto (sin él → `EDIT_CONFLICT`) → ayuda: "Cambiar el nombre no cambia la dirección pública de la categoría."
- Filtros, búsqueda y paginación: no aplica.
- Acciones: "Renombrar" → `PATCH` → toast "Categoría renombrada."
- Transiciones de estado: no aplica.
- Errores: 400 `VALIDATION_ERROR` · 404 `NOT_FOUND` "No encontramos esta categoría." · 409 `EDIT_CONFLICT` · 403 `FORBIDDEN`.
- Estados: carga · vacío (no aplica) · error · sin permiso.
- Diálogos o subpantallas: ninguno (edición en línea).
- Consideraciones móviles: lista de 3 filas con un botón "Editar" que convierte la fila en input.

### P-13 · Bitácora de auditoría

- Ruta: `/admin/bitacora`
- Rol mínimo: **admin**.
- Objetivo del usuario: saber quién hizo qué, cuándo y desde dónde.
- Endpoints:
  - `GET /api/admin/audit-log` (`packages/server/src/modules/audit/routes.ts`) → página de `AuditLogItem`.
  - `GET /api/admin/users?q=…` → opciones del filtro por usuario.
- Datos que se muestran (de `auditLogItemSchema`, `packages/shared/src/schemas/audit.ts`): `id`, `userId` (string | null), `userEmail` (copia del correo; puede venir sin usuario en `login_failed`), `action`, `entityType`, `entityId`, `summary` (español), `metadata` (objeto JSON o `null`), `ipAddress`, `createdAt`.
- Formulario: no aplica.
- Filtros, búsqueda y paginación (`auditQuerySchema`, `.strict()`):
  - `userId` → `trim().min(1).max(200)`.
  - `action` → `create | update | delete | publish | unpublish | archive | login | login_failed | logout | role_change | ban | unban`.
  - `entityType` → `post | album | album_photo | media | social_link | site_settings | category | user | session`.
  - `entityId` → `trim().min(1).max(200)`.
  - `from` y `to` → ISO 8601 UTC con milisegundos ("Usa una fecha ISO 8601 UTC con milisegundos."), con `from ≤ to` ("La fecha final debe ser igual o posterior a la inicial.", en `path: ['to']`).
  - `page`, `pageSize`.
  - Orden fijo: `createdAt` desc. No hay búsqueda de texto libre.
  - El selector de fechas trabaja en hora de Ciudad de México y convierte a UTC con `.000Z`.
- Acciones:
  - Fila → expandir y mostrar `metadata` formateada (p. ej. `{ from, to }` en `role_change`, `{ fields: [...] }` en `update`, `{ change: '…' }` en cambios de cuenta). Valores de `metadata.change` que conviene traducir: `content_rerendered` (en `update` de `post` y `site_settings`: "Se actualizó el HTML con el texto alternativo vigente de sus imágenes") y `order` (en `update` de `social_link`: "Se reordenaron las redes").
  - Garantía útil para la UI: cada mutación de los servicios (notas, álbumes, medios, redes, ajustes, categorías) y su fila de bitácora se confirman juntas en un `db.batch` (ADR-0024). Si la acción se hizo, su registro existe. La excepción son las acciones internas de Better Auth (login, 2FA, cambio de contraseña y las de Usuarios), que se registran justo después (`docs/api/audit.md`).
  - "Ver elemento" → `/admin/notas/{entityId}` (post), `/admin/galeria/{entityId}` (album), `/admin/medios?…` (media), `/admin/usuarios` (user). Si fue borrado, la pantalla destino mostrará 404.
  - "Filtrar por este usuario" → `userId`.
  - "Filtrar por este elemento" → `entityType` + `entityId`.
- Transiciones de estado: no aplica (solo se agregan filas).
- Errores: 400 `VALIDATION_ERROR` (fecha mal formada o rango invertido; marcar el campo `to`) · 403 `FORBIDDEN`.
- Estados: carga · vacío: "No hay registros con estos filtros." · error · sin permiso: "Solo un administrador puede ver la bitácora."
- Diálogos o subpantallas: detalle de registro (metadatos).
- Consideraciones móviles: lista cronológica (fecha, acción con icono, actor, resumen). Filtros en hoja inferior. La IP y los metadatos van en el detalle expandido.

### P-14 · Mi cuenta

- Ruta: `/admin/cuenta`
- Rol mínimo: cualquier sesión válida. Es la **única** pantalla del panel accesible con `TWO_FACTOR_REQUIRED` o `PASSWORD_CHANGE_REQUIRED`, porque solo usa `/api/auth/*`, que no pasa por los gates.
- Objetivo del usuario: cambiar su contraseña, activar 2FA, cerrar otras sesiones o salir.
- Endpoints (`packages/server/src/auth/allowed-endpoints.ts`):
  - `GET /api/auth/get-session` → `user.name`, `user.email`, `user.role`, `user.twoFactorEnabled`, `user.mustChangePassword`.
  - `POST /api/auth/change-password` → `{ currentPassword, newPassword, revokeOtherSessions? }` + cabecera `x-captcha-response`.
  - `POST /api/auth/two-factor/enable` → `{ password }` → `{ totpURI, backupCodes }`.
  - `POST /api/auth/two-factor/verify-totp` → `{ code }` para confirmar el alta.
  - `POST /api/auth/two-factor/disable` → `{ password }` (solo editor; el admin recibe 403 `TWO_FACTOR_REQUIRED`).
  - `POST /api/auth/revoke-other-sessions` → `{}`.
  - `POST /api/auth/sign-out`.
- Datos que se muestran: nombre, correo y rol (solo lectura; no hay endpoint para editarlos), estado de 2FA y aviso de contraseña temporal.
- Formulario:
  - Cambio de contraseña:
    - `currentPassword` → password.
    - `newPassword` → password con medidor → mínimo `MIN_PASSWORD_LENGTH = 12` (Better Auth `minPasswordLength`). El máximo es el de Better Auth: 128 según `docs/api/auth.md`.
    - Confirmación → solo cliente.
    - `revokeOtherSessions` → casilla, marcada por defecto.
    - Turnstile → token nuevo por operación.
    - Ayuda: "Usa una frase de al menos 12 caracteres."
  - Activación de 2FA: `password` → password; después `code` → 6 dígitos (`inputmode="numeric"`, `autocomplete="one-time-code"`).
  - Desactivación de 2FA (editor): `password`.
- Filtros, búsqueda y paginación: no aplica.
- Acciones:
  - "Cambiar contraseña" → `POST /change-password` → toast "Contraseña actualizada." Si había `mustChangePassword`, `get-session` lo devuelve en `false` y se libera el panel.
  - "Activar verificación en dos pasos" → flujo A-04.
  - "Desactivar" (editor) → confirmación con contraseña → `POST /two-factor/disable` → toast "Verificación en dos pasos desactivada."
  - "Cerrar las demás sesiones" → confirmación simple → `POST /revoke-other-sessions` → toast "Cerramos tus otras sesiones." (A-09).
  - "Cerrar sesión" → `POST /sign-out` → `/admin/login`.
- Transiciones de estado: `twoFactorEnabled` false → true (enable + verify-totp) y true → false (disable, solo editor). `mustChangePassword` true → false (change-password con éxito).
- Errores (Better Auth):
  - `INVALID_PASSWORD` → "La contraseña actual no es correcta."
  - `PASSWORD_TOO_SHORT` → "La nueva contraseña debe tener al menos 12 caracteres."
  - `PASSWORD_TOO_LONG` → "La nueva contraseña es demasiado larga."
  - 400 `MISSING_RESPONSE` / 403 `VERIFICATION_FAILED` → reiniciar Turnstile.
  - `INVALID_CODE` → "El código no es correcto. Revisa la hora de tu teléfono."
  - `TOTP_ALREADY_ENABLED` → recargar la sesión.
  - 403 `TWO_FACTOR_REQUIRED` en `disable` (admin) → "Los administradores deben mantener la verificación en dos pasos." El botón debe estar oculto para el admin.
  - 401 → sesión expirada (A-07).
  - 429 (en `two-factor/*`) → esperar `X-Retry-After`.
- Estados: carga · vacío (no aplica) · error · sin permiso (no aplica) · aviso fijo si aplica un gate: "Activa la verificación en dos pasos para continuar." / "Cambia tu contraseña para continuar.", con el resto de la navegación del panel deshabilitada.
- Diálogos o subpantallas: activar 2FA (QR, verificación y códigos de respaldo; A-04), desactivar 2FA, confirmar cierre de otras sesiones.
- Consideraciones móviles: secciones apiladas. En el teléfono, el QR no se puede escanear con el mismo dispositivo: mostrar el botón "Abrir en la app autenticadora" (enlace `otpauth://` = `totpURI`) y la clave secreta en texto para copiarla.

### P-15 · Cambio obligatorio de contraseña

- Ruta: `/admin/cuenta` en modo forzado (o subruta propuesta `/admin/cuenta/contrasena`; ver §5).
- Rol mínimo: cualquier sesión con `user.mustChangePassword = true`.
- Objetivo del usuario: sustituir la contraseña temporal para poder usar el panel.
- Endpoints: `POST /api/auth/change-password` (con Turnstile) y `GET /api/auth/get-session`.
- Datos que se muestran: nombre y correo de la sesión.
- Formulario: el de cambio de contraseña de P-14, con `revokeOtherSessions: true` fijo. Ayuda: "Tu contraseña es temporal. Crea una nueva para continuar."
- Filtros, búsqueda y paginación: no aplica.
- Acciones: "Guardar contraseña" → `POST /change-password` → `get-session`:
  - Si `role === 'admin'` y `twoFactorEnabled === false` → seguir con A-04.
  - Si no → `/admin`.
- Transiciones de estado: `mustChangePassword` true → false. Solo se limpia si la respuesta tiene éxito (`better-auth.ts:149`).
- Errores: los de cambio de contraseña en P-14. Cualquier `/api/admin/*` llamado antes responde 403 `PASSWORD_CHANGE_REQUIRED`.
- Estados: carga · error · bloqueo de navegación: solo se permite "Cerrar sesión".
- Diálogos o subpantallas: ninguno.
- Consideraciones móviles: pantalla mínima de una columna, como el login.

### Sitio público

Todas las pantallas públicas usan `createPublicReader(deps)` en los `load` de SvelteKit en el servidor. No hacen peticiones HTTP a `/api/*`. Los tipos son las allowlists de `packages/shared/src/schemas/public.ts` (`PublicMedia`: `id`, `url`, `thumbUrl`, `width`, `height`, `altText`, `credit`).

### S-01 · Landing

- Ruta: `/`
- Rol mínimo: público.
- Objetivo del usuario: entender qué es Fuerza Obradorista y ver lo más reciente.
- Servicios: `getHome()` → `{ settings, featuredPost, recentPosts, latestAlbums, socialLinks }` (`packages/server/src/public/index.ts:49`).
- Datos que se muestran:
  - Hero: `settings.heroTitle`, `heroSubtitle`, `heroMedia` (`PublicMedia | null`), `heroCtaLabel`, `heroCtaUrl`.
  - Destacada: `featuredPost` (`PublicPostSummary | null`, la `isFeatured` publicada más reciente).
  - Recientes: `recentPosts` (≤ 6, por `publishedAt` desc; **puede incluir la destacada**, ver §4).
  - Quiénes somos: `settings.aboutTitle`, `aboutContentHtml`, `aboutMedia`.
  - Galería: `latestAlbums` (≤ 6, `PublicAlbumSummary`).
  - Redes: `socialLinks` (`id`, `platform`, `label`, `handle`, `url`, `sortOrder`).
  - Contacto: `settings.contactEmail`, `contactPhone`, `contactAddress`, `contactMapUrl`.
  - SEO: `settings.siteName`, `tagline`, `defaultSeoTitle`, `defaultSeoDescription`, `defaultOgMedia`.
- Formulario: no hay formularios públicos en el MVP.
- Filtros, búsqueda y paginación: no aplica.
- Acciones: CTA del hero (`heroCtaUrl`, interna si empieza por `/`), "Ver todas las notas" → `/notas`, "Ver galería" → `/galeria`, enlaces a redes (`rel="noopener"`), `mailto:` / `tel:` / mapa.
- Transiciones de estado: no aplica.
- Errores: si falta la fila `site_settings`, el servicio lanza `Error('Missing site_settings singleton')` → S-08 (error genérico).
- Estados: vacío por sección (se oculta la sección: sin destacada, sin notas, sin álbumes, sin redes o sin contacto) · error → S-08.
- Diálogos o subpantallas: ninguno.
- Consideraciones móviles: hero con imagen recortada (`srcset` con `thumbUrl` 400w y `url` 1920w, con `width`/`height`). Tarjetas a una columna. Contacto con botones táctiles grandes.

### S-02 · Listado de notas

- Ruta: `/notas?pagina=N&categoria=slug`
- Rol mínimo: público.
- Objetivo del usuario: explorar notas por fecha o categoría.
- Servicios: `listPublishedPosts({ page, categorySlug })` → `{ items: PublicPostSummary[], page, pageSize: 12, total }`.
- Datos que se muestran: `slug`, `title`, `excerpt`, `cover`, `category.slug`, `category.name`, `isFeatured`, `publishedAt`, `updatedAt`.
- Formulario: no aplica.
- Filtros, búsqueda y paginación:
  - `pagina` (PROYECTO) → `page` del servicio (`publicPageQuerySchema`: entero ≥ 1).
  - `categoria` → `categorySlug` (`publicSlugSchema`: regex `^[a-z0-9]+(?:-[a-z0-9]+)*$`, 1–200).
  - 12 por página (fijo en el servicio). Orden: `publishedAt` desc.
  - No hay servicio público que liste las categorías para los chips (ver §4).
- Acciones: chip de categoría → `?categoria=`, paginación anterior/siguiente, tarjeta → `/notas/{slug}`.
- Transiciones de estado: no aplica.
- Errores: `page` o `categorySlug` inválidos hacen que `.parse()` lance `ZodError`. El `load` debe convertirlo en 404, o redirigir a `/notas` (ver §5).
- Estados: vacío: "Aún no hay notas publicadas." / "No hay notas en esta categoría." · página fuera de rango (`items: []`) → 404 o volver a la última página · error → S-08.
- Diálogos o subpantallas: ninguno.
- Consideraciones móviles: chips de categoría con desplazamiento horizontal y tarjetas a una columna.

### S-03 · Detalle de nota

- Ruta: `/notas/[slug]`
- Rol mínimo: público.
- Objetivo del usuario: leer y compartir una nota.
- Servicios: `getPostBySlug(slug)` → `PublicPostResult`:
  - `{ kind: 'post', post, related }` → mostrar.
  - `{ kind: 'redirect', slug }` → **301** a `/notas/{slug}`.
  - `null` → 404 (no existe, es borrador o está archivada).
  - Además, `getSiteSettings()` para el SEO por defecto y `siteName`.
- Datos que se muestran: `post.title`, `excerpt`, `cover`, `category.name` / `category.slug`, `publishedAt`, `updatedAt`, `contentHtml` (HTML saneado del servidor: se inserta tal cual), `seoTitle`, `seoDescription`, `related` (≤ 3, misma categoría). No incluye autor (ver §5).
- Formulario: no aplica.
- Filtros, búsqueda y paginación: no aplica.
- Acciones:
  - Compartir: WhatsApp, Facebook y X (enlaces con la URL canónica) y "Copiar enlace" (portapapeles, toast "Enlace copiado.").
  - Categoría → `/notas?categoria={category.slug}`.
  - Embeds con fachada "clic para cargar" (el HTML lo genera `packages/server/src/content/render.ts`; la interacción es del cliente).
- Transiciones de estado: no aplica.
- Errores: `publicSlugSchema.parse` lanza `ZodError` con slugs mal formados → convertir en 404.
- Estados: 404 → S-07 · error → S-08. Sin relacionadas → ocultar la sección.
- Diálogos o subpantallas: ninguno.
- Consideraciones móviles: el ancho de lectura ocupa todo el viewport con márgenes. Los botones de compartir van en una barra inferior o al final (en el móvil, usar `navigator.share` si existe). Los embeds a 100 % de ancho.

### S-04 · Listado de álbumes

- Ruta: `/galeria?pagina=N`
- Rol mínimo: público.
- Objetivo del usuario: ver los álbumes publicados.
- Servicios: `listPublishedAlbums({ page })` → `{ items: PublicAlbumSummary[], page, pageSize: 12, total }`.
- Datos que se muestran: `slug`, `title`, `description`, `cover`, `eventDate`, `location`, `publishedAt`, `updatedAt`.
- Formulario: no aplica.
- Filtros, búsqueda y paginación: `page` (12 por página; PROYECTO no dice cuántos). Orden: `publishedAt` desc.
- Acciones: tarjeta → `/galeria/{slug}`.
- Transiciones de estado: no aplica.
- Errores: `page` inválido → `ZodError` → 404.
- Estados: vacío: "Aún no hay álbumes publicados." · error → S-08.
- Diálogos o subpantallas: ninguno.
- Consideraciones móviles: rejilla de 1 columna (o 2 compactas).

### S-05 · Álbum con visor

- Ruta: `/galeria/[slug]`
- Rol mínimo: público.
- Objetivo del usuario: ver las fotos de un evento.
- Servicios: `getAlbumBySlug(slug)` → `PublicAlbum | null`.
- Datos que se muestran: `title`, `description`, `cover`, `eventDate`, `location`, `publishedAt`, `photos[]` (`{ media: PublicMedia, caption, sortOrder }`).
- Formulario: no aplica.
- Filtros, búsqueda y paginación: no aplica (todas las fotos en una respuesta).
- Acciones: abrir el visor a pantalla completa, anterior y siguiente (teclado ← →, Esc), gestos de deslizar, mostrar `caption` y `credit`.
- Transiciones de estado: no aplica.
- Errores: `null` → 404 (no publicado, archivado o inexistente). Slug mal formado → `ZodError` → 404.
- Estados: 404 → S-07 · error → S-08. Un álbum publicado siempre tiene ≥ 1 foto, salvo que se quiten después de publicarlo (ver §5).
- Diálogos o subpantallas: visor (lightbox) con foco atrapado y `aria-modal`.
- Consideraciones móviles: rejilla de 2 columnas. En el visor: deslizar a los lados para navegar y hacia abajo para cerrar. Respetar `prefers-reduced-motion`.

### S-06 · Aviso de privacidad

- Ruta: `/aviso-de-privacidad`
- Rol mínimo: público.
- Objetivo del usuario: leer el aviso legal.
- Servicios: `getPrivacyNotice()` → `{ contentHtml, updatedAt }`.
- Datos que se muestran: `contentHtml` y "Última actualización: {updatedAt}". Ojo: `updatedAt` es el de **toda** la fila `site_settings`, no solo del aviso (ver §4).
- Formulario: no aplica.
- Filtros, búsqueda y paginación: no aplica.
- Acciones: ninguna.
- Transiciones de estado: no aplica.
- Errores: → S-08.
- Estados: vacío: "El aviso de privacidad se publicará pronto." si `contentHtml === ''`.
- Diálogos o subpantallas: ninguno.
- Consideraciones móviles: solo texto, con un ancho de lectura cómodo.

### S-07 · Página 404

- Ruta: cualquier ruta inexistente, y los `null` de S-03 y S-05.
- Rol mínimo: público.
- Objetivo del usuario: volver a un lugar útil.
- Servicios: `getSiteSettings()` y `listVisibleSocialLinks()` (encabezado y pie).
- Datos que se muestran: `siteName` y navegación.
- Formulario: no aplica.
- Filtros, búsqueda y paginación: no aplica.
- Acciones: "Ir al inicio", "Ver notas".
- Transiciones de estado: no aplica.
- Errores: si fallan los servicios, mostrar la versión mínima sin datos.
- Estados: único estado.
- Diálogos o subpantallas: ninguno.
- Consideraciones móviles: texto centrado y botones a todo lo ancho.

### S-08 · Error genérico

- Ruta: `+error.svelte` para errores 5xx.
- Rol mínimo: público.
- Objetivo del usuario: saber que algo falló, sin detalles técnicos.
- Servicios: ninguno (la BD puede ser la causa).
- Datos que se muestran: mensaje fijo ("Ocurrió un error. Inténtalo de nuevo más tarde."), opcionalmente el `x-request-id` para soporte.
- Formulario: no aplica.
- Filtros, búsqueda y paginación: no aplica.
- Acciones: "Reintentar" (recargar), "Ir al inicio".
- Transiciones de estado: no aplica.
- Errores: no aplica.
- Estados: único estado.
- Diálogos o subpantallas: ninguno.
- Consideraciones móviles: igual que S-07.

### S-09 · Sitemap

- Ruta: `/sitemap.xml`
- Servicio: `listSitemapEntries()` → `SitemapEntry[]` (`{ url, lastmod }`). Incluye `/`, `/notas`, `/galeria`, `/aviso-de-privacidad`, cada `/notas/{slug}` y cada `/galeria/{slug}` publicado. Las URLs se construyen con `PUBLIC_SITE_URL`.
- Estados: XML siempre válido, aunque no haya notas.

### S-10 · Robots

- Ruta: `/robots.txt`
- Servicio: ninguno. **Ya existe** como archivo estático `apps/web/static/robots.txt` (`User-agent: *` / `Disallow: /`), con `X-Robots-Tag: noindex` en la respuesta, en `vite dev` y en Cloudflare. Mientras se use `workers.dev` bloquea todo. Con dominio propio, se cambia a bloquear solo `/admin` y `/api` y se quita el `noindex` (checklist de PROYECTO §18.3, `docs/operacion/README.md`).
- No crear una ruta de SvelteKit `/robots.txt`: chocaría con el archivo estático.

### S-11 · Feed RSS

- Ruta: `/notas/rss.xml`
- Servicios: `listRssItems()` → `RssItem[]` (`url`, `title`, `description` = `excerpt`, `publishedAt`, `updatedAt`) y `getSiteSettings()` para el título y la descripción del canal.

---

## 2. Componentes compartidos

| Componente                                           | Pantallas                                                                                                                            | Notas del contrato                                                                                                                                                                                                                                                                                                                             |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Selector de imagen (una)                             | P-04 (portada, imagen del cuerpo), P-10 (hero, about, OG, imágenes del texto)                                                        | `GET /api/admin/media?q&page&pageSize`. Pestaña "Subir" con el uploader. Edición rápida de `altText` y `credit` (`PATCH /api/admin/media/:id`). Devuelve `id` (UUID v7).                                                                                                                                                                       |
| Selector de imagen múltiple                          | P-07 ("Agregar desde la biblioteca")                                                                                                 | Igual que el anterior, con selección múltiple. Excluir o marcar las que ya están en el álbum.                                                                                                                                                                                                                                                  |
| Uploader (una y múltiple)                            | P-04, P-07, P-08, P-10                                                                                                               | Compresión en el navegador (WebP o JPEG ≤ 1920 px y miniatura ~400 px). `POST /api/admin/media` multipart (`image`, `thumbnail`, `width?`, `height?`, `altText?`, `credit?`). 3 en paralelo, progreso y reintento por archivo. Errores 413 / 415 / 400.                                                                                        |
| Edición de texto alternativo y crédito               | P-04, P-07, P-08, P-10                                                                                                               | `PATCH /api/admin/media/:id`. `altText` ≤ 1000, `credit` ≤ 500 o `null`. Al menos un campo. Responde `MediaPatchResult` (`MediaItem` + `staleContent`).                                                                                                                                                                                        |
| Aviso de contenido por actualizar                    | P-04, P-07, P-08, P-10 (donde se edite un alt)                                                                                       | Se muestra si `staleContent` no está vacío. Lista las notas publicadas y los textos del sitio con su enlace. Botones "Actualizar notas" (`POST /api/admin/posts/rerender` `{ ids }`, editor) y "Actualizar textos del sitio" (`POST /api/admin/settings/rerender` `{}`, solo admin; el editor solo ve el aviso). Informativo: se puede cerrar. |
| Editor de contenido (Tiptap con lista cerrada)       | P-04 (cuerpo), P-10 (`about.contentJson`, `privacy.contentJson`)                                                                     | `contentDocumentSchema`. Al pegar se limpia el formato. Mismos nodos, marcas y límites en los tres casos.                                                                                                                                                                                                                                      |
| Diálogo de insertar publicación (embed)              | P-04, P-10                                                                                                                           | Valida con `embedUrlSchema` en el navegador. Botón "Probar". Mensaje "Esta URL no es de una plataforma permitida".                                                                                                                                                                                                                             |
| Diálogo de enlace                                    | P-04, P-10                                                                                                                           | `linkHrefSchema`: `https:`, `http:` o `mailto:`, ≤ 2048.                                                                                                                                                                                                                                                                                       |
| Diálogo destructivo con nombre                       | P-03, P-04 (archivar, eliminar), P-06, P-07 (archivar, eliminar álbum), P-08 (eliminar imagen), P-09 (eliminar red), P-11 (bloquear) | Pide escribir el nombre o título exacto (PROYECTO §5.5).                                                                                                                                                                                                                                                                                       |
| Diálogo de confirmación simple                       | P-03 (despublicar), P-07 (quitar foto), P-11 (rol, desbloquear), P-14 (cerrar otras sesiones)                                        | —                                                                                                                                                                                                                                                                                                                                              |
| Tabla con filtros y paginación                       | P-03, P-06, P-08, P-11, P-13                                                                                                         | Filtros en la URL; `page` y `pageSize` ≤ 50; vacío con y sin filtros. En móvil pasa a tarjetas.                                                                                                                                                                                                                                                |
| Paginación pública                                   | S-02, S-04                                                                                                                           | 12 por página, parámetro `?pagina=`.                                                                                                                                                                                                                                                                                                           |
| Badge de estado (`draft` / `published` / `archived`) | P-02, P-03, P-04, P-05, P-06, P-07                                                                                                   | Textos: Borrador · Publicada / Publicado · Archivada / Archivado.                                                                                                                                                                                                                                                                              |
| Barra de transiciones de estado                      | P-03, P-04, P-06, P-07                                                                                                               | Muestra solo las transiciones permitidas por estado (§1).                                                                                                                                                                                                                                                                                      |
| Panel "Requisitos para publicar"                     | P-03, P-04, P-06, P-07                                                                                                               | Lee `details.missing[]` de `PUBLISH_REQUIREMENTS`. Cada elemento enlaza al campo o a la imagen.                                                                                                                                                                                                                                                |
| Diálogo de conflicto de edición                      | P-04, P-07, P-08, P-10, P-12                                                                                                         | `EDIT_CONFLICT`: mensaje del servidor ("Este contenido cambió por otra persona o por una actualización automática…"), con "Recargar" o "Copiar mis cambios".                                                                                                                                                                                   |
| Aviso de cambios sin guardar                         | P-04, P-07, P-10                                                                                                                     | `beforeunload` y navegación interna de SvelteKit.                                                                                                                                                                                                                                                                                              |
| Respaldo local (`localStorage`)                      | P-04 (y opcional P-10)                                                                                                               | Solo cliente.                                                                                                                                                                                                                                                                                                                                  |
| Campo slug                                           | P-04, P-07                                                                                                                           | Regex común, `slugify` de `packages/shared/src/slug.ts`, error `SLUG_TAKEN`.                                                                                                                                                                                                                                                                   |
| Lista reordenable accesible                          | P-07 (fotos), P-09 (redes)                                                                                                           | Arrastrar más botones "Mover antes" y "Mover después". Envía la lista **completa** de IDs.                                                                                                                                                                                                                                                     |
| Widget Turnstile                                     | P-01, P-14, P-15                                                                                                                     | Token nuevo por operación en la cabecera `x-captcha-response`. Site key desde la var `TURNSTILE_SITE_KEY` del entorno: de prueba en local y staging, real en producción. La CSP del panel (ADR-0026) debe permitir `https://challenges.cloudflare.com` en `script-src` y `frame-src`.                                                          |
| Mapeador de errores                                  | todas las del panel                                                                                                                  | `{ error: { code, message, details } }` para `/api/admin/*`; `{ code, message }` y 429 sin `code` para `/api/auth/*`. Las dos formas de `details` de `VALIDATION_ERROR`.                                                                                                                                                                       |
| Guardia de sesión y gates                            | todas las del panel                                                                                                                  | `get-session` en `hooks.server.ts` / `+layout.server.ts`. Redirige ante 401, `TWO_FACTOR_REQUIRED` y `PASSWORD_CHANGE_REQUIRED` (§3).                                                                                                                                                                                                          |
| Pantalla "sin permiso"                               | P-09, P-10, P-11, P-12, P-13                                                                                                         | Para un editor que llega por URL directa (`FORBIDDEN`).                                                                                                                                                                                                                                                                                        |
| Toasts                                               | todas las del panel                                                                                                                  | Éxito y error en español.                                                                                                                                                                                                                                                                                                                      |
| Imagen responsiva (`srcset`)                         | S-01…S-05, P-05                                                                                                                      | `thumbUrl` 400w y `url` 1920w, con `width` y `height`.                                                                                                                                                                                                                                                                                         |
| Fachada de embed                                     | S-03, P-04, P-05, P-10                                                                                                               | El HTML lo genera el servidor; el comportamiento de clic es del cliente.                                                                                                                                                                                                                                                                       |
| Encabezado y pie públicos                            | S-01…S-08, P-05                                                                                                                      | `getSiteSettings()` y `listVisibleSocialLinks()`.                                                                                                                                                                                                                                                                                              |

---

## 3. Flujos de autenticación y cuenta

Middleware relevante:

- `sessionMiddleware` (`packages/server/src/auth/session.ts`): resuelve la sesión en D1 (sin caché de cookie) **solo** en `/api/admin/*` y `/api/auth/*` (feature 003, U-4). `/api/health`, `/media/*` y cualquier otra `/api/*` no la resuelven. Si `user.banned`, trata la sesión como nula. Cada petición construye como mucho una instancia de Better Auth.
- `accountGates` (`packages/server/src/auth/gates.ts`): solo en `/api/admin/*`.
- `requireRole` (`packages/server/src/auth/require-role.ts`).

Sesión: 7 días, renovación cada 24 h (`better-auth.ts:94`). La cookie se renueva al usar el panel: en `/api/admin/*` lo hace `sessionMiddleware`, y en `/api/auth/*` el middleware no la renueva (`disableRefresh`) y la gestiona el propio Better Auth en su respuesta. Desde la feature 003, `/api/health`, `/media/*` y las demás `/api/*` **ya no** renuevan la cookie.

### A-01 · Login con Turnstile

1. **Formulario** (P-01). Al pulsar "Entrar" se toma el token del widget.
2. **Petición**: `POST /api/auth/sign-in/email` `{ email, password }` + `x-captcha-response`. El captcha se exige solo en `/sign-in/email` y `/change-password` (`better-auth.ts:132`).
3. **Resultados**:
   - Sesión creada (usuario sin 2FA) → paso 4.
   - `{ twoFactorRedirect: true, twoFactorMethods }` → A-02.
   - Error → ver P-01 (`MISSING_RESPONSE`, `VERIFICATION_FAILED`, `INVALID_EMAIL_OR_PASSWORD`, `BANNED_USER`, 429).
4. **Ruteo después del login** (`GET /api/auth/get-session`), en este orden, igual que los gates:
   1. `role === 'admin' && !twoFactorEnabled` → `/admin/cuenta` con el aviso de 2FA (A-05). Si además `mustChangePassword`, primero P-15 (ver §5).
   2. `mustChangePassword` → P-15.
   3. Si no → el `redirectTo` guardado o `/admin`.

### A-02 · Desafío de 2FA con TOTP

- Estado de P-01 tras `twoFactorRedirect`. Todavía no hay sesión. El desafío vive en una cookie firmada `two_factor`.
- Campo `code` → 6 dígitos (`inputmode="numeric"`, `autocomplete="one-time-code"`), con envío automático al completar.
- `POST /api/auth/two-factor/verify-totp` `{ code }`. Better Auth acepta también `trustDevice?: boolean` (confiar en el dispositivo 30 días); su uso es decisión pendiente (§5).
- Éxito → sesión creada y registro `login` en la bitácora → A-01 paso 4.
- Errores:
  - `INVALID_CODE` → "El código no es correcto."
  - `INVALID_TWO_FACTOR_COOKIE` → "La verificación expiró. Inicia sesión de nuevo." y volver al formulario.
  - `ACCOUNT_TEMPORARILY_LOCKED` / `TOO_MANY_ATTEMPTS*` → "Demasiados intentos. Espera unos minutos."
  - 429 → `X-Retry-After`.
- Enlace "Usar un código de respaldo" → A-03. Enlace "Volver" → formulario de login.

### A-03 · Desafío de 2FA con código de respaldo

- Campo `code` → texto (formato de Better Auth; sin máscara rígida).
- `POST /api/auth/two-factor/verify-backup-code` `{ code }`. También acepta `trustDevice?` y `disableSession?` (no usar este último).
- El código se consume. Al entrar, mostrar un aviso: "Usaste un código de respaldo. Te quedan menos códigos." No hay endpoint para saber cuántos quedan ni para regenerarlos (§4).
- Errores: `INVALID_BACKUP_CODE` → "El código de respaldo no es válido o ya se usó." · `INVALID_TWO_FACTOR_COOKIE` · 429.

### A-04 · Activación de 2FA con QR y códigos de respaldo

Dentro de P-14. Es obligatoria para el admin.

1. **Confirmar contraseña**: `password` → `POST /api/auth/two-factor/enable` `{ password }` → `{ totpURI, backupCodes }`. Errores: `INVALID_PASSWORD`, `TOTP_ALREADY_ENABLED`.
2. **Escanear**: QR generado en el navegador a partir de `totpURI` (no salir a un servicio externo). Mostrar también la clave secreta en texto y el enlace `otpauth://` para el móvil. Emisor: `Fuerza Obradorista`.
3. **Verificar**: `code` de 6 dígitos → `POST /api/auth/two-factor/verify-totp` `{ code }` con sesión. Hasta este paso **2FA no está activo**: `twoFactorEnabled` sigue en `false` y los gates siguen cerrados.
4. **Códigos de respaldo**: mostrar `backupCodes` (recibidos en el paso 1) con "Copiar", "Descargar .txt" e "Imprimir", y la casilla obligatoria "Guardé mis códigos en un lugar seguro" antes de "Terminar".
5. **Fin**: `get-session` → si no hay otros gates, "Continuar al panel" → `/admin`.

Notas:

- Si el usuario abandona en el paso 2 o 3, el siguiente `enable` genera un secreto nuevo.
- Los códigos solo se ven en el paso 4. `generate-backup-codes` y `view-backup-codes` están cerrados por HTTP.

### A-05 · Admin sin 2FA bloqueado fuera de `/admin/cuenta`

- **Detección**: `get-session` (`role === 'admin' && !twoFactorEnabled`), o cualquier `/api/admin/*` → 403 `TWO_FACTOR_REQUIRED` ("Activa la verificación en dos pasos para continuar.").
- **Comportamiento**:
  - `hooks.server.ts` / `+layout.server.ts` redirige toda ruta `/admin/*` distinta de `/admin/cuenta` (y de `/admin/login`) a `/admin/cuenta`.
  - En `/admin/cuenta`, la navegación del panel aparece deshabilitada, con un aviso fijo y el flujo A-04 abierto.
  - El admin **no puede desactivar** 2FA: `POST /api/auth/two-factor/disable` → 403 `TWO_FACTOR_REQUIRED` (`better-auth.ts:138`).
- **Cuándo ocurre**: al primer login del admin sembrado, y cuando un admin asciende a otro usuario sin 2FA (P-11 debe avisarlo).

### A-06 · Cuenta bloqueada

- **Al iniciar sesión**: `POST /sign-in/email` → 403 `BANNED_USER` → estado "Tu cuenta está bloqueada. Comunícate con un administrador." Sin reintento automático. Ocultar el formulario o dejar solo "Volver".
- **Con sesión abierta**: `banUser` revoca las sesiones. Además, `sessionMiddleware` trata a un usuario bloqueado como anónimo, así que la siguiente petición responde 401 `UNAUTHENTICATED`, **no** un código específico. La UI mostrará "sesión expirada" (A-07). Para distinguirlo, ver §5.
- No se exponen `banReason` ni `banExpires` (el bloqueo es indefinido: `banExpires: null`).

### A-07 · Sesión expirada

- **Detección**: cualquier `/api/admin/*` → 401 `UNAUTHENTICATED` ("Inicia sesión para continuar."), o `get-session` devuelve `null`.
- **Comportamiento**:
  - En una carga de página: redirigir a `/admin/login?redirectTo={ruta}`.
  - En una acción con cambios locales (P-04, P-07, P-10): **no** redirigir de golpe. Abrir el diálogo "Tu sesión expiró. Inicia sesión de nuevo para guardar." con login en un diálogo o pestaña nueva, y conservar el borrador local.
- Causas: 7 días sin renovación, `revoke-other-sessions` desde otro dispositivo, restablecimiento de contraseña o bloqueo por un admin, o "cerrar sesión" en otra pestaña.

### A-08 · Cambio obligatorio de la contraseña temporal

- Ver P-15. Se dispara con `mustChangePassword = true`, que se marca al crear la cuenta (`createUser`), al restablecerla (`resetUserPassword`) y en el admin sembrado (`pnpm db:seed-admin`).
- **Detección**: `get-session.user.mustChangePassword`, o cualquier `/api/admin/*` → 403 `PASSWORD_CHANGE_REQUIRED` ("Cambia tu contraseña para continuar.").
- Requiere Turnstile y `currentPassword` (la temporal).
- Al tener éxito, el servidor pone `mustChangePassword = false` (`better-auth.ts:149`). Si falla, el gate se mantiene.

### A-09 · Cerrar otras sesiones

- En P-14: botón "Cerrar las demás sesiones" → confirmación ("Se cerrará tu cuenta en los demás dispositivos y navegadores.") → `POST /api/auth/revoke-other-sessions` → `{ status: true }` → toast "Cerramos tus otras sesiones." Queda registrado en la bitácora (`revoke_other_sessions`).
- También ocurre con `revokeOtherSessions: true` al cambiar la contraseña.
- No se puede mostrar la lista de sesiones activas: `list-sessions` está cerrado (§4).

---

## 4. Discrepancias

### 4.1 Endpoints que ninguna pantalla usa

| Endpoint                                                                            | Origen                                           | Comentario                                                                                                                              |
| ----------------------------------------------------------------------------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/health`                                                                   | `packages/server/src/app.ts`                     | Para monitoreo: lo usan el paso de espera y el smoke de deploy en CI. No es de UI.                                                      |
| `GET /api/admin/media/:id`                                                          | `packages/server/src/modules/media/routes.ts:56` | Opcional: el detalle de P-08 puede salir del listado. Útil para enlaces directos (p. ej. desde la bitácora). No está en PROYECTO §10.1. |
| `POST /api/auth/two-factor/verify-backup-code` con `disableSession` y `trustDevice` | Better Auth                                      | Expuestos por la librería y no previstos en PROYECTO.                                                                                   |

Todos los demás endpoints de `/api/admin/*` y `/api/auth/*` tienen al menos una pantalla (§0).

### 4.2 Pantallas de PROYECTO.md §5.1 sin endpoint que las respalde

| Pantalla / función                                       | Falta en la API                                                                                                                                                                                                                                                                                   |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/admin` "borradores pendientes"                         | No hay endpoint de resumen. Se compone con `GET /api/admin/posts?status=draft` (y `GET /api/admin/albums?status=draft` si se quieren álbumes). Funciona, pero cada listado es una petición aparte y no hay conteos agregados salvo `total`.                                                       |
| `/admin/notas/[id]/vista-previa` "con el diseño público" | Para un editor no hay endpoint admin que dé encabezado y pie (`GET /api/admin/settings` es solo admin). Hay que usar el servicio público en el servidor. No hay "relacionadas" para borradores. La vista previa solo muestra lo **guardado** (`contentHtml` se genera en el servidor al guardar). |
| `/admin/galeria` "subida múltiple"                       | No hay endpoint de subida en lote: es `POST /api/admin/media` por archivo y después `POST /api/admin/albums/:id/photos`.                                                                                                                                                                          |
| `/admin/redes` "ocultar"                                 | Cubierto por `PATCH { visible }`. Sin discrepancia.                                                                                                                                                                                                                                               |
| `/admin/cuenta` "cerrar otras sesiones"                  | Cubierto. Pero **no** se pueden listar sesiones ni cerrar una concreta (`list-sessions`, `revoke-session` y `revoke-sessions` están cerrados).                                                                                                                                                    |
| `/admin/cuenta` (perfil)                                 | No hay forma de cambiar el propio nombre o correo (`update-user` y `change-email` cerrados), ni de que un admin edite el nombre o correo de otra cuenta.                                                                                                                                          |
| `/admin/cuenta` códigos de respaldo                      | No hay forma de regenerarlos ni de ver cuántos quedan (`generate-backup-codes` y `view-backup-codes` cerrados).                                                                                                                                                                                   |
| `/admin/login` "código 2FA si aplica"                    | Cubierto. La recuperación de contraseña no existe (prevista para después del MVP).                                                                                                                                                                                                                |

### 4.3 Campos: BD ↔ API ↔ PROYECTO

**En la BD y no expuestos por la API:**

- `user.emailVerified`, `user.image`, `user.banReason`, `user.banExpires` (`UserItem` es una allowlist).
- `session.*` (`ipAddress`, `userAgent`, `expiresAt`): no se pueden listar sesiones.
- `two_factor.*` (correcto), `account.*`, `verification.*`, `rate_limit.*`.
- `post_slug_redirect.*`: el panel no puede ver ni borrar los slugs antiguos de una nota.
- `album_photo.createdAt`.
- Autores y editores por **ID sin nombre**: `post.updatedBy`, `album.createdBy`, `album.updatedBy`, `media.uploadedBy`, `site_settings.updatedBy`. Solo `post.author` llega como `UserSummary`. Un editor no puede resolver nombres (`GET /api/admin/users` es solo admin).

**Expuestos por la API y no mencionados (o distintos) en PROYECTO:**

- `post.seoTitle` y `post.seoDescription` sí se mencionan ("SEO opcional"), pero PROYECTO no fija qué se usa cuando están vacíos.
- `album.eventDate` y `album.location`: no aparecen en PROYECTO §2.1 / §5.1.
- `social_link.label` y `social_link.handle`: PROYECTO §9.1 solo menciona plataforma, URL, orden y visibilidad.
- `site_settings.siteName`, `tagline`, `hero.ctaLabel` y `hero.ctaUrl`: PROYECTO §5.1 dice "Hero, quiénes somos…" sin detallar el CTA.
- `MediaItem.r2Key` y `thumbR2Key` en las respuestas del panel (no se deben mostrar).
- `UserItem.mustChangePassword` y `twoFactorEnabled` (útiles para las insignias de P-11).
- Plataformas sociales: la API admite `threads`, `whatsapp`, `telegram`, `linkedin` y `website` además de las 5 de embeds. PROYECTO no enumera las de `social_link`.
- Tipos MIME: el servidor acepta `image/avif`. PROYECTO §12.1 habla de JPEG/PNG/WebP/HEIC en el navegador y de WebP/JPEG como salida.

**Reglas de negocio de la API que PROYECTO no menciona:**

- Para publicar una nota se exige también texto alternativo en **las imágenes del cuerpo** (`contentJson.images.altText`), no solo en la portada (PROYECTO §5.2).
- Para publicar un álbum se exige ≥ 1 foto y alt en todas. La portada **no** es obligatoria.
- La portada de un álbum debe ser una de sus fotos, y no se puede fijar al crear el álbum.
- Las transiciones de estado no reciben `updatedAt`: publicar usa lo guardado en la BD, no lo que hay en pantalla.
- Cambiar el slug de un álbum publicado **no** crea redirección (solo las notas tienen `post_slug_redirect`).
- `recentPosts` de la landing no excluye la `featuredPost`, así que la destacada puede salir dos veces. PROYECTO D-A7 dice "la destacada más reciente en grande y debajo las 6 más recientes" (ambiguo).
- PROYECTO §4 habla de "notas destacadas" en plural; la API da **una** (`featuredPost`).
- `/galeria` está paginada a 12 por página; PROYECTO no lo dice.
- `getPrivacyNotice().updatedAt` es la fecha de cualquier cambio en `site_settings`, no solo del aviso.
- `RATE_LIMITED` está en el catálogo de errores, pero ningún endpoint de `/api/admin/*` lo emite. El 429 real solo viene de Better Auth, con otro formato.
- No hay servicio público para listar categorías (los chips de `/notas`).

### 4.4 Permisos: PROYECTO.md §3 / §10.1 frente a `requireRole`

| Regla en PROYECTO                                                    | Código                                                                      | ¿Coincide?                                                                                                 |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Crear y editar notas: admin y editor                                 | `posts` `GET`/`POST`/`PATCH` → `requireRole('editor')`                      | ✅                                                                                                         |
| Publicar, despublicar y archivar notas: admin y editor               | `posts/:id/{publish,unpublish,archive,restore}` → `editor`                  | ✅                                                                                                         |
| Eliminar notas: solo admin                                           | `DELETE /posts/:id` → `admin`                                               | ✅                                                                                                         |
| Crear y editar álbumes y fotos: admin y editor                       | `albums` y `photos` → `editor`                                              | ✅                                                                                                         |
| Eliminar álbumes: solo admin                                         | `DELETE /albums/:id` → `admin`                                              | ✅                                                                                                         |
| Quitar una foto de un álbum (no está en §3)                          | `DELETE /albums/:id/photos/:mediaId` → `editor`                             | ✅ (implícito en "editar fotos")                                                                           |
| Subir imágenes: admin y editor                                       | `POST /media` → `editor`                                                    | ✅                                                                                                         |
| Eliminar imágenes: solo admin                                        | `DELETE /media/:id` → `admin` (más el chequeo en el servicio)               | ✅                                                                                                         |
| Editar alt y crédito (no está en §3)                                 | `PATCH /media/:id` → `editor`                                               | ✅ (lo implica §5.1)                                                                                       |
| Redes sociales: solo admin                                           | todas → `admin`                                                             | ✅                                                                                                         |
| Datos del sitio: solo admin                                          | `settings` → `admin`                                                        | ✅                                                                                                         |
| **Categorías: solo admin**                                           | `GET /categories` → **`editor`**; `PATCH /categories/:id` → `admin`         | ⚠️ Parcial: la lectura está abierta a editores (necesaria para el editor de notas).                        |
| **§10.1: `GET · POST · PATCH · DELETE /api/admin/categories[/:id]`** | Solo existen `GET /` y `PATCH /:id`                                         | ❌ No hay crear ni borrar categorías. Coincide con D-A9 (categorías fijas), pero no con la tabla de §10.1. |
| Usuarios: solo admin                                                 | todas → `admin` (más `requireAdmin` en el servicio)                         | ✅                                                                                                         |
| Bitácora: solo admin                                                 | `GET /audit-log` → `admin` (más el chequeo en el servicio)                  | ✅                                                                                                         |
| Ningún usuario puede cambiar su propio rol                           | `changeUserRole` → `SELF_ACTION_FORBIDDEN`                                  | ✅                                                                                                         |
| (No está en §3) No bloquearse a uno mismo                            | `banUser` → `SELF_ACTION_FORBIDDEN`                                         | ➕ Regla adicional                                                                                         |
| (No está en §3) Restablecer la propia contraseña desde Usuarios      | `resetUserPassword` **no** lo impide                                        | ⚠️ Un admin puede restablecer su propia contraseña y revocar sus propias sesiones (ver §5).                |
| Siempre al menos un admin activo                                     | `protectActiveAdmin` + `guardedRemoval` en SQL → `LAST_ADMIN`               | ✅                                                                                                         |
| Admin sin 2FA solo puede entrar a `/admin/cuenta`                    | `accountGates` bloquea **todo** `/api/admin/*`; la cuenta usa `/api/auth/*` | ✅ (la redirección de páginas le toca al frontend)                                                         |
| 2FA opcional para editores                                           | `two-factor/disable` permitido salvo a `role === 'admin'`                   | ✅                                                                                                         |
| §11.3: Turnstile en "cambio de contraseña / 2FA"                     | `captcha.endpoints = ['/sign-in/email', '/change-password']`                | ⚠️ Los endpoints `two-factor/*` **no** llevan Turnstile (sí tienen rate limit).                            |

---

## 5. Preguntas abiertas

1. **Categorías (P-12)**: ¿dónde vive el renombrado? ¿Una ruta `/admin/categorias`, una sección de `/admin/sitio` o un diálogo en `/admin/notas`? PROYECTO §5.1 no lo incluye y D-A9 dice "no hay pantalla compleja".
2. **Cambio obligatorio de contraseña (P-15)**: ¿pantalla propia (`/admin/cuenta/contrasena`) o modo forzado de `/admin/cuenta`?
3. **Orden de los gates** para un admin con contraseña temporal y sin 2FA: la API da prioridad a `TWO_FACTOR_REQUIRED`, pero `two-factor/enable` pide la contraseña. ¿Se fuerza primero el cambio de contraseña (recomendado) o se activa 2FA con la temporal?
4. **"Confiar en este dispositivo" (`trustDevice`)** en el desafío 2FA: ¿se ofrece (30 días) o se omite?
5. **Vigencia del desafío 2FA** (cookie `two_factor`): no está configurada en el código; se usa el valor por defecto de Better Auth. ¿Qué tiempo se le comunica al usuario?
6. **Cuenta bloqueada con sesión abierta**: hoy llega como 401 `UNAUTHENTICATED`, igual que una sesión expirada. ¿Basta con "Tu sesión terminó", o hace falta un código distinto?
7. **Vista previa (P-05) para editores**: ¿el `load` usa el servicio público (`getSiteSettings`) para el encabezado y pie, o se acepta una vista previa sin layout público? ¿Debe previsualizar cambios **sin guardar** (requeriría un endpoint de render)?
8. **Autor público**: `PublicPost` no incluye autor. ¿El JSON-LD `NewsArticle` usará la organización (`siteName`) como `author`?
9. **SEO de nota**: ¿cuándo `seoTitle` / `seoDescription` están vacíos, se cae a `title` / `excerpt` o a `defaultSeoTitle` / `defaultSeoDescription`? ¿La imagen OG es la `cover` o `defaultOgMedia`?
10. **Destacada en la landing**: ¿se quita `featuredPost` de `recentPosts` en el frontend? Si se quita, la sección muestra 5, no 6.
11. **Slugs o páginas inválidas en el sitio público**: los servicios lanzan `ZodError`. ¿El frontend responde 404 siempre, o redirige (p. ej. `?pagina=abc` → `/notas`)? ¿Y si la página queda fuera de rango?
12. **Filtro por categoría en `/notas`**: no hay servicio público de categorías. ¿Se agrega uno, se usan las 3 fijas en el código del frontend (contradice "nada queda escrito en el código"), o se deducen de los resultados?
13. **`eventDate` del álbum**: la API pide un datetime ISO UTC. ¿El panel guarda solo la fecha como medianoche de Ciudad de México (06:00Z) o como 00:00Z? Afecta cómo se muestra.
14. **Nombre de "subido por / editado por"**: la API solo da IDs y el editor no puede consultar usuarios. ¿Se omite en la UI o se amplía la API?
15. **Reordenar redes con más de 50 enlaces**: `PUT /order` exige todos los IDs y `GET` se pagina hasta 50. ¿Se asume que nunca habrá más de 50, o se pagina en el cliente?
16. **Álbum publicado que se queda sin fotos**: la API permite quitar fotos de un álbum publicado hasta dejarlo vacío (la regla solo se valida al publicar). ¿Se impide en la UI, o el público ve un álbum vacío?
17. **Restablecer la propia contraseña desde Usuarios**: la API lo permite y revoca la sesión del propio admin. ¿Se oculta la acción en la fila propia, como el rol y el bloqueo?
18. **Promoción a admin sin 2FA**: ¿P-11 solo avisa, o pide confirmación adicional porque la cuenta quedará bloqueada hasta activar 2FA?
19. **Filtros extra en Medios**: ¿se necesita "sin texto alternativo" o "sin usar"? Hoy solo hay `q`. Lo primero ayudaría a cumplir los requisitos de publicación.
20. **Número de fotos por álbum en el listado**: `AlbumSummary` no lo trae. ¿Se muestra (requiere API) o se omite?
21. **Turnstile en 2FA**: PROYECTO §11.3 dice "Cambio de contraseña / 2FA", pero el código solo lo aplica al login y al cambio de contraseña. ¿Se acepta el comportamiento actual?
22. **Categorías en la tabla de §10.1**: ¿se corrige PROYECTO (solo `GET` y `PATCH`) o se esperan `POST` y `DELETE`?
23. **Respaldo local en Datos del sitio (P-10)**: PROYECTO solo lo pide para notas. ¿Se extiende a los textos de "Quiénes somos" y "Aviso de privacidad"?

---

## 6. Cambios en la API desde la versión anterior del inventario (`9e95e0a` → `03e75c8`)

| Cambio                                                                                                          | Origen                                                                  | Impacto en pantallas                                                                      |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `PATCH /api/admin/media/:id` devuelve `MediaPatchResult` (`MediaItem` + `staleContent`)                         | Feature 001, T21 (`f72a0f0`), decisión del usuario «opción C con botón» | P-04, P-07, P-08, P-10: aviso de contenido por actualizar (§2).                           |
| Nuevos `POST /api/admin/posts/rerender` (editor) y `POST /api/admin/settings/rerender` (admin)                  | T21                                                                     | Botones del aviso. El HTML público no cambia solo: cambia al guardar o con estos botones. |
| `EDIT_CONFLICT` con mensaje nuevo: «Este contenido cambió por otra persona o por una actualización automática…» | T21 (`packages/shared/src/errors.ts`)                                   | Diálogo de conflicto. Un re-render avanza `updatedAt`.                                    |
| `PATCH /api/admin/media/:id` puede dar 409 `EDIT_CONFLICT`                                                      | T20d                                                                    | P-08: recargar el detalle.                                                                |
| Bitácora atómica con cada mutación de servicio (`db.batch`) y `metadata.change = "content_rerendered"`          | T20a–T20f (ADR-0024)                                                    | P-13: traducir el valor nuevo.                                                            |
| `robots.txt` estático y `X-Robots-Tag: noindex` en todo                                                         | Feature 002, T02 y T11                                                  | S-10 resuelto. No crear la ruta en SvelteKit.                                             |
| Entornos reales: staging y producción en `workers.dev`, Turnstile de prueba y real                              | Feature 002, T09 y T10                                                  | P-01: la site key sale del entorno; CSP para Turnstile.                                   |
| La sesión solo se resuelve en `/api/admin/*` y `/api/auth/*`                                                    | Feature 003, T02 (U-4)                                                  | §3: `/api/health`, `/media/*` y otras `/api/*` ya no renuevan la cookie.                  |
| Una instancia de Better Auth por petición y router de Hono por isolate                                          | Feature 003, T01 y T03 (ADR-0035)                                       | Ninguno visible. Presupuesto de CPU en las convenciones.                                  |

Sin cambios en el resto de endpoints, esquemas, permisos ni códigos de error listados en §0–§4.

Preguntas de §5 que siguen abiertas: todas. Ninguno de estos cambios resuelve las preguntas 1–23; son decisiones de producto o de frontend.
