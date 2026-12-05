# Encargo T01 — reviewer

- Feature: 004-frontend-mvp
- ID: T01 (Dependencias, tokens, fuentes, componentes `ui/` y esqueletos de texto)
- Rol: reviewer (Codex distinto del implementer)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `9236c9100738a78aa2024930c92113f4ddc81317`
- Rama: `feat/004-t01-tokens`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T01`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `specs/004-frontend-mvp/plan.md`, `specs/004-frontend-mvp/tasks.md` (tarjeta T01, copiada abajo), `docs/constitution.md`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`
- Encargo del implementer: `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T01-implementer.md` · su checkpoint: `specs/004-frontend-mvp/checkpoints/T01.md`
- Alcance de edición (únicos archivos permitidos; sin commits):
  - `specs/004-frontend-mvp/checkpoints/T01-review.md`
  - `specs/004-frontend-mvp/evidence/T01/review/**` (sin commit)
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm --filter @fo/web test && pnpm build && scripts/frontend/check-tokens.sh --self-test && pnpm audit --prod --audit-level high && scripts/sdd/check.sh` → verde; `pnpm test` → verde.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T01-review.md` (plantilla + *Hallazgos*, `## Skills` y *Veredicto*). Comprueba con `wc -c` que no quede vacío antes de avisar.
- Coordinador: terminal `t67`

## Tarea

Revisa el diff `9236c9100738a78aa2024930c92113f4ddc81317..HEAD`. No edites código ni hagas commits. Puerto dev 5201 y preview 5401 (el implementer ya está detenido); ciérralos al terminar.

**Contrato.** Compara con la ficha del inventario y con la API real (`packages/server`, `packages/shared`): endpoints o servicios, campos, límites, errores por `code`, permisos y los 4 estados. Compara con spec, plan, `DESIGN.md`, `AGENTS.md` y la constitución: Zod compartido, sin HTML del cliente, sin `any`, capas, secretos fuera de logs, textos en `ui-text`, público sin código del panel. Comprueba que solo se tocaron archivos del alcance y que no hay `.dev.vars` ni `demo-accounts.json`. Comprueba que las pruebas **prueban** lo que dice cada CA (sin asserts vacíos ni `skip`).

**Diseño.** Lee `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` (y `reference/craft-floor.md`, `audit.md`, `critique.md`), `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md` y `/home/dragodeidad/.agents/skills/review-animations/SKILL.md` + `STANDARDS.md`; haz tu propia pasada de los componentes `ui/` y tokens contra `DESIGN.md` y regístrala en `## Skills`. No hay pantallas que capturar.

**Clasificación.** *Bloqueante:* contradecir `DESIGN.md`; violación de accesibilidad (axe, teclado, foco, objetivo < 44px); estado faltante; error de contrato; problema visual evidente en 375px o 1280px (desborde, corte, solape, texto ilegible); incumplimiento de seguridad o de rendimiento con CA. *Sugerencia:* preferencias de gusto que no contradicen nada.

Cada hallazgo: severidad (`bloqueante` | `menor` | `sugerencia`), archivo:línea, qué falla, cómo reproducirlo y corrección sugerida. Sin hallazgos inventados. Veredicto: `aprobado` | `cambios`.

## Tarjeta (copia literal de tasks.md)

#### T01 — Dependencias, tokens, fuentes, componentes `ui/` y esqueletos de texto
- **Objetivo:** que cualquier worker encuentre instalado todo lo que la feature necesita y use solo tokens.
- **Rama:** `feat/004-t01-tokens` · **Tanda:** 0 · **Tamaño:** L · **Puerto:** 5201 (`preview` 5401)
- **Depende de:** —
- **Criterios:** CA-27, CA-43, CA-56
- **Alcance:** `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.gitignore`, `eslint.config.js`, `packages/config/**`, `apps/web/package.json`, `apps/web/vite.config.ts`, `apps/web/vitest.config.ts`, `apps/web/tsconfig.json`, `apps/web/components.json`, `apps/web/src/app.css`, `apps/web/src/app.html`, `apps/web/src/app.d.ts`, `apps/web/src/routes/+layout.svelte`, `apps/web/src/lib/utils.ts`, `apps/web/src/lib/hooks/**`, `apps/web/src/lib/assets/**`, `apps/web/src/lib/components/ui/**`, `packages/shared/src/ui-text/*.ts` (esqueletos), `scripts/frontend/check-tokens.sh`, `scripts/frontend/subset-fonts.mjs`, `README.md` (sección *Frontend*).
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

## Criterios de aceptación

- **CA-27 (T01)** — Todas las dependencias del plan instaladas con versión exacta; tokens de `DESIGN.md` en `@theme` y variables de shadcn; las tres fuentes en WOFF2 propias con subconjunto español, `swap` y precarga; todos los componentes `ui/` generados; esqueletos de `ui-text`; `svelte-check` sin errores. · Verificación: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm --filter @fo/web test && pnpm build`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).

## Notas del coordinador

- `+layout.ts` se movió a T03 por decisión del coordinador; su ausencia no es un hallazgo. `vaul-svelte` está aceptado. Las dos instancias de Better Auth (cliente/servidor) están aceptadas. Ver también `dispatch/T01-implementer-cambios.md`.
- Hallazgos ya confirmados por el coordinador (no los repitas, completa la lista): (a) en `app.css`, `.motion-pop`, `.motion-sheet`, `.dialog-frame`, `.press-feedback`, `[data-slot=…]` están **fuera de `@layer`**, así que ganan a las utilidades: un `class="max-w-admin-max"` no puede ensanchar un diálogo; deben ir en `@layer components`; (b) el diálogo no tiene alto máximo ni scroll (375×667 con contenido largo se corta).
- Esta base la consumen las 36 tareas restantes: busca lo que rompería a otros (utilidades que no resuelven tras `initial`, p. ej. `w-3`, `z-50`, `leading-*`, `tracking-*`, `container`, breakpoints; `tailwind-merge`/`cn` descartando utilidades propias como `text-body-sm` junto a `text-muted`; popover/select/tooltip con `max-width`; `date-picker` usable; alias `$lib` en Vite/Vitest/tsconfig; Formsnap con Superforms 3 y `zod4`). Monta si quieres una ruta temporal en el puerto 5201 para ver los componentes en 375 y 1280, y **bórrala** al terminar.
- Sé concreto y breve: prioriza bloqueantes reales. No corras `pnpm test` completo de la raíz si ya te consta verde; con la verificación de la tarjeta sin `pnpm test` basta (el coordinador corre la suite).

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t67 "T01 reviewer <aprobado|cambios>: specs/004-frontend-mvp/checkpoints/T01-review.md"`.
