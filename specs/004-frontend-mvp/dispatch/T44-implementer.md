# Encargo T44 — implementer (`fix` serial)

- Feature: 004-frontend-mvp
- ID: T44
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `25c7e68`
- Rama: `feat/004-t44-catalog-select-test`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T44`
- Alcance de edición: el de la tarjeta, más `specs/004-frontend-mvp/checkpoints/T44.md`.
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T44 — `fix` serial: prueba intermitente del selector móvil (T04)
- **Objetivo:** que «los campos móviles no desbordan ni desplazan el selector» sea determinista.
- **Origen:** suite integrada del 2026-12-03 (T19, T12 y T28). `t04-catalog.e2e.ts:212`: tras `select.click()`, `y` cambia 0.3125 px (`toBeCloseTo(…, 1)` exige < 0.05). Con `--repeat-each=10` falla 2/20 en la rama integrada y 4/20 en el worktree de T42 (sin T12), siempre en las primeras corridas en frío. Es previo a T12, T19 y T28.
- **Rama:** `feat/004-t44-catalog-select-test` · **Tamaño:** S · **Puerto:** 5244
- **Depende de:** T04
- **Criterios:** VB
- **Alcance:** `apps/web/e2e/t04-catalog.e2e.ts`. Solo la prueba. Si la causa es un salto real de la UI (fuente, imagen o sección que monta después), se reporta y el coordinador decide.
- **Entregable:** antes de medir, esperar a que el diseño de `/dev/ui` sea estable (fuentes cargadas con `document.fonts.ready` y dos `requestAnimationFrame` sin cambio de posición). Comparar con tolerancia subpíxel explícita (< 1 px), que sigue detectando un desplazamiento real.
- **Skills:** no aplica.
- **Verificación:** `FO_TASK=T44 pnpm --filter @fo/web test:e2e t04-catalog --repeat-each=20 --workers=4` en verde en los dos proyectos.

## Reglas
- Antes de editar: `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T44`; lee `apps/web/AGENTS.md` y `MEMORY.md` (sección «Frontend 004»).
- Reproduce primero el fallo (`--repeat-each=20`, en frío) y anota en el checkpoint cuántas veces falla y qué cambia (x, y). Si el salto viene de la UI (fuente, imagen o sección de `/dev/ui` que monta después), descríbelo en el checkpoint y repórtalo; el coordinador decide.
- Localizadores E2E acotados a la sección `#tNN`, la región, el diálogo o el listbox abierto; sin `.first()`/`.last()` que dependan del orden. No subas tiempos fijos (`waitForTimeout`).
- Al final, además de la verificación de la tarjeta: `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && scripts/frontend/check-tokens.sh`.
- Commits acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint con la plantilla `specs/_templates/checkpoint-worker.md`. Árbol limpio al terminar.
- Trabaja sin pausas intermedias. «Bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T44 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T44.md"`.
