# Encargo T43 — implementer (`fix` serial)

- Feature: 004-frontend-mvp
- ID: T43
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `a492c9e`
- Rama: `feat/004-t43-table-cards`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T43`
- Alcance de edición: el de la tarjeta, más `specs/004-frontend-mvp/checkpoints/T43.md`.
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T43 — `fix` serial: tarjetas móviles de la tabla (T08)
- **Objetivo:** una sola superficie por tarjeta en móvil.
- **Origen:** revisión de T19 (2026-12-03). En `data-table.svelte`, el contenedor `min-h-4xl rounded-md border border-rule` (~línea 199) envuelve también la lista móvil (`<ul class="grid gap-sm p-sm md:hidden">`, ~línea 259), cuyas tarjetas (`<li>`) ya tienen `rounded-md border border-rule p-md`. A 375 se ven dos bordes anidados (`evidence/T19/editor-375.jpg`). Afecta a todos los consumidores: T19, T22, T24, T27 y T28.
- **Rama:** `feat/004-t43-table-cards` · **Tamaño:** S · **Puerto:** 5243
- **Depende de:** T08
- **Criterios:** CA-35
- **Alcance:** `apps/web/src/lib/components/admin/data-table/**`, `apps/web/e2e/t08-table.e2e.ts`, `apps/web/e2e/shots/t08.shots.ts`, `specs/004-frontend-mvp/evidence/T08/**`.
- **Entregable:**
  - El borde del contenedor solo existe desde `md` (tabla). En móvil, las tarjetas quedan sueltas con su borde y separación.
  - Los estados de carga, vacío y error en móvil conservan una superficie clara, sin doble borde.
  - Las tarjetas alinean su contenido al inicio.
  - E2E a 375: ninguna tarjeta tiene un ancestro con borde dentro de la región de la tabla.
  - Paginación móvil (añadido tras la revisión de T28, 2026-12-03): a 375, «Siguiente» queda solo en una tercera línea (`data-table.svelte` ~línea 291; `evidence/T28/datos-375.jpg`). Ordénala en dos filas estables: rango y tamaño arriba; «Página n de m» con Anterior/Siguiente abajo, en la misma fila. E2E a 320 y 375 con los dos botones en la misma línea.
- **Skills:** Taste Skill e Impeccable (cambio visual), con registro en `## Skills`.
  Lee `DESIGN.md`, `docs/frontend/skills.md` y aplica Taste e Impeccable como en las tareas de UI.
- **Verificación:** `FO_TASK=T43 pnpm --filter @fo/web test:e2e t08- --workers=2` y `scripts/frontend/screenshots.sh T08 --check`, con las capturas de T08 a 375 regeneradas y revisadas.

## Reglas
- Antes de editar: `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T43`; lee `apps/web/AGENTS.md` y `MEMORY.md` (sección «Frontend 004»).
- Localizadores E2E acotados a la sección `#tNN`, la región, el diálogo o el listbox abierto; sin `.first()`/`.last()` que dependan del orden.
- Al final, además de la verificación de la tarjeta: `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && scripts/frontend/check-tokens.sh`.
- Commits acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint con la plantilla `specs/_templates/checkpoint-worker.md`. Árbol limpio al terminar.
- «Bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T43 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T43.md"`.
