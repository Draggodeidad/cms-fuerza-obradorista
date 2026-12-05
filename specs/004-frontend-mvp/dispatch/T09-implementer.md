# Encargo T09 — implementer

- Feature: 004-frontend-mvp
- ID: T09 (Diálogos, protección de cambios y sesión expirada)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `29d2f2c`
- Rama: `feat/004-t09-dialogs`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T09`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T09 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/**`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (C-09, C-10, C-16, C-17, C-18 y A-07 completas; secciones normativas de diálogos, sesión y errores), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/lib/components/admin/dialogs/**`
  - `apps/web/src/lib/drafts/**`
  - `packages/shared/src/ui-text/dialogs.ts`
  - `apps/web/e2e/t09-*.e2e.ts`
  - `apps/web/e2e/shots/t09.shots.ts`
  - `apps/web/src/routes/dev/ui/sections/t09-*.svelte`
  - `specs/004-frontend-mvp/evidence/T09/**`
  - `specs/004-frontend-mvp/checkpoints/T09.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T09`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T09 pnpm --filter @fo/web test:e2e t09- && scripts/frontend/screenshots.sh T09 && scripts/frontend/screenshots.sh T09 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T09.md`
  - `FO_TASK=T09 pnpm --filter @fo/web test:e2e` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T09.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T09 — Diálogos, protección de cambios y sesión expirada
- **Objetivo:** que nadie pierda trabajo ni borre por error.
- **Rama:** `feat/004-t09-dialogs` · **Tanda:** 4 · **Tamaño:** M · **Puerto:** 5209 (`preview` 5409)
- **Depende de:** T05
- **Inventario:** C-09, C-10, C-16, C-17, C-18, A-07
- **Criterios:** CA-36, CA-56, CA-57
- **Alcance:** `apps/web/src/lib/components/admin/dialogs/**`, `apps/web/src/lib/drafts/**`, `packages/shared/src/ui-text/dialogs.ts`.
- **Entregable:**
  - Confirmación simple; destructiva con nombre exacto; conflicto (Recargar / Copiar mis cambios); sesión expirada (plan §Sesión).
  - `unsavedGuard` (`beforeunload` + `beforeNavigate`) y barra «Tienes cambios sin guardar».
  - `drafts`: respaldo en `localStorage` por clave y usuario, con caducidad, cuota llena y «Recuperar la versión local».
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** cada diálogo (375 y 1280), destructivo activo e inactivo, sesión expirada, barra de cambios.
- **Verificación:** VB con `t09`/`T09`.
- **Riesgos:** Foco atrapado y devuelto; respaldo sin datos personales; pestañas simultáneas.

## Criterios de aceptación (texto de spec.md)

- **CA-36 (C-09, C-10, C-16, C-17, C-18, A-07 · T09)** — Diálogos, aviso de cambios (`beforeunload` y navegación interna), respaldo local y sesión expirada con login sin perder el formulario. · Verificación: VB con `t09`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- Diálogos sobre `ui/alert-dialog` y `ui/dialog` (T01) sin modificarlos: foco atrapado al abrir y devuelto al disparador al cerrar, `Escape`, sin desborde horizontal a 375 (el bloqueo de scroll de Bits UI toma un desborde por barra y descoloca el contenido: MEMORY.md 2026-12-01).
- Destructivo: el botón se activa solo con el nombre exacto (sin recortar ni ignorar mayúsculas; dilo en la ayuda) y se anuncia el cambio. Conflicto: «Recargar» y «Copiar mis cambios» (portapapeles con alternativa si falla).
- Sesión expirada (A-07), tal como dice plan §Sesión y gates: lo abren los formularios con cambios cuando `callAuth`/`mapFailure` devuelven `session-expired` (T10 ya expone `onsessionexpired`). El diálogo abre `/admin/login` en una **pestaña nueva**; al volver el foco relee la sesión y, si es válida, se cierra y deja reintentar sin perder el formulario (por eso T09 no depende de T15). Guarda además el borrador con `drafts` al abrirse, por si el usuario cierra la pestaña. Sin cambios en el formulario, el consumidor hace `goto` al login (no es parte del diálogo). Documenta en la cabecera cómo lo usa un formulario.
- `unsavedGuard`: `beforeunload` y `beforeNavigate` de `$app/navigation` (el panel es CSR); se desactiva tras guardar; barra «Tienes cambios sin guardar» que no tapa la acción principal en móvil (la de T05).
- `drafts`: `localStorage` por clave de recurso **y** id de usuario, con caducidad, `QuotaExceededError` atrapado (aviso, no rompe el formulario), sin datos personales más allá del contenido, y evento `storage` para pestañas simultáneas. Vitest con jsdom para caducidad, cuota y claves; E2E para «Recuperar la versión local».
- E2E por la sección de `/dev/ui`: espera `{ timeout: 30_000 }` tras cada navegación (Vite compila en frío; lo vimos en T04, T13 y T05).
- Reutiliza `ui/**` (T01), `admin/base/**` (T04) y lo de T03 sin modificarlos. Textos en el módulo `ui-text` de la tarea; los de demostración, en una exportación aparte que solo importa la sección de `/dev/ui`. Ningún texto de UI en el componente.
- Sin desborde horizontal a 375 (`scrollWidth` ≤ `clientWidth`, con prueba); objetivos ≥ 44 px medidos con desplazamiento; separación `gap-*` entre contenido y botones; nada que aparezca (carga, error) desplaza lo que el usuario está tocando; estados de error con icono.
- Puerto 5209 (preview 5409) con `scripts/frontend/dev.sh T09`; ciérralo al terminar. Capturas con `captureShot`. **Mira cada captura** en 375 y 1280 antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos.** Avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas; `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**` y el resto de `packages/shared/**`. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T09 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T09.md"`.
