# Encargo T19 — implementer

- Feature: 004-frontend-mvp
- ID: T19 (P-03 Listado de notas)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `78a3763`
- Rama: `feat/004-t19-posts-list`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T19`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T19 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/posts.md` (incluye categorías), `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (P-03 completa y §3 gates); componentes C-11, C-14 y C-15 en `spec.md` y `plan.md` (tabla de componentes), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `MEMORY.md` (sección «Frontend 004»).
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/routes/admin/(session)/(panel)/(gated)/notas/+page.*` (solo el listado; `notas/[id]` y `notas/nueva` son de T20)
  - `apps/web/src/lib/components/admin/posts-list/**`
  - `packages/shared/src/ui-text/posts-list.ts`
  - `apps/web/e2e/t19-*.e2e.ts`
  - `apps/web/e2e/shots/t19.shots.ts`
  - `specs/004-frontend-mvp/evidence/T19/**`
  - `specs/004-frontend-mvp/checkpoints/T19.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T19`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T19 pnpm --filter @fo/web test:e2e t19- && scripts/frontend/screenshots.sh T19 && scripts/frontend/screenshots.sh T19 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T19.md`
  - `FO_TASK=T19 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T19.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T19 — P-03 Listado de notas
- **Objetivo:** encontrar una nota y cambiar su estado.
- **Rama:** `feat/004-t19-posts-list` · **Tanda:** 6 · **Tamaño:** M · **Puerto:** 5219 (`preview` 5419)
- **Depende de:** T08, T14
- **Inventario:** P-03
- **Criterios:** CA-5, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/(gated)/notas/+page.*`, `apps/web/src/lib/components/admin/posts-list/**`, `packages/shared/src/ui-text/posts-list.ts`.
- **Entregable:**
  - Pantalla con C-11, C-14 y C-15, filtros en URL y acciones por rol.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con datos (editor y admin), carga, vacío, vacío con filtros, error, menú «⋯», archivar, eliminar, requisitos.
- **Verificación:** VB con `t19`/`T19`.
- **Riesgos:** `category` es ID, no slug; recargar tras `INVALID_TRANSITION`.


## Criterios de aceptación (texto de spec.md)

- **CA-5 (P-03 · T19)** — Listado de notas con `q`, `status`, `category` (ID) y `page` en la URL; transiciones según estado; archivar con nombre; eliminar solo admin; `PUBLISH_REQUIREMENTS` lleva al editor con los faltantes; en móvil, tarjetas, «Filtros (n)» y menú «⋯». Un editor no ve «Eliminar definitivamente». · Verificación: VB con `t19`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- **Reutiliza sin modificar:**
  - `admin/data-table/data-table.svelte` (T08): lee su cabecera. Filtros `status` (opciones) y `category` (opciones de `GET /api/admin/categories`, valor = **ID** como `cat_noticia`, nunca slug), búsqueda `q`, `page` y `pageSize` en la URL; sin orden en la URL (el de la API es fijo). Vacío sin filtros y con filtros con los textos de P-03 y «Limpiar filtros».
  - `admin/base/status-badge`, `error-notice`, `empty-state` (T04); `admin/dialogs/confirm-dialog`, `destructive-dialog` y `conflict-dialog` (T09); `admin/toaster` (T03).
  - C-14 es `admin/editorial/transitions.svelte` (T14) y C-15 su panel de requisitos (`requirements.svelte`). Lee su cabecera y su API (`transition`, `onrequirements`, `onreload`). Si la barra encaja en la fila o en la tarjeta móvil, úsala; si en un menú «⋯» no encaja, reproduce **la misma** tabla de transiciones con los mismos diálogos de T09 y anota el motivo en el checkpoint. Las transiciones válidas por estado: `draft` → publicar, archivar; `published` → despublicar, archivar; `archived` → restaurar. El menú «⋯» de cada fila muestra solo esas, más «Editar» y, **solo para admin** (`page.data.user.role === 'admin'` del layout del panel), «Eliminar definitivamente».
- **Acciones** (P-03): publicar sin confirmación; despublicar con confirmación simple; archivar con **confirmación que nombra la nota**; restaurar sin confirmación; eliminar con diálogo destructivo con el título, `DELETE` 204 y recarga de la página actual (si queda vacía y no es la primera, ir a la anterior). Toast con los textos de P-03. Estado ocupado por fila sin doble envío. Errores: `NOT_FOUND` e `INVALID_TRANSITION` muestran el mensaje y **recargan la lista**; `VALIDATION_ERROR` de un filtro lo limpia y avisa; request-id visible en los errores (como hace T18: lee `x-request-id`).
- **`PUBLISH_REQUIREMENTS`** lleva al editor de la nota con los faltantes. T20 aún no existe, así que defines el contrato: crea `apps/web/src/lib/components/admin/posts-list/publish-handoff.ts` con `savePublishMissing(id, missing)` y `takePublishMissing(id)` (lectura única en `sessionStorage`, tipado con el `Missing` de T14, tolerante a datos corruptos y sin `sessionStorage`), con Vitest. Guarda y navega a `/admin/notas/{id}`. Documenta en la cabecera que T20 llama a `takePublishMissing` al cargar y muestra el panel de requisitos de T14. Hoy la ruta de destino es la provisional: el E2E comprueba la navegación y lo guardado, no el panel.
- **Filas:** miniatura (`cover.thumbUrl`, proporción reservada, sin miniatura con marcador neutro), título (o «Sin título»), badge de estado, categoría, destacada (icono con nombre accesible), autor y fecha de actualización relativa con `$lib/format`. La fila o el título enlaza a `/admin/notas/{id}` con nombre accesible que incluye el título. «Nueva nota» en el encabezado de la página → `/admin/notas/nueva`.
- **Móvil (375):** tarjetas con miniatura, título, badges de estado y categoría y fecha; «Filtros (n)» y menú «⋯» (los da T08). Sin desborde horizontal (`scrollWidth` ≤ `clientWidth`, con prueba); objetivos ≥ 44 px medidos; nada que aparezca desplaza lo que el usuario está tocando.
- 401 → login con `redirectTo` seguro; 403 de gates → lógica existente de T03 (`call`/`mapFailure`), sin reimplementarla.
- **E2E** con el servidor real y los datos de la semilla (editor y admin), y con `page.route` para carga, vacío, error, `PUBLISH_REQUIREMENTS`, `INVALID_TRANSITION` y `NOT_FOUND`. Cada transición real comprueba el cambio de badge y el toast; deja los datos como estaban (o usa notas propias que creas y borras como admin). Espera `{ timeout: 30_000 }` tras cada navegación (Vite compila en frío). **Acota cada localizador** a la región de la tabla, al diálogo, al menú o al listbox abierto; sin `.first()`/`.last()` que dependan del orden de la página. Prueba que el editor no ve «Eliminar definitivamente».
- Textos de UI en `packages/shared/src/ui-text/posts-list.ts`; ninguno en el componente.
- Puerto 5219 (preview 5419) con `scripts/frontend/dev.sh T19`; ciérralo al terminar. Capturas con `captureShot` de todos los estados de **Evidencia** en 375 y 1280. **Mira cada captura** antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos.** Avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas; `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**` y el resto de `packages/shared/**`. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T19 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T19.md"`.
