# Encargo T13 — implementer (cambios 2, retoque)

- Feature: 004-frontend-mvp
- ID: T13
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `4a3ee4eda78933b873100acd379d54ca110bf765`
- Rama: `feat/004-t13-reorder`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T13`
- Alcance: el de `dispatch/T13-implementer.md` (misma lista). No toques `T13-review.md`.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T13.md` (añade; corrige la cabecera: fecha, «Implementación y verificación» marcada, fila de pruebas vacía, siguiente acción)
- Coordinador: terminal `t6g`

Partes de `9ea13bc`, ya verificado en verde. Lee `apps/web/AGENTS.md` y `DESIGN.md` antes de editar. Un solo turno con commit; avisa solo al final.

1. El contenido de la fila toca los botones de mover («Ver detalle» pegado a «Mover antes», y la etiqueta de la foto a los suyos): separación `gap-sm`. También entre los botones de la demostración y entre estos y las instrucciones.
2. «Guardando orden…» y el error aparecen encima y desplazan la lista en cada movimiento: reserva el espacio o colócalos donde no muevan las filas, y prueba en E2E que la posición de la primera fila no cambia al empezar a guardar.
3. Los textos de demostración vuelven a `ui-text/reorder.ts` como `export const reorderDemoText` aparte (AGENTS.md: los textos viven en `ui-text`); borra `demo-text.ts` y la clave `handle`, que ya no se usa.
4. Vitest del módulo de orden: fallo de guardado con datos nuevos, altas y bajas durante el arrastre (sombra excluida), sin repetidos. Hoy solo hay dos casos.
5. Comenta en la cabecera del componente, en dos líneas, el contrato para T23 y T25: `save` recibe el orden completo, y el padre debe actualizar `items` al confirmarse (si vuelve a pasar el orden viejo, se muestra el viejo).

Verificación: `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && pnpm --filter @fo/web test:e2e t13- && scripts/frontend/screenshots.sh T13 && scripts/frontend/screenshots.sh T13 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T13.md && pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`. Mira las capturas tocadas. Commits en español sin `Co-authored-by`; árbol limpio salvo `T13-review.md`. Aviso: `hc send t6g "T13 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T13.md"`.
