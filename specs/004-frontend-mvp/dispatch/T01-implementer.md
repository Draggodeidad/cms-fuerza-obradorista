# Encargo T01 — implementer

- Feature: 004-frontend-mvp
- ID: T01 (Dependencias, tokens, fuentes, componentes `ui/` y esqueletos de texto)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `9236c9100738a78aa2024930c92113f4ddc81317`
- Rama: `feat/004-t01-tokens`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T01`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `specs/004-frontend-mvp/plan.md`, `specs/004-frontend-mvp/tasks.md` (tarjeta T01, copiada abajo), `docs/constitution.md`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `package.json`
  - `pnpm-lock.yaml`
  - `pnpm-workspace.yaml`
  - `.gitignore`
  - `eslint.config.js`
  - `packages/config/**`
  - `apps/web/package.json`
  - `apps/web/vite.config.ts`
  - `apps/web/vitest.config.ts`
  - `apps/web/tsconfig.json`
  - `apps/web/components.json`
  - `apps/web/src/app.css`
  - `apps/web/src/app.html`
  - `apps/web/src/app.d.ts`
  - `apps/web/src/routes/+layout.svelte`
  - `apps/web/src/routes/+layout.ts`
  - `apps/web/src/lib/utils.ts`
  - `apps/web/src/lib/hooks/**`
  - `apps/web/src/lib/assets/**`
  - `apps/web/src/lib/components/ui/**`
  - `packages/shared/src/ui-text/*.ts` (esqueletos)
  - `scripts/frontend/check-tokens.sh`
  - `scripts/frontend/subset-fonts.mjs`
  - `README.md` (sección *Frontend*)
  - `specs/004-frontend-mvp/checkpoints/T01.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm --filter @fo/web test && pnpm build && scripts/frontend/check-tokens.sh --self-test && pnpm audit --prod --audit-level high && scripts/sdd/check.sh` → verde; `pnpm test` → verde.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T01.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t67`

## Tarjeta (copia literal de tasks.md)

#### T01 — Dependencias, tokens, fuentes, componentes `ui/` y esqueletos de texto
- **Objetivo:** que cualquier worker encuentre instalado todo lo que la feature necesita y use solo tokens.
- **Rama:** `feat/004-t01-tokens` · **Tanda:** 0 · **Tamaño:** L · **Puerto:** 5201 (`preview` 5401)
- **Depende de:** —
- **Criterios:** CA-27, CA-43, CA-56
- **Alcance:** `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.gitignore`, `eslint.config.js`, `packages/config/**`, `apps/web/package.json`, `apps/web/vite.config.ts`, `apps/web/vitest.config.ts`, `apps/web/tsconfig.json`, `apps/web/components.json`, `apps/web/src/app.css`, `apps/web/src/app.html`, `apps/web/src/app.d.ts`, `apps/web/src/routes/+layout.svelte`, `apps/web/src/routes/+layout.ts`, `apps/web/src/lib/utils.ts`, `apps/web/src/lib/hooks/**`, `apps/web/src/lib/assets/**`, `apps/web/src/lib/components/ui/**`, `packages/shared/src/ui-text/*.ts` (esqueletos), `scripts/frontend/check-tokens.sh`, `scripts/frontend/subset-fonts.mjs`, `README.md` (sección *Frontend*).
- **Entregable:**
  - Todas las dependencias de plan §Dependencias con versión exacta y **todos** los scripts: en `@fo/web` `dev, build, preview, check, typecheck, lint, test, test:e2e, types`; en la raíz `db:seed-demo`, `frontend:shots`, `frontend:lighthouse`, `frontend:tokens` (los que apuntan a archivos de T02 quedan declarados) y `check-tokens` dentro de `lint`.
  - `app.css`: `@theme` con cada token de `DESIGN.md` (colores, tipografía, radios, espacios, movimiento) más S-48, variables de shadcn mapeadas (S-47), utilidades tipográficas (`text-headline-lg`, `text-kicker`…), foco simple y doble, y reglas de `prefers-reduced-motion`.
  - Fuentes WOFF2 con subconjunto, `@font-face` con `swap` y respaldo métrico, precarga, licencias OFL.
  - Todos los componentes shadcn de plan §Dependencias con los tokens (estilos neutros reemplazados) y envoltorios de Formsnap. Alias `$lib`, `overrides` de `runed`.
  - `check-tokens.sh` con `--self-test`; `.gitignore` para `apps/web/e2e/.auth/`, `test-results/`, `playwright-report/`, `.impeccable/` (salvo `config.json`) y `.taste-skill/`.
  - Vitest con una prueba por componente crítico (botón, campo, diálogo).
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** ninguna (no hay pantallas; `/dev/ui` llega con T04).
- **Verificación:** `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm --filter @fo/web test && pnpm build && scripts/frontend/check-tokens.sh --self-test && pnpm audit --prod --audit-level high && scripts/sdd/check.sh` → verde; `pnpm test` → verde.
- **Riesgos:** Compatibilidad de versiones con Kit 3 (usar el spike T23 como base). El CLI de shadcn reintroduce rangos `^`: refijar. Versiones más nuevas que la antigüedad mínima de pnpm: agregar excepción puntual.

## Criterios de aceptación (texto de spec.md; aplican también las «Reglas comunes a todos los CA de pantalla»)

- **CA-27 (T01)** — Todas las dependencias del plan instaladas con versión exacta; tokens de `DESIGN.md` en `@theme` y variables de shadcn; las tres fuentes en WOFF2 propias con subconjunto español, `swap` y precarga; todos los componentes `ui/` generados; esqueletos de `ui-text`; `svelte-check` sin errores. · Verificación: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm --filter @fo/web test && pnpm build`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las fichas citadas, `docs/frontend/skills.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable: nada de gates, repartos de paleta, kits, `.taste-skill/` ni subagentes. Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos y la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5:** implementa dentro de `DESIGN.md`; autorrevisión con Impeccable (`audit` y `critique` en un solo contexto, con su banner DEGRADED) y los criterios de Taste Skill, más Emil Kowalski; corrige lo que salga y regístralo en la sección `## Skills` del checkpoint (formato de `docs/frontend/skills.md`: qué se usó, qué se corrigió, qué se descartó y por qué, propuestas).
- Tú creas el lockfile: instala con versiones exactas (`pnpm add -E`) y al final comprueba `pnpm install --frozen-lockfile`.
- Prohibido tocar `packages/server/**`, `packages/db/**` y `packages/shared/src/**` fuera de `ui-text/`. Si la pantalla parece necesitarlo, es un **bloqueo**: para y avisa.
- No edites `DESIGN.md` ni `AGENTS.md`.
- Checkpoint al iniciar y después de cada avance verificable: rama, último commit, archivos sin commit, pruebas con resultado y hora, skills, bloqueo y siguiente acción concreta.
- Valida contra la versión **instalada** las API de terceros (`node_modules`); si difiere de la documentación, manda la librería y anótalo.
- Sin `any`, runes de Svelte 5, código en inglés, UI en español de México. Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`.
- Haz commit también del checkpoint y de la evidencia. Al terminar el árbol debe quedar limpio (`git status --short`).

## Notas del coordinador para esta tarea

- Usa el spike T23 como base (solo lectura): worktree `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T23` y `git show feat/001-t23-frontend-spike:<ruta>`. Ajustes conocidos en plan §Contexto y `MEMORY.md` (2026-11-28 22:58 y 23:10).
- Si el CLI de shadcn-svelte reintroduce rangos `^`, refija. No cambies versiones que ya estaban en el lockfile salvo necesidad; anota cada cambio.
- `pnpm lint` pasa Prettier por `apps/web`: `apps/web/AGENTS.md` debe conservarse igual (`.prettierignore` ya lo cubre; compruébalo). Si usas `prettier-plugin-tailwindcss`, que no reformatee archivos ajenos a tu alcance.
- Scripts que apuntan a archivos de T02 (`db:seed-demo`, `frontend:shots`, `frontend:lighthouse`) quedan declarados aunque el archivo no exista. `check-tokens` sí corre dentro de `pnpm lint`.
- Los esqueletos de `packages/shared/src/ui-text/*.ts` son exactamente los módulos de plan §Textos de UI, sin `index.ts`, y `@fo/shared` debe exportarlos por subruta.
- Puedes usar el puerto 5201 para un smoke local y cerrarlo después. No hay `/dev/ui` todavía.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol.
- Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox.
- Al terminar o bloquearte: `hc send t67 "T01 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T01.md"`.
