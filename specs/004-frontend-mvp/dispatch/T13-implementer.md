# Encargo T13 — implementer

- Feature: 004-frontend-mvp
- ID: T13 (Lista reordenable accesible)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `4a3ee4eda78933b873100acd379d54ca110bf765`
- Rama: `feat/004-t13-reorder`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T13`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T13 (abajo), `docs/constitution.md`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (C-20 en §2; P-07 y P-09, que la usarán), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/lib/components/admin/reorder/**`
  - `packages/shared/src/ui-text/reorder.ts`
  - `apps/web/e2e/t13-*.e2e.ts`
  - `apps/web/e2e/shots/t13.shots.ts`
  - `apps/web/src/routes/dev/ui/sections/t13-*.svelte`
  - `specs/004-frontend-mvp/evidence/T13/**`
  - `specs/004-frontend-mvp/checkpoints/T13.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T13`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && pnpm --filter @fo/web test:e2e t13- && scripts/frontend/screenshots.sh T13 && scripts/frontend/screenshots.sh T13 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T13.md`
  - `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T13.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T13 — Lista reordenable accesible
- **Objetivo:** ordenar con ratón, dedo o teclado.
- **Rama:** `feat/004-t13-reorder` · **Tanda:** 3 · **Tamaño:** S · **Puerto:** 5213 (`preview` 5413)
- **Depende de:** T04
- **Inventario:** C-20
- **Criterios:** CA-40, CA-56, CA-57
- **Alcance:** `apps/web/src/lib/components/admin/reorder/**`, `packages/shared/src/ui-text/reorder.ts`.
- **Entregable:**
  - Lista y rejilla con `svelte-dnd-action`, asa, pulsación larga, «Mover antes» y «Mover después», anuncio `aria-live`, devolución del orden completo y deshacer si falla.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** lista, rejilla, elemento levantado, botones en móvil.
- **Verificación:** VB con `t13`/`T13`.
- **Riesgos:** Scroll durante el arrastre; foco tras mover; reduced motion.

## Criterios de aceptación (texto de spec.md)

- **CA-40 (C-20 · T13)** — Reordenar con ratón, táctil (pulsación larga) y teclado (botones), con anuncio `aria-live`, devolviendo la lista completa. · Verificación: VB con `t13`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- API genérica por elemento con `id` (contenido por *snippet*), en lista y en rejilla, reutilizable por T23 (fotos) y T25 (redes) sin modificarla: recibe los elementos y una función asíncrona que recibe el **orden completo de ids**; devuelve el orden al anterior si falla y avisa. Mientras guarda, no se pierden ni se cruzan movimientos (define y prueba qué pasa con un segundo movimiento). Estado deshabilitado.
- «Mover antes» y «Mover después» siempre visibles y operables con teclado; deshabilitados en los extremos; el foco sigue al elemento movido. Anuncio `aria-live` con posición y total, y con el fallo. En táctil, pulsación larga en el asa sin bloquear el desplazamiento de la página. `prefers-reduced-motion` sin animación de desplazamiento. Las instrucciones y roles que `svelte-dnd-action` añade por su cuenta (en inglés) se desactivan o se sustituyen por español.
- E2E reales: ratón, táctil (proyecto móvil con `hasTouch`), teclado, fallo de guardado con devolución, foco tras mover, axe en lista y rejilla, y elemento levantado.
- **No toca** `ui/**` ni `admin/base/**`. Textos en `ui-text/reorder.ts`; ningún texto de UI en el componente. `/dev/ui` descubre `sections/t13-*.svelte` sola.
- Puerto 5213 (preview 5413) con `scripts/frontend/dev.sh T13`; ciérralo al terminar. Capturas con `captureShot`. **Mira cada captura** en 375 y 1280 antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos.** Avisa solo al final, en un único `hc send`; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint: añade, no reescribas. `## Skills` debe quedar completo en el último commit (CA-56).
- Lecciones de T04: sin desborde horizontal a 375 (`scrollWidth` ≤ `clientWidth`, con prueba); objetivos ≥ 44 px medidos con desplazamiento, también fuera de pantalla; nada de `data-[variant]:text-*` que pise el peso tipográfico.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**` y el resto de `packages/shared/**`.
- Checkpoint al iniciar y después de cada avance verificable. Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox.
- Al terminar o bloquearte: `hc send t6g "T13 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T13.md"`.
