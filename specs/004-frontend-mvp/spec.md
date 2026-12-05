# 004 — Frontend del MVP · Spec

- Fecha: 2026-11-30 00:08 CST (America/Mexico_City)
- Estado: aprobada (coordinador, a petición del usuario; decisiones del usuario en S-20, S-31, S-32, S-33 y S-34)
- Rama: `feat/004-frontend-mvp` (desde `main` @ `f8b2bf7`; ver S-20)

> **IDs.** `P-nn` pantalla del panel, `S-01`…`S-11` pantalla pública y `A-nn` estado de cuenta: son los del
> inventario. `C-nn` componente compartido (tabla de abajo). `S-20` en adelante: supuestos de esta spec
> (empiezan en 20 para no confundirse con las pantallas). `CA-n`: criterio de aceptación.

## Problema

La API del MVP está terminada y desplegada (features 001–003), pero no hay interfaz: `apps/web` solo
tiene una página con un título. Sin la pantalla de login nadie puede entrar al panel en producción
(Turnstile exige el widget), y el público no puede leer nada. Esta feature construye el **sitio público**
y el **panel `/admin`** completos (Fases 1–6 de `PROYECTO.md` §20, parte de frontend) hasta cumplir §2.3.

## Usuarios

- **Público:** llega desde WhatsApp en el celular. Lee, mira fotos y comparte.
- **Editor:** publica notas y álbumes, muchas veces desde el celular durante un evento.
- **Admin:** además gestiona redes, datos del sitio, usuarios, categorías y bitácora. Necesita 2FA.
- **Equipo del partido (no técnico):** usa la guía del panel.

## Fuentes de verdad (si se contradicen, gana la de número menor)

1. La API real: `packages/server` (rutas, servicios, `createPublicReader`) y `packages/shared`.
2. `docs/frontend/inventario-pantallas.md`: **cada ficha es parte normativa del CA de su pantalla**.
3. `apps/web/AGENTS.md` (protocolo de skills §5, definición de terminado §10).
4. `DESIGN.md` (tokens y reglas visuales).
5. `PROYECTO.md`.

## Alcance

**Dentro:**

- Las 15 pantallas del panel (P-01…P-15) y los estados A-01…A-09.
- Las pantallas públicas S-01…S-11.
- Los componentes compartidos C-01…C-28.
- El catálogo vivo `/dev/ui`, solo en desarrollo (404 en producción).
- La guía del panel `docs/guia-del-panel.md` (criterio de MVP terminado, §2.3).
- Herramientas: capturas, `check-tokens`, axe, Lighthouse, presupuesto de JS, seed de demostración y E2E.
- CSP de las páginas y cabeceras (ADR-0026).
- **Carril api, aprobado por el usuario:** TA1 `listCategories()` público (S-31).
- Bots de vista previa en `robots.txt` (S-33).

**Fuera:**

- Cualquier otro cambio en `packages/server`, `packages/db`, migraciones o esquemas de `packages/shared`.
- Todo lo de `PROYECTO.md` §2.2 y §22. Recorte OG 1200×630 (S-34).
- Despliegues, dominio propio, activos oficiales de marca, contenido y fotos reales.
- E2E y Lighthouse en GitHub Actions (S-46): se corren en local con los scripts del repo.
- Modo oscuro e i18n.

## Componentes compartidos (inventario §2, en su orden)

| ID | Componente | ID | Componente |
|----|------------|----|------------|
| C-01 | Selector de imagen (una) | C-15 | Panel «Requisitos para publicar» |
| C-02 | Selector de imagen múltiple | C-16 | Diálogo de conflicto de edición |
| C-03 | Uploader (una y múltiple) | C-17 | Aviso de cambios sin guardar |
| C-04 | Edición de texto alternativo y crédito | C-18 | Respaldo local (`localStorage`) |
| C-05 | Aviso de contenido por actualizar | C-19 | Campo slug |
| C-06 | Editor de contenido (Tiptap) | C-20 | Lista reordenable accesible |
| C-07 | Diálogo de insertar publicación | C-21 | Widget Turnstile |
| C-08 | Diálogo de enlace | C-22 | Mapeador de errores |
| C-09 | Diálogo destructivo con nombre | C-23 | Guardia de sesión y gates |
| C-10 | Confirmación simple | C-24 | Pantalla «sin permiso» |
| C-11 | Tabla con filtros y paginación | C-25 | Toasts |
| C-12 | Paginación pública | C-26 | Imagen responsiva (`srcset`) |
| C-13 | Badge de estado | C-27 | Fachada de embed |
| C-14 | Barra de transiciones | C-28 | Encabezado y pie públicos |

