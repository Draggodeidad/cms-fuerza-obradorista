# Encargo T04 — implementer

- Feature: 004-frontend-mvp
- ID: T04 (Catálogo vivo `/dev/ui` y componentes base del panel)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `BASE_PENDIENTE`
- Rama: `feat/004-t04-dev-ui`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T04`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `specs/004-frontend-mvp/plan.md` (§Diseño, `/dev/ui`, §Textos de UI, §Protocolo de diseño en tres capas), tarjeta T04 de `tasks.md` (copiada abajo), `docs/constitution.md`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (C-13 en su §2), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/routes/dev/ui/+page.svelte`
  - `apps/web/src/routes/dev/ui/+page.ts`
  - `apps/web/src/routes/dev/ui/+layout.ts`
  - `apps/web/src/routes/dev/ui/sections/_*.svelte`
  - `apps/web/src/lib/components/admin/base/**`
  - `packages/shared/src/ui-text/devui.ts`
  - `apps/web/e2e/t04-*.e2e.ts`
  - `apps/web/e2e/shots/t04.shots.ts`
  - `apps/web/src/routes/dev/ui/sections/t04-*.svelte`
  - `specs/004-frontend-mvp/evidence/T04/**`
  - `specs/004-frontend-mvp/checkpoints/T04.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T04`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && pnpm --filter @fo/web test:e2e t04 && scripts/frontend/screenshots.sh T04 && scripts/frontend/screenshots.sh T04 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T04.md`
  - `pnpm build && pnpm --filter @fo/web test:e2e t04 --project=preview` (404 de `/dev/ui` en el build), `pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T04.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g` (o la de `HC_TERMINAL_ID` que indique el mensaje de lanzamiento)

## Tarjeta (copia literal de tasks.md)

#### T04 — Catálogo vivo `/dev/ui` y componentes base del panel
- **Objetivo:** la referencia visual común que suple las maquetas.
- **Rama:** `feat/004-t04-dev-ui` · **Tanda:** 2 · **Tamaño:** M · **Puerto:** 5204 (`preview` 5404)
- **Depende de:** T01, T02
- **Inventario:** C-13
- **Criterios:** CA-31, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/dev/ui/+page.svelte`, `apps/web/src/routes/dev/ui/+page.ts`, `apps/web/src/routes/dev/ui/+layout.ts`, `apps/web/src/routes/dev/ui/sections/_*.svelte`, `apps/web/src/lib/components/admin/base/**`, `packages/shared/src/ui-text/devui.ts`.
- **Entregable:**
  - Página con tokens, tipografía, botones, campos y sus estados, badges Borrador/Publicada/Archivada (femenino y masculino), diálogos base, tabla vacía, hoja móvil, esqueletos, aviso de error con «Reintentar» y estado vacío.
  - `import.meta.glob` de `sections/t*.svelte`; 404 fuera de desarrollo.
  - Verificación de teclado e hidratación pendiente del spike T23.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** `/dev/ui` completo (375 y 1280), diálogo abierto, hoja abierta, foco visible sobre claro y oscuro, reduced motion.
- **Verificación:** VB con `t04`/`T04`.
- **Riesgos:** Que el código de `/dev/ui` no llegue a producción.

## Criterios de aceptación (texto de spec.md)

- **CA-31 (C-13 · T04)** — `/dev/ui` muestra tokens, tipografía, botones, campos, badges, diálogos, tabla vacía y hoja móvil con todos sus estados; responde 404 en el build. · Verificación: VB con `t04` y `pnpm build && pnpm --filter @fo/web test:e2e t04 --project=preview`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, la fila C-13, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable: nada de gates, repartos de paleta, kits, `.taste-skill/` ni subagentes. Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos y la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5:** implementa dentro de `DESIGN.md`; autorrevisión con Impeccable (`audit` y `critique` en un solo contexto, con su banner) y los criterios de Taste y Emil; corrige y registra en `## Skills` qué se usó, qué se corrigió y qué se descartó y por qué.
- Servidor solo en 5204 (preview 5404) con `scripts/frontend/dev.sh T04`; ciérralo al terminar. Siembra antes de levantarlo. Capturas con `captureShot` y `// screenshot: nombre` (`herramientas.md`). Los contextos manuales usan el fixture `newContext`.
- **Mira cada captura** en 375 y 1280 antes de entregar (jerarquía, desbordes, estados, objetivos ≥ 44px).
- `/dev/ui` debe quedar con `csr` activo por sus propios archivos: T03 creará `routes/+layout.ts` con `csr = false`. Que el código de `/dev/ui` no llegue al build de producción.
- Cada tarea posterior agrega `sections/tNN-<slug>.svelte` con `import.meta.glob`; su ancla es `#tNN`. Déjalo documentado en la propia página o en un comentario breve.
- Textos en `packages/shared/src/ui-text/devui.ts` (o los ya existentes de `common.ts`, sin editarlo). Ningún texto de UI escrito en el componente.
- Prohibido tocar `apps/web/src/lib/components/ui/**`, `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**` y `packages/shared/**` fuera de tu `ui-text`. Un defecto en `ui/**` se anota en el checkpoint con su reproducción: lo convierte el coordinador en `fix`.
- Checkpoint al iniciar y después de cada avance verificable. Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox.
- Al terminar o bloquearte: `hc send t6g "T04 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T04.md"`.
