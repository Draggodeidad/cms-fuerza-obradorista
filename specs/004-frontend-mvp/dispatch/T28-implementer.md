# Encargo T28 — implementer

- Feature: 004-frontend-mvp
- ID: T28 (P-13 Bitácora)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `da78ec0`
- Rama: `feat/004-t28-audit`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T28`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T28 (abajo), `docs/constitution.md`, `docs/adr/0024*.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/audit.md`, `docs/api/users.md`, `packages/shared/src/schemas/audit.ts`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (P-13 completa y §3 gates), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `MEMORY.md` (sección «Frontend 004»).
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/bitacora/**` (hoy es la página provisional de T05)
  - `apps/web/src/lib/components/admin/audit/**`
  - `packages/shared/src/ui-text/audit.ts`
  - `apps/web/e2e/t28-*.e2e.ts`
  - `apps/web/e2e/shots/t28.shots.ts`
  - `specs/004-frontend-mvp/evidence/T28/**`
  - `specs/004-frontend-mvp/checkpoints/T28.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T28`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T28 pnpm --filter @fo/web test:e2e t28- && scripts/frontend/screenshots.sh T28 && scripts/frontend/screenshots.sh T28 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T28.md`
  - `FO_TASK=T28 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T28.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T28 — P-13 Bitácora
- **Objetivo:** saber quién hizo qué y cuándo.
- **Rama:** `feat/004-t28-audit` · **Tanda:** 5 · **Tamaño:** M · **Puerto:** 5228 (`preview` 5428)
- **Depende de:** T08
- **Inventario:** P-13
- **Criterios:** CA-15, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/bitacora/**`, `apps/web/src/lib/components/admin/audit/**`, `packages/shared/src/ui-text/audit.ts`.
- **Entregable:**
  - Filtros (usuario, acción, entidad, fechas), detalle de `metadata` traducido, enlaces y filtros rápidos.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con datos, carga, vacío, error, rango invertido, detalle, móvil con filtros, sin permiso.
- **Verificación:** VB con `t28`/`T28`.
- **Riesgos:** Zona horaria y `.000Z`; entidades borradas.


## Criterios de aceptación (texto de spec.md)

- **CA-15 (P-13 · T28)** — Bitácora: filtros en la URL, fechas en hora de Ciudad de México convertidas a UTC `.000Z`, detalle de `metadata` traducido, «Ver elemento» y filtros rápidos; sin permiso para editor. · Verificación: VB con `t28`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- **Reutiliza sin modificar:**
  - `admin/data-table/data-table.svelte` (T08): lee su cabecera. Ya trae un ejemplo tipo bitácora en `/dev/ui` (`t08-…svelte`, snippets `auditFrom`/`auditTo`): parte de ahí.
    - Sin búsqueda (`search: false`): la API no tiene texto libre.
    - Filtros `action` y `entityType` (opciones con nombres en español), `userId` (opciones de `GET /api/admin/users?q=…`, por nombre o correo), `entityId` (lo fija el filtro rápido) y `from`/`to` con fechas.
    - `page` y `pageSize` en la URL; sin orden (fijo `createdAt` desc).
  - Fechas: `$lib/format` (T08 ya usa `eventDateToUtc`/`utcToLocal` o equivalentes; reutiliza lo que exista). Un día elegido en hora de Ciudad de México se convierte a UTC con `.000Z` (desde las 00:00:00.000, hasta las 23:59:59.999).
  - `admin/base/**` (T04), `admin/dialogs/**` (T09), `ui/**` (T01). El gate de solo admin ya lo pone `(solo-admin)/+layout.svelte` (T05): no lo dupliques; la E2E comprueba que el editor ve «Solo un administrador puede ver la bitácora.» o el texto de T05, y anótalo.
- **Filas:** fecha y hora local, acción con icono y nombre, actor (`userEmail`; «Sistema» o el texto del inventario si viene `null`), entidad y `summary`. Fila expandible (botón con `aria-expanded` y `aria-controls`) con IP y `metadata` traducida:
  - `role_change` → `{ from, to }` con los nombres de rol;
  - `update` → `{ fields: [...] }` como lista de campos en español;
  - `metadata.change`: `content_rerendered` y `order` con los textos del inventario;
  - cualquier otra clave, como pares clave-valor legibles (sin `JSON.stringify` crudo y sin `{@html}`).
- **Acciones en el detalle:** «Ver elemento» con las rutas del inventario (post, album, media, user; sin enlace para otros tipos), «Filtrar por este usuario» y «Filtrar por este elemento».
- **Errores:** `VALIDATION_ERROR` por rango invertido o fecha mal formada marca el campo `to` (o el que venga en `details`) con `aria-invalid` y su mensaje; además, valida el rango en cliente antes de pedir. 403 `FORBIDDEN` → estado sin permiso. Request-id visible en errores (lee `x-request-id`, como T18).
- **Móvil (375):** lista cronológica (fecha, acción con icono, actor, resumen); filtros en la hoja inferior de T08; IP y metadatos solo en el detalle. Sin desborde horizontal (con prueba); objetivos ≥ 44 px medidos.
- **E2E:**
  - con el servidor real y los datos de la semilla como admin, que ya generan registros (login, creación de contenido);
  - con `page.route` para carga, vacío, error, rango invertido (400 en `to`), 403 y un `metadata` de cada forma;
  - el editor no ve la bitácora;
  - espera `{ timeout: 30_000 }` tras cada navegación;
  - **acota cada localizador** a la región de la tabla, al diálogo, a la hoja o al listbox abierto, sin `.first()`/`.last()` que dependan del orden.
- Textos de UI en `packages/shared/src/ui-text/audit.ts` (nombres de acción y entidad, textos del inventario); ninguno en el componente.
- Puerto 5228 (preview 5428) con `scripts/frontend/dev.sh T28`; ciérralo al terminar. Capturas con `captureShot` de todos los estados de **Evidencia** en 375 y 1280. **Mira cada captura** antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos.** Avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas; `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**` y el resto de `packages/shared/**`. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T28 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T28.md"`.