## Criterios de aceptación

Reglas comunes a **todos** los CA de pantalla (no se repiten abajo):

- **Contrato:** usa exactamente los endpoints o servicios, campos, límites y filtros de su ficha; todo formulario valida con el esquema Zod de `packages/shared`.
- **Errores:** cada `code` de su ficha tiene una prueba (E2E con `page.route` o unitaria) que comprueba el mensaje y el comportamiento.
- **4 estados:** carga, vacío, error y sin permiso, o el «no aplica» de la ficha anotado en el checkpoint.
- **Vistas:** sin desbordes ni cortes en 375px y 1280px, según las «Consideraciones móviles» de la ficha. Objetivos táctiles ≥ 44px.
- **Accesibilidad:** axe sin violaciones (`e2e/fixtures/axe.ts`) y flujo completo con teclado en el E2E.
- **Verificación base (VB):** `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh`, más `pnpm --filter @fo/web test:e2e tNN` (la prueba `apps/web/e2e/tNN-*.e2e.ts` de su tarea) y `scripts/frontend/screenshots.sh TNN`.

### Por pantalla — panel

- **CA-1 (P-01, A-01, A-02, A-03, A-06 · T15)** — Login con Turnstile (token nuevo por intento en `x-captcha-response`; se reinicia tras cada error). `twoFactorRedirect` abre el desafío TOTP (6 dígitos, `one-time-code`, envío automático) con alternativa de código de respaldo y sin `trustDevice`. Ruteo posterior por `nextStep()` (S-23). Errores traducidos por `code`; 429 desactiva el botón `X-Retry-After` segundos; `BANNED_USER` muestra la cuenta bloqueada. `redirectTo` solo acepta rutas internas `/admin…`. · Verificación: VB con `t15`.
- **CA-2 (P-15, A-08 · T16)** — `/admin/cuenta/contrasena`: formulario con `revokeOtherSessions: true`, Turnstile, confirmación solo en cliente, única salida «Cerrar sesión». Al terminar sigue a 2FA (admin sin 2FA) o a `/admin`. Un usuario sin `mustChangePassword` es redirigido. · Verificación: VB con `t16`.
- **CA-3 (P-14, A-04, A-05, A-09 · T17)** — Mi cuenta: cambio de contraseña, alta de 2FA (contraseña → QR generado en el navegador + clave + enlace `otpauth://` → código → códigos de respaldo con copiar, descargar, imprimir y casilla obligatoria), desactivar (solo editor), cerrar otras sesiones y salir. Admin sin 2FA: navegación deshabilitada y aviso fijo. Ninguna petición a terceros para el QR. · Verificación: VB con `t17` (incluye alta de 2FA real con TOTP calculado).
- **CA-4 (P-02 · T18)** — Inicio: «Nueva nota» y «Nuevo álbum», 5 recientes y 5 borradores; error por tarjeta con «Reintentar»; «Sin título» si `title` está vacío. · Verificación: VB con `t18`.
- **CA-5 (P-03 · T19)** — Listado de notas con `q`, `status`, `category` (ID) y `page` en la URL; transiciones según estado; archivar con nombre; eliminar solo admin; `PUBLISH_REQUIREMENTS` lleva al editor con los faltantes; en móvil, tarjetas, «Filtros (n)» y menú «⋯». Un editor no ve «Eliminar definitivamente». · Verificación: VB con `t19`.
- **CA-6 (P-04 · T20)** — Editor de nota: crear y editar con `updatedAt`, guardar antes de publicar, slug, portada con alt, categoría, destacada, SEO, `publishedAt` solo tras la primera publicación; `EDIT_CONFLICT` con «Recargar» y «Copiar mi texto»; `mediaIds` inexistentes resaltados; requisitos enlazados a su campo; respaldo local y recuperación; aviso al salir; 401 con cambios abre el diálogo de sesión (A-07) sin perder texto. Móvil: barra sobre el teclado, «Detalles» en hoja, «Guardar» fijo. · Verificación: VB con `t20`.
- **CA-7 (P-05 · T21)** — Vista previa con encabezado y pie públicos, solo lo guardado, franja fija de estado, sin relacionadas, embeds con fachada, `noindex`. · Verificación: VB con `t21`.
- **CA-8 (P-06 · T22)** — Listado de álbumes: tarjetas 16:9, filtros en URL, crear con título, transiciones y eliminar (admin). Sin número de fotos (S-39). · Verificación: VB con `t22`.
- **CA-9 (P-07 · T23)** — Editor de álbum: subida múltiple 3 en 3 con reintento → agregar al álbum, biblioteca múltiple sin repetidas, reordenar (arrastrar y botones) enviando **todos** los IDs, pies, portada, quitar foto (deshabilitado en la última de un álbum publicado, S-37), datos con `updatedAt`, `eventDate` según S-36, transiciones y requisitos. · Verificación: VB con `t23`.
- **CA-10 (P-08 · T24)** — Biblioteca: búsqueda, rejilla, detalle (hoja en móvil), alt y crédito, usos con enlaces, copiar URL, aviso de contenido por actualizar (editor y admin), eliminar solo admin y solo sin usos, 413/415 por archivo, insignia «Sin texto alternativo». · Verificación: VB con `t24`.
- **CA-11 (P-09 · T25)** — Redes: crear, editar, visible, reordenar con todos los IDs, eliminar con nombre; sin permiso para editor. · Verificación: VB con `t25`.
- **CA-12 (P-10 · T26)** — Datos del sitio: pestañas Portada, Quiénes somos, Contacto, Aviso de privacidad, SEO y Categorías; `PUT` con el objeto completo y `updatedAt`; vacíos como `null`; error anidado lleva a su pestaña; respaldo local de los dos textos (S-43); sin permiso para editor. · Verificación: VB con `t26`.
- **CA-13 (P-12 · T26)** — Pestaña «Categorías»: renombrar en línea con guardado por fila y `updatedAt`; `EDIT_CONFLICT` recarga la fila; sin crear ni borrar. · Verificación: VB con `t26`.
- **CA-14 (P-11 · T27)** — Usuarios: filtros `q`/`role`/`banned`, crear con contraseña temporal (generar, copiar, visible hasta cerrar), rol, bloquear con nombre, desbloquear y restablecer. Acciones ocultas en la fila propia (rol, bloqueo y restablecer). Aviso adicional al ascender a alguien sin 2FA. `LAST_ADMIN`, `CONFLICT` en `email`. · Verificación: VB con `t27`.
- **CA-15 (P-13 · T28)** — Bitácora: filtros en la URL, fechas en hora de Ciudad de México convertidas a UTC `.000Z`, detalle de `metadata` traducido, «Ver elemento» y filtros rápidos; sin permiso para editor. · Verificación: VB con `t28`.

