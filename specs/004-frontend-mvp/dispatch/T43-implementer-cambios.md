# Encargo T43 — implementer (cambio del coordinador)

- Feature: 004-frontend-mvp
- ID: T43 (`fix` serial: tarjetas móviles de la tabla)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t43-table-cards`
- HEAD de partida: `0fb5a10`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T43`
- Alcance: el mismo de `dispatch/T43-implementer.md`.
- Coordinador: terminal `t6g`

## Cambio pedido (verificado por el coordinador en `evidence/T08/vacio-filtrado-1280.jpg`)

**Regresión en escritorio.** Con `md:contents` en el envoltorio de rango y tamaño, y `md:justify-between` en el padre, a 1280 «Resultados por página» queda flotando en el centro. Antes iba agrupado a la derecha con «Página n de m» y los botones.

- En escritorio, recupera la disposición anterior: el rango a la izquierda; tamaño, página, Anterior y Siguiente juntos a la derecha.
- En móvil, conserva la disposición nueva de dos filas.
- E2E a 1280: el selector de tamaño y el botón «Anterior» están en la misma fila y el selector queda a la derecha del rango. Mantén las pruebas de 320 y 375.

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && scripts/frontend/check-tokens.sh && FO_TASK=T43 pnpm --filter @fo/web test:e2e t08- t19- t28- --workers=2 && scripts/frontend/screenshots.sh T08 && scripts/frontend/screenshots.sh T08 --check`. Regenera las capturas con el entorno de T43 como antes, y mira la paginación a 375 y 1280.

## Reglas
- Un commit acotado, sin push y sin `Co-authored-by`. Checkpoint: añade una entrada (heredoc entre comillas). Árbol limpio.
- Al terminar o bloquearte: `hc send t6g "T43 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T43.md"`.
