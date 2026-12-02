# Encargo T11 — implementer

- Feature: 004-frontend-mvp
- ID: T11 (Selector de imagen, texto alternativo y contenido por actualizar)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `BASE_AL_DESPACHAR`
- Rama: `feat/004-t11-media-picker`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T11`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T11 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/**`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (§2 Componentes compartidos: «Selector de imagen (una)», «Selector de imagen múltiple», «Edición de texto alternativo y crédito» y «Aviso de contenido por actualizar»; P-04, P-07, P-08 y P-10 donde los usan), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/lib/components/admin/media-picker/**`
  - `packages/shared/src/ui-text/media.ts`
  - `apps/web/e2e/t11-*.e2e.ts`
  - `apps/web/e2e/shots/t11.shots.ts`
  - `apps/web/src/routes/dev/ui/sections/t11-*.svelte`
  - `specs/004-frontend-mvp/evidence/T11/**`
  - `specs/004-frontend-mvp/checkpoints/T11.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T11`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T11 pnpm --filter @fo/web test:e2e t11- && scripts/frontend/screenshots.sh T11 && scripts/frontend/screenshots.sh T11 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T11.md`
  - `FO_TASK=T11 pnpm --filter @fo/web test:e2e` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T11.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T11 — Selector de imagen, texto alternativo y contenido por actualizar
- **Objetivo:** elegir una imagen y describirla sin salir de la tarea.
- **Rama:** `feat/004-t11-media-picker` · **Tanda:** 5 · **Tamaño:** M · **Puerto:** 5211 (`preview` 5411)
- **Depende de:** T09, T10
- **Inventario:** C-01, C-02, C-04, C-05
- **Criterios:** CA-38, CA-56, CA-57
- **Alcance:** `apps/web/src/lib/components/admin/media-picker/**`, `packages/shared/src/ui-text/media.ts`.
- **Entregable:**
  - Diálogo con «Biblioteca» y «Subir nueva», búsqueda y paginación, una o varias, excluidas; pantalla completa en móvil.
  - Edición de alt (≤ 1000) y crédito (≤ 500 o `null`) con `EDIT_CONFLICT`; alt obligatorio al elegir portada.
  - Aviso `staleContent` con «Actualizar notas», «Actualizar textos del sitio» (admin) y `skipped`.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** biblioteca, vacío, búsqueda vacía, subir, múltiple, edición de alt, aviso editor y admin.
- **Verificación:** VB con `t11`/`T11`.
- **Riesgos:** Foco en rejilla; `mediaIds` ya presentes; re-render parcial.

## Criterios de aceptación (texto de spec.md)

- **CA-38 (C-01, C-02, C-04, C-05 · T11)** — Selector con «Biblioteca» y «Subir nueva», una y varias, alt obligatorio; edición de alt y crédito; aviso de contenido por actualizar con sus dos re-render y el caso del editor. · Verificación: VB con `t11`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- Reutiliza sin modificarlos el uploader de T10 (`$lib/components/admin/media/uploader.svelte`, con `onbatchend` que trae `unconfirmed`), los diálogos de T09 (`$lib/components/admin/dialogs/**`, incluido `conflict-dialog` con `message` para `EDIT_CONFLICT` y `session-expired-dialog` para A-07), `ui/**` (T01) y `admin/base/**` (T04). Documenta en la cabecera de cada componente sus props y cómo lo usan T12, T20, T23, T24 y T26.
- Selector (`ui/dialog`; pantalla completa a 375): pestañas «Biblioteca» y «Subir nueva». Biblioteca con `GET /api/admin/media?q&page&pageSize`, búsqueda con retardo y paginación, rejilla con miniaturas de proporción reservada, foco por teclado en la rejilla (flechas o tabulación, sin trampas) y selección anunciada. Modo una o varias; `exclude` (ids ya presentes, p. ej. las fotos del álbum) se muestran marcadas y no seleccionables. Vacío, búsqueda sin resultados, carga y error con «Reintentar». Las imágenes recién subidas quedan seleccionadas.
- Alt y crédito: `PATCH /api/admin/media/:id` con `altText` ≤ 1000 y `credit` ≤ 500 o `null` (al menos un campo), contador, `EDIT_CONFLICT` con el diálogo de conflicto de T09 y el `message` del servidor. Alt obligatorio cuando el consumidor pide portada (`requireAlt`): no deja confirmar sin alt y lo explica.
- Aviso `staleContent` (lo devuelve el PATCH): lista notas publicadas y textos del sitio con enlace. «Actualizar notas» → `POST /api/admin/posts/rerender` `{ ids }` (editor) y muestra `updated`/`skipped`; «Actualizar textos del sitio» solo para admin (endpoint en `docs/api/settings.md`). Lee `docs/api/media.md`, `docs/api/posts.md` y `docs/api/content.md` §alt antes de escribir.
- Textos en `packages/shared/src/ui-text/media.ts` (ya lo usa T10: añade, no renombres claves existentes). Demostración en `/dev/ui` con datos simulados por `page.route`.
- E2E por la sección de `/dev/ui`: espera `{ timeout: 30_000 }` tras cada navegación (Vite compila en frío; lo vimos en T04, T13 y T05).
- Reutiliza `ui/**` (T01), `admin/base/**` (T04) y lo de T03 sin modificarlos. Textos en el módulo `ui-text` de la tarea; los de demostración, en una exportación aparte que solo importa la sección de `/dev/ui`. Ningún texto de UI en el componente.
- Sin desborde horizontal a 375 (`scrollWidth` ≤ `clientWidth`, con prueba); objetivos ≥ 44 px medidos con desplazamiento; separación `gap-*` entre contenido y botones; nada que aparezca (carga, error) desplaza lo que el usuario está tocando; estados de error con icono.
- Puerto 5211 (preview 5411) con `scripts/frontend/dev.sh T11`; ciérralo al terminar. Capturas con `captureShot`. **Mira cada captura** en 375 y 1280 antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos.** Avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas; `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**` y el resto de `packages/shared/**`. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T11 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T11.md"`.