### Por pantalla — público

- **CA-16 (S-01 · T29)** — Landing desde `getHome()`: hero con `fetchpriority="high"`, destacada, recientes **sin** la destacada (5 o 6 sin huecos), quiénes somos, álbumes, redes y contacto; cada sección se oculta si está vacía; JSON-LD `Organization`/`PoliticalParty` con `sameAs`. · Verificación: VB con `t29`.
- **CA-17 (S-02 · T30)** — `/notas?pagina&categoria`: 12 por página, chips de `listCategories()`, vacío general y por categoría; `pagina`/`categoria` inválidos o fuera de rango → 404. · Verificación: VB con `t30`.
- **CA-18 (S-03 · T31)** — Detalle: `contentHtml` tal cual, 301 por slug viejo, 404 si `null` o slug inválido, compartir (WhatsApp, Facebook, X, copiar; `navigator.share` si existe), relacionadas, fachadas, Open Graph y JSON-LD `NewsArticle` (S-27, S-28, S-34). · Verificación: VB con `t31`.
- **CA-19 (S-04 · T32)** — `/galeria?pagina`: 12 por página, fecha y lugar, vacío, 404 en página inválida o fuera de rango. · Verificación: VB con `t32`.
- **CA-20 (S-05 · T33)** — Álbum con visor: teclado ← → Esc, deslizar, foco atrapado, contador «3 de 24», pie y crédito; álbum vacío con mensaje; 404 en `null`. · Verificación: VB con `t33`.
- **CA-21 (S-06 · T34)** — Aviso de privacidad o «El aviso de privacidad se publicará pronto.»; fecha de última actualización. · Verificación: VB con `t34`.
- **CA-22 (S-07 · T06)** — 404 con la marca y enlaces; versión mínima si fallan los servicios. · Verificación: VB con `t06`.
- **CA-23 (S-08 · T06)** — Error 5xx genérico sin BD ni detalles técnicos, con `x-request-id` opcional. · Verificación: VB con `t06`.
- **CA-24 (S-09 · T35)** — `/sitemap.xml` válido con `listSitemapEntries()`. · Verificación: `pnpm --filter @fo/web test:e2e t35`.
- **CA-25 (S-10 · T35)** — `robots.txt` estático: `Disallow: /` para `*` y acceso solo para los bots de vista previa de S-33, con `/admin` y `/api` bloqueados también para ellos. `deploy-smoke` acepta exactamente esa política y rechaza cualquier otra apertura. · Verificación: `pnpm test:deploy`.
- **CA-26 (S-11 · T35)** — `/notas/rss.xml` válido (RSS 2.0, textos escapados). · Verificación: `pnpm --filter @fo/web test:e2e t35`.

