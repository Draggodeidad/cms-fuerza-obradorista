# Encargo T42 — implementer (`fix` serial)

- Feature: 004-frontend-mvp
- ID: T42
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `2f51b8c`
- Rama: `feat/004-t42-flaky-tests`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T42`
- Alcance de edición: el de la tarjeta, más `specs/004-frontend-mvp/checkpoints/T42.md`.
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T42 — `fix` serial: pruebas intermitentes de T18 y T13
- **Objetivo:** que las dos pruebas que fallan a veces en la suite integrada sean deterministas.
- **Origen:** suites de raíz del 2026-12-02 y 2026-12-03.
  - `t18-dashboard.e2e.ts:258` («metadatos largos caben a 375»): `route.fetch: Request context disposed`. El `page.route` sobre `/api/admin/posts**` sigue con una petición en vuelo (la de borradores) cuando la prueba cierra el contexto.
  - `t13-reorder.e2e.ts:60` («arrastrar con ratón», escritorio): tras `mouse.up` el elemento no llega al final; pasa 95/95 aislada y falla con carga alta.
- **Rama:** `feat/004-t42-flaky-tests` · **Tamaño:** S · **Puerto:** 5242
- **Depende de:** T13, T18
- **Criterios:** VB
- **Alcance:** `apps/web/e2e/t18-dashboard.e2e.ts`, `apps/web/e2e/t13-reorder.e2e.ts`. Solo pruebas. Si la causa de T13 resulta ser de la UI, se reporta y el coordinador decide.
- **Entregable:**
  - T18: esperar a las dos peticiones interceptadas antes de medir, y `page.unrouteAll({ behavior: 'ignoreErrors' })` antes de cerrar el contexto, en todas las pruebas con `route.fetch`.
  - T13: arrastrar por pasos (`steps`), esperar a que el destino se marque y a que termine el reordenamiento (no un tiempo fijo) antes de soltar y de comprobar.
- **Skills:** no aplica.
- **Verificación:** `FO_TASK=T42 pnpm --filter @fo/web test:e2e t18- t13- --repeat-each=10 --workers=4` en verde en los dos proyectos, con carga (corre a la vez `FO_TASK=T42 pnpm --filter @fo/web test:e2e t08- t11-`).

## Reglas
- Antes de editar: `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T42`; lee `apps/web/AGENTS.md` y `MEMORY.md` (sección «Frontend 004»).
- Localizadores E2E acotados a la sección `#tNN`, la región, el diálogo o el listbox abierto; sin `.first()`/`.last()` que dependan del orden.
- Al final, además de la verificación de la tarjeta: `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && scripts/frontend/check-tokens.sh`.
- Commits acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint con la plantilla `specs/_templates/checkpoint-worker.md`. Árbol limpio al terminar.
- «Bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T42 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T42.md"`.
