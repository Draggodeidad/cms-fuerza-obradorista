# Encargo T14 — implementer

- Feature: 004-frontend-mvp
- ID: T14 (Estado editorial: transiciones, requisitos y dirección)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `BASE_AL_DESPACHAR`
- Rama: `feat/004-t14-editorial`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T14`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T14 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/**`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (§2 Componentes compartidos (estado editorial, «Antes de publicar», campo de dirección) y P-04, P-07 en lo que toca a transiciones, requisitos y slug), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/lib/components/admin/editorial/**`
  - `packages/shared/src/ui-text/editorial.ts`
  - `apps/web/e2e/t14-*.e2e.ts`
  - `apps/web/e2e/shots/t14.shots.ts`
  - `apps/web/src/routes/dev/ui/sections/t14-*.svelte`
  - `specs/004-frontend-mvp/evidence/T14/**`
  - `specs/004-frontend-mvp/checkpoints/T14.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T14`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T14 pnpm --filter @fo/web test:e2e t14- && scripts/frontend/screenshots.sh T14 && scripts/frontend/screenshots.sh T14 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T14.md`
  - `FO_TASK=T14 pnpm --filter @fo/web test:e2e` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T14.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T14 — Estado editorial: transiciones, requisitos y dirección
- **Objetivo:** las reglas de publicación en un solo lugar.
- **Rama:** `feat/004-t14-editorial` · **Tanda:** 5 · **Tamaño:** M · **Puerto:** 5214 (`preview` 5414)
- **Depende de:** T09
- **Inventario:** C-14, C-15, C-19
- **Criterios:** CA-41, CA-56, CA-57
- **Alcance:** `apps/web/src/lib/components/admin/editorial/**`, `packages/shared/src/ui-text/editorial.ts`.
- **Entregable:**
  - Barra de transiciones por estado para notas y álbumes (confirmaciones de T09, `INVALID_TRANSITION`).
  - Panel «Antes de publicar» con `missing[]` enlazado al campo o a la imagen.
  - Campo slug con prefijo, «Generar del título», regex, `SLUG_TAKEN` y ayudas distintas para nota y álbum.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** los 3 estados para nota y álbum, requisitos con cada campo, slug con error.
- **Verificación:** VB con `t14`/`T14`.
- **Riesgos:** Género de los textos (Publicada/Publicado); doble clic.

## Criterios de aceptación (texto de spec.md)

- **CA-41 (C-14, C-15, C-19 · T14)** — Barra de transiciones por estado, panel de requisitos y campo slug con `slugify`. · Verificación: VB con `t14`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- Lee `docs/api/posts.md` y `docs/api/albums.md` (transiciones, `missing[]`, `INVALID_TRANSITION`, `SLUG_TAKEN`) y `packages/shared/src/schemas/**` (regex del slug) antes de escribir; no dupliques reglas que ya expone `@fo/shared`.
- Barra de transiciones por estado para notas y álbumes (`draft`/`published`/`archived`): solo las acciones válidas del estado actual; las que piden confirmación usan `confirm-dialog`/`destructive-dialog` de T09 sin modificarlos; `INVALID_TRANSITION` y `EDIT_CONFLICT` (diálogo de conflicto con `message`) muestran el mensaje del servidor; estado ocupado (`aria-busy`, sin doble clic). Badge con `admin/base/status-badge`.
- Panel «Antes de publicar»: `missing[]` del servidor convertido en una lista con enlace que lleva el foco al campo o a la imagen (`id` del campo que pasa el consumidor); se anuncia al aparecer; desaparece al resolverse.
- Campo de dirección (slug): prefijo visible (`/notas/` o `/galeria/`), «Generar del título», validación con la regex compartida mientras se escribe, `SLUG_TAKEN` asociado al campo con `aria-describedby`, ayudas distintas para nota y álbum, y aviso de que cambiar la dirección de algo publicado rompe enlaces.
- Componentes controlados (el consumidor hace la petición o la pasa como función): documenta props y uso por T19, T20, T22 y T23 en la cabecera. Textos en `packages/shared/src/ui-text/editorial.ts`. Demostración en `/dev/ui` con `page.route`.
- E2E por la sección de `/dev/ui`: espera `{ timeout: 30_000 }` tras cada navegación (Vite compila en frío; lo vimos en T04, T13 y T05).
- Reutiliza `ui/**` (T01), `admin/base/**` (T04) y lo de T03 sin modificarlos. Textos en el módulo `ui-text` de la tarea; los de demostración, en una exportación aparte que solo importa la sección de `/dev/ui`. Ningún texto de UI en el componente.
- Sin desborde horizontal a 375 (`scrollWidth` ≤ `clientWidth`, con prueba); objetivos ≥ 44 px medidos con desplazamiento; separación `gap-*` entre contenido y botones; nada que aparezca (carga, error) desplaza lo que el usuario está tocando; estados de error con icono.
- Puerto 5214 (preview 5414) con `scripts/frontend/dev.sh T14`; ciérralo al terminar. Capturas con `captureShot`. **Mira cada captura** en 375 y 1280 antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos.** Avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas; `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**` y el resto de `packages/shared/**`. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T14 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T14.md"`.