### Infraestructura y componentes

- **CA-27 (T01)** — Todas las dependencias del plan instaladas con versión exacta; tokens de `DESIGN.md` en `@theme` y variables de shadcn; las tres fuentes en WOFF2 propias con subconjunto español, `swap` y precarga; todos los componentes `ui/` generados; esqueletos de `ui-text`; `svelte-check` sin errores. · Verificación: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm --filter @fo/web test && pnpm build`.
- **CA-28 (T02)** — `scripts/frontend/{dev-env,dev,screenshots,lighthouse}.sh` y `bundle-budget.mjs` funcionan en un worktree nuevo; `db:seed-demo` deja datos realistas e idempotentes; Playwright y axe corren; `lib/format` y `lib/media` con pruebas; `PRODUCT.md` apunta a `DESIGN.md`. · Verificación: `scripts/frontend/dev-env.sh T02 && pnpm --filter @fo/web test:e2e t02 && scripts/frontend/screenshots.sh T02`.
- **CA-29 (C-21, C-22, C-25 · T03)** — Cliente `hc` tipado sin tipos a mano; un solo mapeador que cubre las dos envolturas, 429 sin `code`, cuerpo no JSON, red caída y las dos formas de `details`; códigos de Better Auth en español; toasts; widget Turnstile reiniciable. · Verificación: `pnpm --filter @fo/web test -- api-client session && pnpm --filter @fo/web test:e2e t03`.
- **CA-30 (C-23 · T03)** — Guardia: anónimo → `/admin/login?redirectTo=`; contraseña temporal → `/admin/cuenta/contrasena`; admin sin 2FA → `/admin/cuenta`; en ese orden (S-23); con sesión completa, `/admin/login` → `/admin`. Los 403 de gate en una petición también redirigen. · Verificación: `pnpm --filter @fo/web test:e2e t03`.
- **CA-31 (C-13 · T04)** — `/dev/ui` muestra tokens, tipografía, botones, campos, badges, diálogos, tabla vacía y hoja móvil con todos sus estados; responde 404 en el build. · Verificación: VB con `t04` y `pnpm build && pnpm --filter @fo/web test:e2e t04 --project=preview`.
- **CA-32 (C-24 · T05)** — Shell del panel: barra lateral de 248px, hoja en móvil, navegación por rol, deshabilitada con gate, encabezado de pantalla con acción principal (fija abajo en móvil), «Saltar al contenido», sin permiso y error del panel. · Verificación: VB con `t05`.
- **CA-33 (C-12, C-26, C-28 · T06)** — Shell público sin JS de cliente: encabezado con menú móvil, pie, metadatos por defecto, helpers de SEO/OG/JSON-LD, imagen responsiva y paginación. · Verificación: VB con `t06`.
- **CA-34 (C-27 · T07)** — Contenido publicado: tipografía de lectura para el HTML del servidor, fachada de las 5 plataformas que no carga nada hasta el clic (S-44) y, sin JS, muestra solo el enlace. · Verificación: VB con `t07`.
- **CA-35 (C-11 · T08)** — Tabla con filtros y paginación en URL, vacío con y sin filtros, «Mostrando 1–20 de 134» y tarjetas en móvil. · Verificación: VB con `t08`.
- **CA-36 (C-09, C-10, C-16, C-17, C-18, A-07 · T09)** — Diálogos, aviso de cambios (`beforeunload` y navegación interna), respaldo local y sesión expirada con login sin perder el formulario. · Verificación: VB con `t09`.
- **CA-37 (C-03 · T10)** — Compresión a WebP (JPEG si no hay WebP), ≤ 1920px y miniatura de 400px, sin EXIF, orientación correcta, ≤ 5 MiB; cola de 3, progreso, reintento y errores 400/413/415/401 por archivo. · Verificación: VB con `t10`.
- **CA-38 (C-01, C-02, C-04, C-05 · T11)** — Selector con «Biblioteca» y «Subir nueva», una y varias, alt obligatorio; edición de alt y crédito; aviso de contenido por actualizar con sus dos re-render y el caso del editor. · Verificación: VB con `t11`.
- **CA-39 (C-06, C-07, C-08 · T12)** — Editor con la lista cerrada; lo que produce pasa `contentDocumentSchema`; pegar de Word o WhatsApp limpia el formato; enlace y embed validados; imagen por `mediaId` con pie; ningún HTML sale del cliente. · Verificación: VB con `t12` (incluye prueba de ida y vuelta del JSON).
- **CA-40 (C-20 · T13)** — Reordenar con ratón, táctil (pulsación larga) y teclado (botones), con anuncio `aria-live`, devolviendo la lista completa. · Verificación: VB con `t13`.
- **CA-41 (C-14, C-15, C-19 · T14)** — Barra de transiciones por estado, panel de requisitos y campo slug con `slugify`. · Verificación: VB con `t14`.
- **CA-42 (TA1)** — `createPublicReader().listCategories()` devuelve `{ slug, name }[]` por `sortOrder`, con esquema estricto y prueba. · Verificación: `pnpm --filter @fo/server test -- public && pnpm --filter @fo/shared test && pnpm lint && pnpm typecheck`.

### Transversales (cierre en T37)

- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-45** — Todos los flujos se completan con teclado, con foco visible y sin trampas. · `pnpm --filter @fo/web test:e2e --grep @teclado`.
- **CA-46** — Con `prefers-reduced-motion` no hay transformaciones, solo fundidos ≤ 120ms. · `pnpm --filter @fo/web test:e2e --grep @movimiento`.
- **CA-47** — Lighthouse móvil ≥ 90 en las cuatro categorías para `/` y `/notas/[slug]` (mediana de 3, build de producción, sin el audit `is-crawlable`, S-30). · `scripts/frontend/lighthouse.sh`.
- **CA-48** — LCP < 2.5 s, CLS < 0.1 (Lighthouse móvil) e INP < 200 ms (Event Timing con CPU 4× en el visor, la fachada y compartir). · `scripts/frontend/lighthouse.sh` y `pnpm --filter @fo/web test:e2e --grep @inp`.
- **CA-49** — JS público: 0 KB de cliente en S-01, S-02, S-04, S-06, S-07 y S-08; ≤ 60 KB gzip en S-03 y S-05; nada de Tiptap, Zod, Better Auth ni `components/admin`. · `node scripts/frontend/bundle-budget.mjs`. Aclaración 2026-12-04 13:54 (usuario, ADR-0037): S-03 se sirve sin hidratación (`csr = false`) y su JS es solo el script de mejora propio (compartir y fachadas), contado por el verificador.
- **CA-50** — Open Graph, Twitter Card, canonical y JSON-LD correctos en S-01…S-06. · `pnpm --filter @fo/web test:e2e --grep @seo`.
- **CA-51** — Slug viejo de una nota → 301; borrador, archivado o inexistente → 404 real (estado HTTP). Aclaración 2026-12-04 (bloqueo de T33): los álbumes no tienen redirecciones (solo existe `post_slug_redirect`; inventario P-07, ayuda del slug), así que un slug viejo de álbum es un slug inexistente → 404. · `pnpm --filter @fo/web test:e2e --grep @estado-http`.
- **CA-52** — `X-Robots-Tag: noindex` en toda respuesta. · `pnpm test:deploy`.
- **CA-53** — CSP separada para público y panel, sin `unsafe-inline` ni `unsafe-eval` en `script-src`, sin violaciones en la consola durante los E2E; `frame-ancestors 'none'`, HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`; panel con `no-store`. · `pnpm --filter @fo/web test:e2e --grep @csp`.
- **CA-54** — E2E críticos de §16.2: login, crear y publicar nota con portada y verla en público, crear álbum, editar redes, un editor no puede borrar. · `pnpm --filter @fo/web test:e2e --grep @critico`.
- **CA-55** — `docs/guia-del-panel.md`: cada tarea del equipo en pasos cortos y sin jerga, con capturas. · `node scripts/frontend/check-guide.mjs` (secciones y rutas de imágenes) y revisión del coordinador.

