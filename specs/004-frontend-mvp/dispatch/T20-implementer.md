# Encargo T20 — implementer

- Feature: 004-frontend-mvp
- ID: T20 (P-04 Editor de nota) — camino crítico
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `cceb9e0`
- Rama: `feat/004-t20-post-editor`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T20`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T20 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/posts.md`, `docs/api/media.md`, `docs/api/content.md`, `packages/shared/src/schemas/posts.ts`, `packages/shared/src/content/**`, `packages/shared/src/slug.ts`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (P-04 completa, §2 componentes compartidos, §3 gates y A-07), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `MEMORY.md` (sección «Frontend 004»).
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/routes/admin/(session)/(panel)/(gated)/notas/nueva/**` y `.../notas/[id]/**` (hoy páginas provisionales de T05)
  - `apps/web/src/lib/components/admin/post-editor/**`
  - `packages/shared/src/ui-text/post-editor.ts`
  - `apps/web/e2e/t20-*.e2e.ts`, `apps/web/e2e/shots/t20.shots.ts`
  - `specs/004-frontend-mvp/evidence/T20/**`, `specs/004-frontend-mvp/checkpoints/T20.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T20`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && node scripts/frontend/bundle-budget.mjs && FO_TASK=T20 pnpm --filter @fo/web test:e2e t20- && scripts/frontend/screenshots.sh T20 && scripts/frontend/screenshots.sh T20 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T20.md`
  - `FO_TASK=T20 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T20.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T20 — P-04 Editor de nota
- **Objetivo:** redactar, ilustrar y publicar una nota desde cualquier dispositivo.
- **Rama:** `feat/004-t20-post-editor` · **Tanda:** 7 · **Tamaño:** L · **Puerto:** 5220 (`preview` 5420)
- **Depende de:** T09, T11, T12, T14
- **Inventario:** P-04
- **Criterios:** CA-6, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/(gated)/notas/nueva/**`, `apps/web/src/routes/admin/(session)/(panel)/(gated)/notas/[id]/**`, `apps/web/src/lib/components/admin/post-editor/**`, `packages/shared/src/ui-text/post-editor.ts`.
- **Entregable:**
  - Crear y editar; dos zonas en escritorio, «Detalles» en hoja en móvil; guardado, transiciones, conflicto, respaldo y requisitos.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** nueva, borrador, publicada, archivada, guardando, cambios sin guardar, conflicto, requisitos, recuperar respaldo, sesión expirada, error de carga, móvil con detalles.
- **Verificación:** VB con `t20`/`T20`.
- **Riesgos:** `updatedAt` tras cada respuesta; publicar = guardar y después transición; `publishedAt` local ↔ UTC.


## Criterios de aceptación (texto de spec.md)

- **CA-6 (P-04 · T20)** — Editor de nota: crear y editar con `updatedAt`, guardar antes de publicar, slug, portada con alt, categoría, destacada, SEO, `publishedAt` solo tras la primera publicación; `EDIT_CONFLICT` con «Recargar» y «Copiar mi texto»; `mediaIds` inexistentes resaltados; requisitos enlazados a su campo; respaldo local y recuperación; aviso al salir; 401 con cambios abre el diálogo de sesión (A-07) sin perder texto. Móvil: barra sobre el teclado, «Detalles» en hoja, «Guardar» fijo. · Verificación: VB con `t20`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- **Es una pantalla de composición: reutiliza sin modificar** (lee la cabecera de cada uno antes de usarlo):
  - **Cuerpo:** `admin/editor/editor.svelte` (T12): valor `ContentDocument`, `valid`, `id`/`label`/`describedby`, `userId`/`isAdmin`, `imageNodeId` de `node-views.ts` para el foco de requisitos. El editor carga Tiptap con `import()`: anota en el checkpoint el tamaño real del chunk en el build (`apps/web/.svelte-kit/output/client/_app/immutable/**`), que T12 no pudo medir sin consumidor.
  - **Estado y publicación:** `admin/editorial/transitions.svelte`, `requirements.svelte` y `slug-field.svelte` (T14). Publicar = guardar primero si hay cambios y después la transición.
  - **Requisitos llegados del listado:** `admin/posts-list/publish-handoff.ts` (T19). Al cargar `[id]`, llama a `takePublishMissing(id)` y, si trae faltantes, muestra el panel de requisitos de T14.
  - **Imágenes:** `admin/media-picker/media-picker.svelte`, `media-edit.svelte` y `stale-notice.svelte` (T11), para la portada (con `requireAlt`) y la edición de alt desde los requisitos.
  - **Diálogos:** `admin/dialogs/**` (T09): `conflict-dialog` («Recargar» y «Copiar mi texto»), `confirm-dialog`, `destructive-dialog`, `session-expired-dialog` (A-07 con cambios, sin perder texto) y `unsaved-bar`.
  - **Respaldo local:** `$lib/drafts` (T09), con una clave por usuario y nota (`nueva` para la creación). Guarda solo campos de contenido elegidos uno a uno: `DraftContent` admite `string`, `number`, `boolean`, `null` y `string[]`, así que `contentJson` va serializado con `JSON.stringify` y se valida con `contentDocumentSchema` al recuperar. Ofrece «Recuperar la versión local» al volver.
  - `admin/base/**` (T04), `admin/toaster` (T03), `ui/**` (T01), `$lib/format`, `call`/`mapFailure`/`createApi` de `$lib/api-client`.
- **Contrato (P-04 entera):**
  - `updatedAt` se reemplaza con cada respuesta; el PATCH manda solo los campos cambiados más `updatedAt`.
  - `/nueva`: el POST redirige a `[id]` y muestra el toast.
  - `publishedAt` solo es visible si ya existe, en hora de Ciudad de México ↔ UTC `.000Z` con `$lib/format`.
  - Errores por `details[].path`, `details.mediaIds` resaltados en el cuerpo o la portada, `details.fields`, `SLUG_TAKEN`, `EDIT_CONFLICT` (también sin `updatedAt`), `INVALID_TRANSITION` (recargar), `NOT_FOUND` y 413/415 al subir.
  - Indicador guardando, guardado o cambios sin guardar junto a «Guardar».
  - Aviso al salir con cambios (`beforeNavigate` y `beforeunload`).
  - «Vista previa» → `/admin/notas/{id}/vista-previa` en otra pestaña (la pantalla es de T21; hoy existe la ruta). Si hay cambios, pide guardar antes.
  - «Eliminar definitivamente» solo para el admin (`page.data.user.role`), con redirección y toast.
- **Diseño:**
  - En escritorio, dos zonas: escritura (título grande como H1, resumen, cuerpo) y una columna de detalles (estado y transiciones, slug, categoría, portada con alt, destacada, SEO plegable, `publishedAt`).
  - En móvil: «Detalles» en hoja inferior (`ui/sheet`), «Guardar» fijo abajo sin chocar con la barra del editor sobre el teclado (coordina la reserva inferior), y el selector de imagen a pantalla completa con cámara.
  - Sin desborde a 375 (con prueba), objetivos ≥ 44 px, nada que se mueva bajo el dedo, errores con icono, foco al primer error.
- **E2E:**
  - con el servidor real y la semilla: crear, editar, guardar, publicar con requisitos y conflicto real (dos contextos con la misma nota);
  - con `page.route` para la carga, el error de carga, `PUBLISH_REQUIREMENTS`, `mediaIds` inexistentes, `SLUG_TAKEN`, 401 con cambios (A-07) y 413/415;
  - el respaldo y su recuperación con `localStorage`;
  - deja los datos como estaban (notas propias que borras como admin);
  - espera `{ timeout: 30_000 }` tras cada navegación;
  - **acota cada localizador** a su región, diálogo, hoja o listbox, sin `.first()`/`.last()` de orden.
- Textos en `packages/shared/src/ui-text/post-editor.ts`.
- Puerto 5220 (preview 5420) con `scripts/frontend/dev.sh T20`; ciérralo al terminar. Capturas con `captureShot` de todos los estados de **Evidencia** en 375 y 1280. **Mira cada captura** antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos** (por ejemplo: carga y guardado → transiciones y requisitos → imágenes → respaldo y conflictos → móvil → pruebas y evidencia). Avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si un componente compartido no cubre algo, anótalo y sigue con lo demás antes de bloquear.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas; `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**`, el resto de `packages/shared/**` y los componentes de otras tareas. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T20 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T20.md"`.
