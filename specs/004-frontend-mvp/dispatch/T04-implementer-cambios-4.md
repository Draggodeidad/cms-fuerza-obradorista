# Encargo T04 — implementer (cambios 4, retoque)

- Feature: 004-frontend-mvp
- ID: T04
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `cffe32e372c3fed67c6a3ce663e2c85a294590d8`
- Rama: `feat/004-t04-dev-ui`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T04`
- Alcance: solo `apps/web/src/lib/components/ui/{date-picker,field,switch}/**`, `apps/web/src/routes/dev/ui/sections/_fields.svelte`, `apps/web/e2e/t04-*.e2e.ts`, `specs/004-frontend-mvp/evidence/T04/**` y el checkpoint. No toques `T04-review.md`.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T04.md`
- Coordinador: terminal `t6g`

Partes de `8178c98`, ya verificado en verde. Lee `apps/web/AGENTS.md` y `DESIGN.md` antes de editar. Un solo turno; avisa solo al final.

1. **`field-legend`:** con `variant="label"` el peso calculado debe ser el mismo que el de `field-label` (hoy `data-[variant=label]:text-body-sm` pisa `font-medium` y la leyenda del radio se ve más ligera; mira `campos-1280.jpg`). Igual para `variant="legend"`. Comprueba `font-weight` y `font-size` calculados en el E2E.
2. **`date-picker`:** el texto del disparador con la misma tipografía y peso que el valor de `ui/input` (hoy hereda el peso de botón). Sin valor, el marcador por defecto es `commonText.selectDate`, no la etiqueta, con el color de los marcadores de `ui/input`; el nombre accesible sigue empezando por la etiqueta. Solo lectura debe poder recibir foco y anunciarse (no `disabled` nativo: `aria-disabled` o el patrón de solo lectura que ya usan checkbox y radio), sin abrir con clic, Enter ni Espacio; prueba los tres.
3. **Catálogo:** solo lectura y deshabilitado de fecha con valor; separación `gap-sm` entre interruptor y etiqueta, con la ayuda y el error alineados a la etiqueta; la etiqueta del interruptor deshabilitado atenuada como la del checkbox. El segundo radio y el grupo con error llevan también `aria-describedby` al mensaje.

Verificación: `pnpm --filter @fo/web check && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && pnpm --filter @fo/web test:e2e t04- && scripts/frontend/screenshots.sh T04 && scripts/frontend/screenshots.sh T04 --check && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`. Mira `campos-375` y `campos-1280`. Commits en español sin `Co-authored-by`, árbol limpio salvo `T04-review.md`. Aviso: `hc send t6g "T04 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T04.md"`.
