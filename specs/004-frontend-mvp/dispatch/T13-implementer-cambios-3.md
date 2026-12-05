# Encargo T13 — implementer (cambios 3, foco asíncrono)

- Feature: 004-frontend-mvp
- ID: T13
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `4a3ee4eda78933b873100acd379d54ca110bf765`
- Rama: `feat/004-t13-reorder`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T13`
- Alcance: solo `apps/web/src/lib/components/admin/reorder/**`, `apps/web/src/routes/dev/ui/sections/t13-reorder.svelte`, `apps/web/e2e/t13-reorder.e2e.ts` y el checkpoint. No toques `T13-review.md` (lee su `## Segunda pasada`).
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T13.md` (añade; rellena la tabla de pruebas, que está vacía)
- Coordinador: terminal `t6g`

Partes de `5211e14`. Un solo turno con commit; avisa al final.

1. **Bloqueante:** al terminar un guardado, el foco solo vuelve al control de ordenar si seguía en el control que inició la operación o si se perdió (`document.activeElement` es `body` o un nodo desmontado). Si la persona lo llevó a otro sitio durante la espera, no se toca. Igual tras soltar un arrastre. E2E de éxito y de fallo con el foco movido durante la espera.
2. **Ejemplo:** `save` actualiza `items` con el orden confirmado, como dice el contrato del componente; ajusta el escenario de cambios externos para que siga probando lo mismo.

Verificación: `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T13 pnpm --filter @fo/web test:e2e t13- && scripts/frontend/screenshots.sh T13 && scripts/frontend/screenshots.sh T13 --check && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`. Commit en español sin `Co-authored-by`; árbol limpio salvo `T13-review.md`. Aviso: `hc send t6g "T13 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T13.md"`.
