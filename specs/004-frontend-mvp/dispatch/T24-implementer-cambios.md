# Encargo T24 — implementer (cambios, ronda 1)

- Rama: `feat/004-t24-media-library`
- HEAD de partida: `37a7c29`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T24`
- Revisión: `specs/004-frontend-mvp/checkpoints/T24-review.md` (sin commit; no lo edites ni lo añadas)
- Alcance: el de `dispatch/T24-implementer.md`.

## Cambios pedidos (verificados por el coordinador)

1. **Hoja de detalle a pantalla completa en móvil (hallazgo 1).** `medios/+page.svelte`: `Sheet.Content class="w-full … sm:w-3/4"` pierde contra `data-[side=right]:w-3/4` del componente compartido; a 375 se ve una cuarta parte de la rejilla. Corrige la anchura desde la llamada de T24 (clase de igual especificidad, p. ej. `data-[side=right]:w-full` con su variante `sm:`), sin tocar `ui/sheet`. E2E que mida el rectángulo de la hoja a 375 (ancho = viewport).
2. **Eliminar ligado a la imagen correcta (hallazgo 2).** `prepareDelete` continúa tras `await loadUsage(...)` aunque la respuesta se haya descartado por cambio de detalle, y `remove` usa el `selected` vigente. Captura id y secuencia al iniciar; después de cada `await` comprueba que siguen vigentes y, si no, aborta; la confirmación y el `DELETE` usan el mismo id capturado. Una respuesta tardía de `DELETE` no debe cerrar ni modificar un detalle distinto. E2E con `page.route` que retrase el GET de usos: eliminar en A, cambiar a B antes de la respuesta → no se abre la confirmación para B.
3. **El aviso 404 no desplaza controles (hallazgo 3).** `missingError` se inserta encima del buscador y lo empuja. Colócalo donde no mueva lo que ya se puede tocar (p. ej. debajo de la búsqueda/rejilla o en un espacio reservado) y comprueba en E2E con respuesta de detalle demorada que la posición del buscador no cambia.
4. **Evidencia del detalle completa (hallazgo 4).** `detalle-1280` se corta antes de las acciones y los usos. Captura la hoja completa (o vistas complementarias legibles) en ambas anchuras; incluye el detalle «en uso» con sus usos visibles. Valora limitar la altura de la vista previa de la imagen dentro de la hoja para que datos y acciones queden a la vista (tokens de `DESIGN.md`). **Mira cada captura.**

## Pruebas

- Las del encargo original, incluidas `FO_TASK=T24 pnpm --filter @fo/web test:e2e t24- --workers=2`, `scripts/frontend/screenshots.sh T24` y `--check`, `check`, `lint`, `test` y tokens. La suite completa la corre el coordinador al integrar.
- Checkpoint: añade una sección «Cambios ronda 1» (heredoc entre comillas) con lo hecho por punto.
- Commits acotados, sin push ni `Co-authored-by`. Árbol limpio salvo `T24-review.md` sin seguimiento.
- **No envíes avisos intermedios.** Al terminar: `hc send t6g "T24 implementer hecho: specs/004-frontend-mvp/checkpoints/T24.md"`.
