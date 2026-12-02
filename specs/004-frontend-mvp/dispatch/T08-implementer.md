# Encargo T08 — implementer

- Feature: 004-frontend-mvp
- ID: T08 (Tabla con filtros y paginación)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `a23c748`
- Rama: `feat/004-t08-data-table`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T08`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T08 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/**`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (C-11 completa y las fichas que la usan (P-03, P-07, P-08, P-11, P-13) para sus columnas y filtros), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/lib/components/admin/data-table/**`
  - `packages/shared/src/ui-text/data-table.ts`
  - `apps/web/e2e/t08-*.e2e.ts`
  - `apps/web/e2e/shots/t08.shots.ts`
  - `apps/web/src/routes/dev/ui/sections/t08-*.svelte`
  - `specs/004-frontend-mvp/evidence/T08/**`
  - `specs/004-frontend-mvp/checkpoints/T08.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T08`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T08 pnpm --filter @fo/web test:e2e t08- && scripts/frontend/screenshots.sh T08 && scripts/frontend/screenshots.sh T08 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T08.md`
  - `FO_TASK=T08 pnpm --filter @fo/web test:e2e` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T08.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T08 — Tabla con filtros y paginación
- **Objetivo:** listados consistentes y compartibles por URL.
- **Rama:** `feat/004-t08-data-table` · **Tanda:** 4 · **Tamaño:** M · **Puerto:** 5208 (`preview` 5408)
- **Depende de:** T05
- **Inventario:** C-11
- **Criterios:** CA-35, CA-56, CA-57
- **Alcance:** `apps/web/src/lib/components/admin/data-table/**`, `packages/shared/src/ui-text/data-table.ts`.
- **Entregable:**
  - Tabla genérica con columnas, búsqueda con retardo, filtros, orden de la API, paginación `page`/`pageSize` ≤ 50 en la URL, «Mostrando 1–20 de 134», vacío con y sin filtros, esqueleto y error.
  - Tarjetas y «Filtros (n)» en hoja en móvil; menú «⋯» por fila.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con datos, carga, vacío, vacío con filtros, error, móvil con filtros abiertos.
- **Verificación:** VB con `t08`/`T08`.
- **Riesgos:** Atrás/adelante del navegador; anunciar resultados con `aria-live`.

## Criterios de aceptación (texto de spec.md)

- **CA-35 (C-11 · T08)** — Tabla con filtros y paginación en URL, vacío con y sin filtros, «Mostrando 1–20 de 134» y tarjetas en móvil. · Verificación: VB con `t08`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- Componente genérico (tipado por fila) con columnas por `snippet`; la pantalla consumidora decide columnas, filtros y acciones. Documenta las props en la cabecera.
- Estado en la URL (`page`, `pageSize` ≤ 50, búsqueda y filtros): `goto` con `replaceState` para la búsqueda con retardo y `keepFocus`; atrás y adelante restauran el estado (E2E). La paginación la hace la API y el orden es el fijo de cada endpoint (sin parámetro de orden): el componente no ordena en cliente ni ofrece encabezados ordenables. (Corregido por el coordinador el 2026-12-02: el encargo original pedía orden en la URL por error; CA-35 y C-11 no lo incluyen.)
- «Mostrando 1–20 de 134» anunciado con `aria-live="polite"` al cambiar resultados (sin repetir en cada tecla). Vacío con y sin filtros («Quitar filtros»), esqueleto con proporción reservada (sin saltos), error con «Reintentar» y request-id.
- Móvil: tarjetas en vez de tabla, «Filtros (n)» en una hoja (`ui/sheet`) con foco devuelto, menú «⋯» por fila (`ui/dropdown-menu`) con nombre accesible que incluye el título de la fila. Sin desborde horizontal a 375.
- E2E por la sección de `/dev/ui` con datos simulados de 134 filas: espera `{ timeout: 30_000 }` tras cada navegación (Vite compila en frío; lo vimos en T04, T13 y T05).
- Reutiliza `ui/**` (T01), `admin/base/**` (T04) y lo de T03 sin modificarlos. Textos en el módulo `ui-text` de la tarea; los de demostración, en una exportación aparte que solo importa la sección de `/dev/ui`. Ningún texto de UI en el componente.
- Sin desborde horizontal a 375 (`scrollWidth` ≤ `clientWidth`, con prueba); objetivos ≥ 44 px medidos con desplazamiento; separación `gap-*` entre contenido y botones; nada que aparezca (carga, error) desplaza lo que el usuario está tocando; estados de error con icono.
- Puerto 5208 (preview 5408) con `scripts/frontend/dev.sh T08`; ciérralo al terminar. Capturas con `captureShot`. **Mira cada captura** en 375 y 1280 antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos.** Avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas; `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**` y el resto de `packages/shared/**`. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T08 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T08.md"`.
