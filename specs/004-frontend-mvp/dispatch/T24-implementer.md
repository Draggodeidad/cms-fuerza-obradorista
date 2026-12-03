# Encargo T24 — implementer

- Feature: 004-frontend-mvp
- ID: T24 (P-08 Biblioteca de medios)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `90091b4`
- Rama: `feat/004-t24-media-library`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T24`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T24 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/media.md`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (P-08 completa y §2/§5), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - apps/web/src/routes/admin/(session)/(panel)/(gated)/medios/**
  - apps/web/src/lib/components/admin/media-library/**
  - packages/shared/src/ui-text/media-library.ts
  - `apps/web/e2e/t24-*.e2e.ts`
  - `apps/web/e2e/shots/t24.shots.ts`
  - `specs/004-frontend-mvp/evidence/T24/**`
  - `specs/004-frontend-mvp/checkpoints/T24.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T24`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T24 pnpm --filter @fo/web test:e2e t24- && scripts/frontend/screenshots.sh T24 && scripts/frontend/screenshots.sh T24 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T24.md`
  - `FO_TASK=T24 pnpm --filter @fo/web test:e2e --workers=2` (suite completa, una vez al final; con 2 workers para no saturar la máquina, que comparte con otros dos workers) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T24.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T24 — P-08 Biblioteca de medios
- **Objetivo:** buscar, describir y limpiar imágenes.
- **Rama:** `feat/004-t24-media-library` · **Tanda:** 6 · **Tamaño:** M · **Puerto:** 5224 (`preview` 5424)
- **Depende de:** T08, T11
- **Inventario:** P-08
- **Criterios:** CA-10, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/(gated)/medios/**`, `apps/web/src/lib/components/admin/media-library/**`, `packages/shared/src/ui-text/media-library.ts`.
- **Entregable:**
  - Rejilla con búsqueda, detalle con usos y enlaces, copiar URL, subir y eliminar (admin, sin usos).
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con datos, carga, vacío, búsqueda vacía, detalle, en uso, aviso editor y admin, eliminar, subida con 413 y 415.
- **Verificación:** VB con `t24`/`T24`.
- **Riesgos:** Usos `settings_*` sin enlace para el editor.
- **Contrato de enlace (coordinador, 2026-12-03):** `/admin/medios?media={id}` abre el detalle de ese medio. Si no existe, muestra el aviso de 404 y deja la rejilla usable. Lo usa «Ver elemento» de T28.

## Criterios de aceptación (texto de spec.md)

- **CA-10 (P-08 · T24)** — Biblioteca: búsqueda, rejilla, detalle (hoja en móvil), alt y crédito, usos con enlaces, copiar URL, aviso de contenido por actualizar (editor y admin), eliminar solo admin y solo sin usos, 413/415 por archivo, insignia «Sin texto alternativo». · Verificación: VB con `t24`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- **Rejilla, no tabla** (miniaturas): 2–3 columnas a 375, más en escritorio, proporción reservada. Si `data-table` (T08) no admite rejilla, construye la tuya en `media-library/` reutilizando `normalizePagination` de `data-table/pagination.ts` y el mismo manejo de `q`, `page` y `pageSize` en la URL (`replaceState` y corrección de valores inválidos). Anota la decisión.
- **Reutiliza sin modificar:** `admin/media/uploader.svelte` (T11, subida múltiple con compresión y error por foto, 413/415 con «Reintentar»), `admin/media-picker/media-edit.svelte` (alt y crédito, `EDIT_CONFLICT`) y `stale-notice.svelte` (aviso de contenido por actualizar con «Actualizar notas» y, solo admin, «Actualizar textos del sitio»), `admin/dialogs/destructive-dialog`, `admin/base/**` (insignia «Sin texto alternativo» con `status-badge` o equivalente de T04), `admin/toaster`, `ui/**`, `$lib/format` (tamaño, fecha), `$lib/api-client`.
- **Contrato (P-08 entera):**
  - Clic en una miniatura → detalle (panel lateral en escritorio, hoja a pantalla completa en móvil) con imagen, datos (`originalName`, tipo, dimensiones, tamaño, fecha; nunca `r2Key`), edición de alt y crédito, usos (`GET …/usage`) y «Copiar URL» (`url`, con confirmación accesible).
  - **Enlace directo:** `/admin/medios?media={id}` abre el detalle de ese medio (`GET /api/admin/media/:id`); si no existe, aviso de 404 y rejilla usable. Lo usa «Ver elemento» de T28. Cerrar el detalle quita `media` de la URL.
  - Usos con enlace: `post_*` → `/admin/notas/{id}`, `album_*` → `/admin/galeria/{id}`, `settings_*` → `/admin/sitio` **solo para el admin**; el editor los ve como texto sin enlace (riesgo de la tarjeta).
  - «Eliminar» (admin): primero `GET …/usage`; con usos, lista y botón deshabilitado con explicación visible; sin usos, diálogo destructivo con `originalName` → `DELETE` → toast «Imagen eliminada.», recarga y retroceso de página si queda vacía. `MEDIA_IN_USE` (carrera) muestra la lista de `details`.
  - Errores del inventario P-08 con request-id; `EDIT_CONFLICT` en `PATCH` recarga el detalle.
  - Vacío: «Aún no hay imágenes. Sube la primera.»; vacío de búsqueda: «No encontramos imágenes con ese texto.» con «Limpiar búsqueda».
- **Móvil (375):** sin desborde (con prueba), objetivos ≥ 44 px medidos, filtros plegables, nada que salte al cargar o recargar (al cambiar de página o filtro, conserva lo visible con `aria-busy` en lugar de volver a esqueletos), errores con icono.
- **Paginación:** la de `data-table` tal como quedó tras T43 (rango a la izquierda y controles a la derecha en escritorio; en móvil, «Anterior» y «Siguiente» juntos en una fila). Oculta con `total === 0` o en error.
- **E2E:** con el servidor real y la semilla, y con `page.route` para carga, vacío, vacío con filtros, error y cada código de error del inventario; deja los datos como estaban; `{ timeout: 30_000 }` tras cada navegación; **acota cada localizador** a su región, diálogo, hoja o listbox, sin `.first()`/`.last()` de orden.
- Textos en el módulo `ui-text` de la tarea. Ningún texto de UI en los componentes.
- Puerto 5224 (preview 5424) con `scripts/frontend/dev.sh T24`; ciérralo al terminar. Capturas con `captureShot` de todos los estados de **Evidencia** en 375 y 1280. **Mira cada captura** antes de entregar (portadas e imágenes cargadas antes de capturar).
- **Trabaja por bloques con commit y no pares entre ellos.** **No envíes avisos intermedios:** avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas (heredoc entre comillas, `<<'EOF'`); `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**`, el resto de `packages/shared/**` y los componentes de otras tareas. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars`, cookies ni contraseñas.
- Al terminar o bloquearte: `hc send t6g "T24 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T24.md"`.

## Aclaración del coordinador (2026-12-03, tras el bloqueo de 12:59)

- El request-id se exige en los errores de las peticiones que hace T24 (listado, detalle con usos, eliminar, recargas). Los errores de subida (413/415/429) y de edición de alt los presentan `uploader.svelte` y `media-edit.svelte` (T11/T12) tal como están: se aceptan sin request-id. No modifiques esos componentes; si su presentación de errores tiene un defecto, anótalo en el checkpoint como propuesta para una tarea de corrección.
