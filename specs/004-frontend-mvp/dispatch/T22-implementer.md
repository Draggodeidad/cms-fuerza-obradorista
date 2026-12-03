# Encargo T22 — implementer

- Feature: 004-frontend-mvp
- ID: T22 (P-06 Listado de álbumes)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `84549b2`
- Rama: `feat/004-t22-albums-list`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T22`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T22 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/albums.md`, `packages/shared/src/schemas/albums.ts`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (P-06 completa y §3 gates), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `MEMORY.md` (sección «Frontend 004»). Como referencia de una pantalla ya aprobada del mismo tipo: `routes/admin/(session)/(panel)/(gated)/notas/+page.svelte` (T19) y sus revisiones `specs/004-frontend-mvp/checkpoints/T19-review.md`.
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/routes/admin/(session)/(panel)/(gated)/galeria/+page.*` (solo el listado; `galeria/[id]` es de T23)
  - `apps/web/src/lib/components/admin/albums-list/**`
  - `packages/shared/src/ui-text/albums-list.ts`
  - `apps/web/e2e/t22-*.e2e.ts`, `apps/web/e2e/shots/t22.shots.ts`
  - `specs/004-frontend-mvp/evidence/T22/**`, `specs/004-frontend-mvp/checkpoints/T22.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T22`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T22 pnpm --filter @fo/web test:e2e t22- && scripts/frontend/screenshots.sh T22 && scripts/frontend/screenshots.sh T22 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T22.md`
  - `FO_TASK=T22 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T22.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T22 — P-06 Listado de álbumes
- **Objetivo:** encontrar o crear un álbum.
- **Rama:** `feat/004-t22-albums-list` · **Tanda:** 6 · **Tamaño:** M · **Puerto:** 5222 (`preview` 5422)
- **Depende de:** T08, T14
- **Inventario:** P-06
- **Criterios:** CA-8, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/(gated)/galeria/+page.*`, `apps/web/src/lib/components/admin/albums-list/**`, `packages/shared/src/ui-text/albums-list.ts`.
- **Entregable:**
  - Rejilla con filtros en URL, diálogo «Nuevo álbum», transiciones y eliminar.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con datos, carga, vacío, vacío con filtros, error, nuevo álbum, archivar, eliminar.
- **Verificación:** VB con `t22`/`T22`.
- **Riesgos:** No enviar `coverMediaId` al crear.


## Criterios de aceptación (texto de spec.md)

- **CA-8 (P-06 · T22)** — Listado de álbumes: tarjetas 16:9, filtros en URL, crear con título, transiciones y eliminar (admin). Sin número de fotos (S-39). · Verificación: VB con `t22`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- **Rejilla, no tabla.** CA-8 pide tarjetas 16:9 (1 columna a 375, más en escritorio).
  - Si `admin/data-table/data-table.svelte` (T08) no admite una presentación en rejilla, no lo modifiques: construye la rejilla en `albums-list/` y reutiliza su lógica pública: `normalizePagination` de `data-table/pagination.ts`, el mismo manejo de `q`, `status`, `page` y `pageSize` en la URL (`replaceState` y corrección de valores inválidos), y `ui/select`, `ui/input` y `ui/sheet` para los filtros plegables en móvil.
  - Si usas T08 para los controles, mejor. Anota la decisión en el checkpoint.
- **Reutiliza sin modificar:**
  - `admin/base/status-badge`, `error-notice`, `empty-state` (T04);
  - `admin/dialogs/confirm-dialog`, `destructive-dialog` (T09);
  - `admin/toaster` (T03);
  - la tabla de transiciones de `admin/editorial/transitions.svelte` (T14): usa la barra o la misma tabla en un menú «⋯», como resolvió T19;
  - `admin/posts-list/publish-handoff.ts` (T19), cuyo tipo `Missing` ya incluye `photos` y `altText`. Ante `PUBLISH_REQUIREMENTS`, `savePublishMissing(id, missing)` y navega a `/admin/galeria/{id}`; T23 lo consumirá.
- **Tarjeta:**
  - portada `cover.thumbUrl` 16:9 con proporción reservada; sin portada, marcador neutro con icono y borde, como T19;
  - título en tinta con `line-clamp-2` y el título completo en el nombre accesible;
  - badge de estado, `eventDate` y `location` como metadatos;
  - fecha de actualización relativa;
  - la tarjeta enlaza a `/admin/galeria/{id}`;
  - sin número de fotos (S-39).
- **Nuevo álbum:** diálogo con título (`z.string().trim().max(300)`). `POST` **sin `coverMediaId`**, estado ocupado sin doble envío, redirección a `/admin/galeria/{id}` y error visible con request-id.
- **Acciones:**
  - publicar, despublicar (confirmación simple), archivar (confirmación con nombre) y restaurar;
  - eliminar solo para el admin (`page.data.user.role`): destructivo con título, toast «Álbum eliminado.», recarga y retroceso de página si queda vacía;
  - errores del inventario: `INVALID_TRANSITION` y `EDIT_CONFLICT` recargan; `NOT_FOUND`;
  - request-id en errores.
- **Móvil (375):** 1 columna, filtros plegables, sin desborde (con prueba), objetivos ≥ 44 px medidos, nada que salte al cargar.
- **E2E:**
  - con el servidor real y la semilla (editor y admin);
  - con `page.route` para carga, vacío, vacío con filtros, error, `PUBLISH_REQUIREMENTS` y `INVALID_TRANSITION`;
  - transiciones reales que dejan los datos como estaban (o álbumes propios que creas y borras como admin);
  - el editor no ve «Eliminar definitivamente»;
  - espera `{ timeout: 30_000 }` tras cada navegación;
  - **acota cada localizador** a la región de la rejilla, el diálogo, el menú o el listbox, sin `.first()`/`.last()` de orden.
- Textos en `packages/shared/src/ui-text/albums-list.ts`.
- Puerto 5222 (preview 5422) con `scripts/frontend/dev.sh T22`; ciérralo al terminar. Capturas con `captureShot` de todos los estados de **Evidencia** en 375 y 1280. **Mira cada captura** antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos.** No cortes el turno hasta terminar; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Escribe el checkpoint con heredocs entre comillas (`<<'EOF'`).
- Checkpoint al iniciar y después de cada avance: añade, no reescribas; `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**`, el resto de `packages/shared/**` y los componentes de otras tareas. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T22 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T22.md"`.