### De proceso (en cada tarea de UI)

- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Restricciones de la constitución que aplican

- I.1–I.3, I.6: simple, rápido en el celular, buena vista previa, español de México.
- II.1, II.5: un Worker; público por servicios, panel por `hc`. II.4: deps por petición (el lector público se crea en cada `load`).
- III.1–III.5: Zod con esquemas compartidos, sin HTML del cliente, secretos solo en `.dev.vars`, embeds de lista cerrada con fachada, sin SVG de usuarios. La UI oculta por rol; la barrera es la API.
- IV.1–IV.5: sin `any`, runes, cada CA con comando, código en inglés, WCAG 2.2 AA.
- V.1–V.5: SDD, Conventional Commits, sin push ni coautoría; ADR para decisiones de arquitectura.

## Supuestos (reversibles)

Los 23 puntos de «Preguntas abiertas» del inventario (§5) quedan así; la columna **Origen** cita el número.

| ID | Decisión | Origen | Afecta |
|----|----------|--------|--------|
| S-20 | La feature es **004** (002 y 003 ya existían) y sale de `main` @ `f8b2bf7`, que integra la API. **Decisión del usuario.** | — | todas |
| S-21 | Categorías: pestaña dentro de `/admin/sitio`, edición en línea y guardado por fila. | 1 | T26 |
| S-22 | Cambio obligatorio de contraseña: `/admin/cuenta/contrasena`, pantalla mínima. | 2 | T16 |
| S-23 | Orden: primero la contraseña temporal, después 2FA. Solo es ruteo del frontend (`nextStep()`); la API sigue dando prioridad a `TWO_FACTOR_REQUIRED`, así que ese 403 se resuelve releyendo la sesión. | 3 | T03, T15–T17 |
| S-24 | Sin `trustDevice`. | 4 | T15 |
| S-25 | Desafío 2FA vencido: «La verificación expiró. Inicia sesión de nuevo.» Cuenta bloqueada con sesión abierta: «Tu sesión terminó.» | 5, 6 | T15, T09 |
| S-26 | Vista previa: encabezado y pie con el servicio público en el `load` del servidor (**única excepción** a «el panel no importa servicios»); solo lo guardado; sin relacionadas. | 7 | T21 |
| S-27 | JSON-LD: `author` y `publisher` = organización (`siteName`). | 8 | T06, T31 |
| S-28 | SEO: `seoTitle → title → defaultSeoTitle`; `seoDescription → excerpt → defaultSeoDescription`; imagen `cover → defaultOgMedia`. | 9 | T06, T31 |
| S-29 | Slug o página inválidos o fuera de rango → 404. La página 1 vacía no es 404. | 11 | T30–T33 |
| S-30 | Lighthouse omite solo `is-crawlable`: `noindex` es intencional hasta tener dominio y por sí solo hunde SEO por debajo de 90. | — | T02, T37 |
| S-31 | Chips de `/notas`: `listCategories()` (TA1). **Aprobado por el usuario.** | 12 | TA1, T30 |
| S-32 | La destacada se quita de las recientes en el frontend; 5 o 6 se ven bien. **Decisión del usuario.** | 10 | T29 |
| S-33 | `robots.txt` permite solo `facebookexternalhit`, `Facebot`, `Twitterbot` y `WhatsApp` (menos `/admin` y `/api`); el resto sigue con `Disallow: /`. `noindex` no cambia. **Decisión del usuario.** Con dominio se sustituye por la política de §18.3. | — | T35 |
| S-34 | `og:image` = portada completa con su ancho y alto reales. **Decisión del usuario.** El recorte 1200×630 es posterior. | — | T06, T31 |
| S-35 | «Subido por» y «editado por» se omiten; solo se muestra `post.author`. | 14 | T19, T20, T24 |
| S-36 | `eventDate`: se guarda la medianoche de Ciudad de México en UTC y se muestra solo la fecha, siempre en esa zona. | 13 | T02, T22, T23, T32, T33 |
| S-37 | «Quitar» se deshabilita y se explica en la última foto de un álbum publicado. El público tolera un álbum vacío. | 16 | T23, T33 |
| S-38 | Se asumen ≤ 50 redes; con `total > 50` se deshabilita reordenar y se explica. | 15 | T25 |
| S-39 | Sin número de fotos en el listado de álbumes. | 20 | T22 |
| S-40 | Restablecer contraseña se oculta en la fila propia. Ascender a alguien sin 2FA pide confirmación con aviso. | 17, 18 | T27 |
| S-41 | Sin filtros extra en Medios; queda la insignia «Sin texto alternativo». | 19 | T24 |
| S-42 | Turnstile solo en login y cambio de contraseña, como la API. `PROYECTO.md` §10.1 se corrige a `GET` y `PATCH` de categorías (hecho en el commit de planeación). | 21, 22 | T15–T17 |
| S-43 | Respaldo local también en «Quiénes somos» y «Aviso de privacidad». | 23 | T26 |
| S-44 | La miniatura de YouTube (`i.ytimg.com`) se carga antes del clic, porque así la genera la API (`render.ts`) y lo pide PROYECTO §5.4. Es la excepción a «nada de terceros antes del clic». | — | T07, T31 |
| S-45 | Panel con `ssr = false`: cada llamada a `/api/admin/*` cuesta ~7 ms de CPU y un SSR con varias pasaría de 10 ms (ADR-0034). El público va con SSR y, donde no hay interacción, `csr = false`. | — | T03, T06 |
| S-46 | E2E, axe y Lighthouse se corren en local. `check-tokens` y Vitest entran en CI a través de `pnpm lint` y `pnpm test`. | — | T01, T02 |
| S-47 | Contraste (calculado): el borde de los controles usa `subtle` (4.6:1 sobre `surface`), porque `rule` (1.4:1) no cumple WCAG 1.4.11. `subtle` no se usa en texto sobre `paper` ni `surface-sunken` (4.2 y 3.9). Sobre fondos oscuros (`primary`, `primary-deep`, `ink`) el foco es doble: `focus` con contorno `paper`. Son usos de tokens existentes; `DESIGN.md` no cambia. | — | T01, T04 |
| S-48 | Tokens que `DESIGN.md` da en prosa se nombran en `app.css`: `shadow-float`, `admin-max` 1080px, `form-max` 640px, `overlay` = `ink` al 55 %. | — | T01 |
| S-49 | Sin logotipo oficial en SVG: se compone con texto (FUERZA en Alfa Slab One, OBRADORISTA como kicker), en un solo componente reemplazable. Las imágenes de demostración son placeholders grises con la etiqueta «Foto». | — | T05, T06, T02 |
| S-50 | Evidencia en JPEG (calidad 70, ≤ 300 KB por captura) para no inflar el repo. | — | todas |
| S-51 | Subida con `XMLHttpRequest` (progreso real); la URL sale de `hc.$url()`. Es la única petición del panel que no usa `fetch`. | — | T10 |
| S-52 | HEIC: se acepta si el navegador lo decodifica; si no, error claro por archivo. Sin librería HEIC. | — | T10 |
| S-53 | Solo tema claro; Impeccable puede pedir modo oscuro: se descarta con esta cita. | — | todas |

