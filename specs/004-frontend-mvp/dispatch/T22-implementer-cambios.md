# Encargo T22 — implementer (cambios)

- Feature: 004-frontend-mvp
- ID: T22 (P-06 Listado de álbumes)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t22-albums-list`
- HEAD de partida: `e8104ea`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T22`
- Revisión: `specs/004-frontend-mvp/checkpoints/T22-review.md` (sin seguimiento; no la incluyas en commits)
- Alcance: el mismo de `dispatch/T22-implementer.md`. **No toques `data-table`** (es de T08).
- Coordinador: terminal `t6g`

## Cambios pedidos (verificados por el coordinador)

1. **La carga no desplaza la paginación** (bloqueante 1, `galeria/+page.svelte:361`).
   - Ahora: siempre 3 esqueletos, aunque `pageSize` sea 20. Al pulsar «Siguiente», la paginación sube bajo el dedo y luego baja.
   - **Recarga** (cambio de página, filtro, transición): conserva las tarjetas actuales visibles con `aria-busy="true"` en la rejilla, menús y botones de paginación deshabilitados y un indicador discreto (`role="status"`, texto en `ui-text`). Sin salto ni parpadeo.
   - **Primera carga:** esqueletos suficientes para que la altura no cambie al llegar los datos en el primer pliegue (p. ej. `min(pageSize, 6)`, que llena dos filas a 1280 y lo visible a 375).
   - Prueba E2E: con respuesta demorada (`page.route`), la posición `y` de «Siguiente» no cambia entre el clic y la llegada de la página siguiente (tolerancia < 1 px), a 375 y 1280.
2. **Paginación agrupada en móvil** (bloqueante 2, `:483`–`:527`).
   - Hoy `vacio-375.jpg` deja «Siguiente» sola en otra línea, separada de «Anterior».
   - Usa la misma estructura que dejó T43 en `data-table.svelte` (ya integrada en `feat/004-frontend-mvp`, `25c7e68`):
     ```svelte
     <div class="grid gap-sm md:flex md:items-end md:gap-sm">
       <div class="flex items-end justify-between gap-sm md:contents">
         <p aria-live="polite" aria-atomic="true" class="text-body-sm md:mr-auto">…rango…</p>
         <div class="grid gap-xs text-label-sm">…«Resultados por página» + Select…</div>
       </div>
       <div class="flex items-center justify-between gap-sm md:justify-start">
         <span class="text-body-sm">…«Página X de Y»…</span>
         <Button …>Anterior</Button><Button …>Siguiente</Button>
       </div>
     </div>
     ```
   - Con `total === 0` o en error, no muestres la paginación (ni «Mostrando 0–0 de 0»): el vacío y el error ya explican el estado.
   - Prueba E2E: a 375, «Anterior» y «Siguiente» en la misma fila (`|Δy| < 1`) y sin desborde; a 1280, rango a la izquierda y controles a la derecha.
3. **Estructura (sugerencia aceptada).**
   - Separa en `apps/web/src/lib/components/admin/albums-list/`: la tarjeta (`album-card.svelte`), el diálogo de creación (`create-album-dialog.svelte`) y, si te ayuda, la paginación de la rejilla. La página queda con datos, URL y orquestación.
   - Cada componente con un comentario de cabecera breve de sus props. Sin cambios de comportamiento.
4. **Densidad de la tarjeta (sugerencia aceptada).**
   - El bloque de texto mide casi lo mismo que la portada a 1280. Compacta el espacio vertical (por ejemplo, badge y «Actualizado» en una misma línea de metadatos, o menos padding), conservando el menú «⋯» de 44 px y la jerarquía título → estado → fecha · lugar.

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T22 pnpm --filter @fo/web test:e2e t22- --workers=2 && scripts/frontend/screenshots.sh T22 && scripts/frontend/screenshots.sh T22 --check`
- `FO_TASK=T22 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Mira las capturas a 375 y 1280: carga, datos, vacío, error y la paginación con páginas habilitadas.

## Reglas
- Commits acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint: añade, no reescribas; actualiza `## Skills`. Árbol limpio salvo `T22-review.md`.
- Localizadores E2E acotados a la región de la rejilla, al diálogo o al menú abierto, sin `.first()`.
- No pares entre cambios ni envíes avisos intermedios; «bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T22 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T22.md"`.
