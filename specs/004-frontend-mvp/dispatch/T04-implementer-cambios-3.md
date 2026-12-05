# Encargo T04 — implementer (cambios 3, cierre)

- Feature: 004-frontend-mvp
- ID: T04
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `cffe32e372c3fed67c6a3ce663e2c85a294590d8`
- Rama: `feat/004-t04-dev-ui`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T04`
- Alcance: el de `dispatch/T04-implementer.md`, más `packages/shared/src/ui-text/common.ts`, `apps/web/e2e/fixtures/shots.ts`, `apps/web/src/lib/components/ui/{alert,button,breadcrumb,toggle,toggle-group,checkbox,radio-group,sheet,date-picker}/**`. No toques `T04-review.md`.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T04.md`
- Coordinador: terminal `t6g`

Partes de `d47c039`, ya verificado: 14 puntos bien. Antes de editar lee `apps/web/AGENTS.md`, `DESIGN.md` (campos, estados), `docs/frontend/skills.md` y `docs/frontend/herramientas.md`. Hazlo en un solo turno y avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o permiso.

1. **`date-picker`:** props `disabled`, `readonly`, `invalid` (`aria-invalid`), `id`, `aria-describedby` y `minValue`/`maxValue` si el calendario los admite. Error con borde `error`; deshabilitado atenuado y no abre; solo lectura con `surface-sunken` y no abre. Con valor, el disparador muestra la fecha y su nombre accesible incluye etiqueta y valor (hoy `aria-label` tapa la fecha). Pruebas Vitest.
2. **Catálogo de fechas:** con `ui/field` y etiqueta visible, cada estado real y una muestra con valor.
3. **`toggle-group`:** una muestra presionada en el catálogo.
4. **Tarjeta móvil de la tabla:** separación `gap-sm` entre la fila de estado/fecha y el botón; el botón del menú lleva el título en su nombre accesible.
5. **Radio:** la leyenda con la misma tipografía que las etiquetas de campo, y el grupo con error muestra el borde `error` en los radios. **Checkbox y switch:** ayuda y error alineados con la etiqueta.

Verificación: `pnpm install --frozen-lockfile && pnpm --filter @fo/web check && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && pnpm --filter @fo/web test:e2e t04- && scripts/frontend/screenshots.sh T04 && scripts/frontend/screenshots.sh T04 --check && pnpm build && FO_TASK=T04 pnpm --filter @fo/web test:e2e t04- --project=preview && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`. Mira cada captura tocada. `## Skills` al día, quita el hueco de `date-picker`, commits en español sin `Co-authored-by`, árbol limpio salvo `T04-review.md`. Aviso: `hc send t6g "T04 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T04.md"`.