**Supuestos de la 001 por confirmar que el frontend asume tal cual** (reporte final 001 §5): S-3 (categorías: solo renombrar), S-4 (transiciones de álbum por endpoint), S-5 (ISO UTC y UUID v7), S-6 (admin no desactiva 2FA; Turnstile en login y cambio de contraseña), S-7 (`mustChangePassword`), S-8 (restaurar y restablecer como `update` en la bitácora), S-10 (sin enlaces cortos de Facebook ni TikTok), S-11 (5 MB y 5 intentos por minuto), S-13 (lista blanca de auth; confirmado), S-14 (re-render de ajustes solo admin) y slugs ≤ 200.

## Discrepancias con la API que se aceptan tal cual

| Discrepancia (inventario §4 o código) | Cómo se adapta el frontend |
|---|---|
| Sin endpoint de resumen para el inicio | P-02 compone con `GET posts` (dos veces). |
| Sin subida en lote | Uploader: un `POST` por archivo y después `photos`. |
| No se listan sesiones ni códigos de respaldo; no se edita el perfil | P-14 no los ofrece. |
| Autores y editores solo por ID | S-35. |
| Transiciones sin `updatedAt` | Guardar antes de publicar (P-04, P-07). |
| Cambiar el slug de un álbum no crea redirección | Ayuda de advertencia en P-07. |
| `getPrivacyNotice().updatedAt` es de toda la fila | Se muestra como «Última actualización» del sitio. |
| `RATE_LIMITED` no se emite; el 429 real es de Better Auth sin `code` | El mapeador decide por estado y `X-Retry-After`. |
| `GET /categories` abierto a editores | Se usa en P-03 y P-04. |
| Enlace y botón de la fachada con el mismo texto | T07 cambia el texto del enlace a «Abrir en …» al activarse; sin JS oculta el botón. |
| El nodo `image` guarda solo `mediaId` | El editor resuelve cada imagen con `GET /api/admin/media/:id` (el inventario §4.1 lo daba por opcional). |
| Miniatura de YouTube antes del clic | S-44. |
| `AGENTS.md` §4: «`mediaUrl(key)` es la única forma» | La API ya entrega `url` y `thumbUrl`; `lib/media` arma `srcset` con ellas y nadie construye URLs. |
| `AGENTS.md` §9 usa `--filter web` | El paquete es `@fo/web`; pnpm resuelve ambos. Los documentos usan `@fo/web`. |
| Sin recorte OG 1200×630 (§15.1) | S-34. |

## Preguntas abiertas

- (ninguna bloqueante). Pendientes del usuario, fuera de alcance: activos oficiales de marca, textos y fotos reales, texto jurídico del aviso, y dominio.
