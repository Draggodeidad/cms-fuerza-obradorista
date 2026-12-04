# Encargo T26 — implementer

- Feature: 004-frontend-mvp
- ID: T26 (P-10 Datos del sitio y P-12 Categorías)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `314276e`
- Rama: `feat/004-t26-site-settings`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T26`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md` (CA-12, CA-13, CA-36, S-21, S-43), `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T26 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/settings.md`, `docs/api/content.md`, `docs/api/media.md`, `packages/shared/src/schemas/settings.ts`, `packages/shared/src/schemas/posts.ts` (categorías), `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (P-10 y P-12 completas, §2/§3/§5 y los componentes compartidos de editor, selector de imagen y aviso de contenido por actualizar), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/sitio/**
  - apps/web/src/lib/components/admin/settings/**
  - apps/web/src/lib/components/admin/categories/**
  - packages/shared/src/ui-text/settings.ts
  - packages/shared/src/ui-text/categories.ts
  - `apps/web/e2e/t26-*.e2e.ts`
  - `apps/web/e2e/shots/t26.shots.ts`
  - `specs/004-frontend-mvp/evidence/T26/**`
  - `specs/004-frontend-mvp/checkpoints/T26.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T26`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T26 pnpm --filter @fo/web test:e2e t26- && scripts/frontend/screenshots.sh T26 && scripts/frontend/screenshots.sh T26 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T26.md`
  - `FO_TASK=T26 pnpm --filter @fo/web test:e2e --workers=2` (suite completa, una vez al final; con 2 workers porque la máquina la comparten otros dos workers) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T26.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T26 — P-10 Datos del sitio y P-12 Categorías
- **Objetivo:** editar lo que se ve en todo el sitio.
- **Rama:** `feat/004-t26-site-settings` · **Tanda:** 7 · **Tamaño:** L · **Puerto:** 5226 (`preview` 5426)
- **Depende de:** T09, T11, T12
- **Inventario:** P-10, P-12
- **Criterios:** CA-12, CA-13, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/sitio/**`, `apps/web/src/lib/components/admin/settings/**`, `apps/web/src/lib/components/admin/categories/**`, `packages/shared/src/ui-text/settings.ts`, `packages/shared/src/ui-text/categories.ts`.
- **Entregable:**
  - Seis pestañas (selector en móvil), un `PUT` completo con `updatedAt`, error → pestaña, respaldo local de los dos textos, categorías en línea.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** cada pestaña, error anidado, imagen inexistente, conflicto, cambios sin guardar, categoría editando, sin permiso.
- **Verificación:** VB con `t26`/`T26`.
- **Riesgos:** Vacíos como `null`; dos editores Tiptap diferidos; cambiar de pestaña no pierde datos.

## Criterios de aceptación (texto de spec.md)

- **CA-12 (P-10 · T26)** — Datos del sitio: pestañas Portada, Quiénes somos, Contacto, Aviso de privacidad, SEO y Categorías; `PUT` con el objeto completo y `updatedAt`; vacíos como `null`; error anidado lleva a su pestaña; respaldo local de los dos textos (S-43); sin permiso para editor. · Verificación: VB con `t26`.
- **CA-13 (P-12 · T26)** — Pestaña «Categorías»: renombrar en línea con guardado por fila y `updatedAt`; `EDIT_CONFLICT` recarga la fila; sin crear ni borrar. · Verificación: VB con `t26`.
- **CA-36 (C-09, C-10, C-16, C-17, C-18, A-07 · T09)** — Diálogos, aviso de cambios (`beforeunload` y navegación interna), respaldo local y sesión expirada con login sin perder el formulario. · Verificación: VB con `t09`.
- **S-21** — Categorías: pestaña dentro de `/admin/sitio`, edición en línea y guardado por fila.
- **S-43** — Respaldo local también en «Quiénes somos» y «Aviso de privacidad».
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- Sustituye la página provisional `sitio/+page.svelte` (solo encabezado). Ruta bajo `(solo-admin)`: el guardia de T05 ya muestra «sin permiso» al editor con `shellText.noPermission`; compruébalo en E2E y no modifiques `(solo-admin)/+layout.svelte`.
- **Reutiliza sin modificar:** `admin/editor/editor.svelte` (T11; lee su cabecera: `bind:value`, `bind:valid`, `id`, `describedby`, `userId`/`isAdmin`, `imageNodeId` para resaltar imágenes), `admin/media-picker/**` (T12: `media-picker` con `requireAlt` donde aplique, `stale-notice` para el aviso de contenido por actualizar), `admin/dialogs/**` (T09: `unsaved-bar`, `conflict-dialog`, `session-expired-dialog`), `$lib/drafts` (respaldo local), `admin/base/**`, `admin/toaster`, `ui/**` (`tabs`, `select`, `input`, `textarea`), `$lib/api-client`, `$lib/format`.
- **P-10 · Datos del sitio** (inventario entero):
  - `GET /api/admin/settings` al entrar; pestañas **Portada · Quiénes somos · Contacto · Aviso de privacidad · SEO · Categorías**, con la pestaña en la URL (`?tab=`) para que recargar y el error lleven al mismo sitio. En móvil (375) un `select` en lugar de la lista de pestañas.
  - **Un solo formulario** para las cinco primeras pestañas: «Guardar cambios» envía `PUT` con el **objeto completo** (todas las secciones, no solo la visible) y `updatedAt`; toast «Datos del sitio actualizados.»; al responder, el formulario toma el `SiteSettingsDetail` devuelto (nuevo `updatedAt`). Cambiar de pestaña no pierde datos: las pestañas ocultas siguen montadas o su estado vive fuera de ellas.
  - Campos nullable vacíos o solo espacios → `null` (`hero.ctaLabel`, `hero.ctaUrl`, `contact.*`, `mediaId`s); los no nullable se envían como cadena recortada. Validación en cliente con los mensajes del inventario (`ctaUrl` https o ruta `/` sin `//`, `mapUrl` https, correo); el servidor manda.
  - Tres selectores de imagen (`hero.mediaId`, `about.mediaId`, `seo.ogMediaId`) con vista previa, «Cambiar» y «Quitar»; la ayuda de `ogMediaId`.
  - **Dos editores Tiptap** (`about.contentJson`, `privacy.contentJson`, con la ayuda «El texto lo proporciona el área jurídica.» en privacidad): monta cada editor la primera vez que su pestaña se abre y no lo desmontes al cambiar; la página no carga Tiptap si el usuario no abre esas pestañas (comprueba con la red en E2E o con `bundle-budget`).
  - **Errores:** `VALIDATION_ERROR` con `path` anidado (p. ej. `['hero','ctaUrl']`) → error en su campo, cambia a su pestaña y pone el foco ahí; si hay errores en varias pestañas, marca cada pestaña con un indicador accesible y lleva a la primera. `details.mediaIds` → «Algunas imágenes ya no están disponibles. Selecciónalas de nuevo.» y resalta el selector o la imagen dentro del texto (`imageNodeId`) afectados. `EDIT_CONFLICT` → `conflict-dialog` con «Recargar» y «Copiar mi texto» (los dos textos). `NOT_FOUND` → «No encontramos los datos del sitio.» con request-id. 401 con cambios → `session-expired-dialog` (A-07) sin perder el formulario y reintento tras iniciar sesión. 403 de gates → §3 (lo de T03).
  - **Cambios sin guardar:** `unsaved-bar` (C-09/C-10) con aviso al salir y en navegación interna; indicador por pestaña con cambios.
  - **Respaldo local (S-43):** solo `about.contentJson` y `privacy.contentJson` con `$lib/drafts` (`saveDraft`/`readDraft`/`removeDraft`/`watchDraft`; clave por usuario y recurso, sin otros campos; `DraftContent` solo admite valores primitivos, así que serializa cada documento con `JSON.stringify` y valídalo con `contentDocumentSchema` al recuperarlo); al volver con un respaldo más nuevo, ofrece «Recuperar» / «Descartar»; se borra tras guardar con éxito.
  - **Aviso de contenido por actualizar:** si una respuesta de medios trae contenido por actualizar que afecta a los datos del sitio, `stale-notice` ofrece `POST /api/admin/settings/rerender` (devuelve el detalle con `updatedAt` nuevo; tómalo sin perder cambios locales no guardados o, si hay cambios, avisa de que el `updatedAt` avanzó).
  - Móvil: «Guardar» fijo abajo sin tapar el contenido; los editores usan su barra sobre el teclado (T11).
- **P-12 · Categorías** (pestaña «Categorías», S-21): `GET /api/admin/categories`; tres filas con `name` y `slug` (solo lectura, con la ayuda «Cambiar el nombre no cambia la dirección pública de la categoría.»). «Editar» convierte la fila en input con «Guardar» y «Cancelar» (Escape cancela, Enter guarda); `PATCH /api/admin/categories/:id` con `{ name, updatedAt }` → «Categoría renombrada.» y la fila toma la respuesta. `EDIT_CONFLICT` → recarga **solo esa fila** y avisa; `NOT_FOUND` → «No encontramos esta categoría.»; `VALIDATION_ERROR` en el input. Sin crear ni borrar. La pestaña Categorías no participa en el `PUT` de settings ni en su barra de cambios (tiene guardado por fila), pero salir con una fila en edición con cambios también avisa.
- **E2E:** con el servidor real y la semilla, y con `page.route` para carga, error, `VALIDATION_ERROR` anidado (lleva a su pestaña), `mediaIds` inexistentes, `EDIT_CONFLICT` (settings y categoría), `NOT_FOUND`, 401 con cambios y respaldo recuperado. Si guardas en el servidor real, **restaura los datos del sitio y los nombres de categoría originales** al terminar (otras pruebas y el sitio público los leen). `{ timeout: 30_000 }` tras cada navegación; **acota cada localizador** a su región, pestaña, diálogo o fila, sin `.first()`/`.last()` de orden.
- **Móvil (375):** sin desborde (con prueba `scrollWidth` ≤ `clientWidth`), objetivos ≥ 44 px medidos; lo que aparece (carga, error, barra de cambios) no desplaza lo que el usuario toca.
- Textos en los módulos `ui-text` de la tarea (`settings.ts` y `categories.ts`; toasts y mensajes literales del inventario). Ningún texto de UI en los componentes.
- Puerto 5226 (preview 5426) con `scripts/frontend/dev.sh T26`; ciérralo al terminar. Capturas con `captureShot` de todos los estados de **Evidencia** en 375 y 1280. **Mira cada captura** antes de entregar (imágenes cargadas antes de capturar).
- **Trabaja por bloques con commit y no pares entre ellos.** **No envíes avisos intermedios:** avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas (heredoc entre comillas, `<<'EOF'`); `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**`, el resto de `packages/shared/**` y los componentes de otras tareas. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T26 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T26.md"`.
