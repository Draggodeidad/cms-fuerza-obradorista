# Encargo T23 — implementer (cambios, ronda 1)

- Rama: `feat/004-t23-album-editor`
- HEAD de partida: `ae38694`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T23`
- Revisión: `specs/004-frontend-mvp/checkpoints/T23-review.md` (sin commit; no lo edites ni lo añadas)
- Alcance: el de `dispatch/T23-implementer.md`.

## Cambios pedidos (verificados por el coordinador)

1. **Request-id perdido en conflicto (hallazgo 1).** En `galeria/[id]/+page.svelte`, ante `EDIT_CONFLICT` `apply` escribe `error` y luego `load(false)` lo borra; `ConflictDialog` no recibe `message`. Guarda el mensaje del conflicto (con su request-id) en estado propio y pásalo al diálogo. Además, deja de usar la variable global `requestId` compartida por todas las peticiones: asocia el id a la respuesta que lo produjo (p. ej. captúralo por petición en el `fetch` envuelto y devuélvelo junto al resultado). E2E con `page.route` que responda `EDIT_CONFLICT` con `x-request-id` → el diálogo muestra el id.
2. **Recarga fuera de la cola (hallazgo 2).** `load(false)` desde `MediaEdit` (`onupdated`/`onreload`) y desde el conflicto corre fuera de `serial`; un GET lento puede llegar después de una operación de foto y restaurar un álbum viejo con `updatedAt` obsoleto. Serializa esas recargas con `serial` o descarta respuestas obsoletas (token de secuencia). E2E con `page.route` que retrase el GET de recarga mientras se completa una operación de foto (orden inverso de respuestas) → se conserva el estado reciente.
3. **Evidencia móvil (hallazgo 3).** En las capturas de 375 la barra fija «Subir fotos» queda estampada a mitad de la página completa y tapa controles (`fotos`, `subiendo`, `error-foto`, `requisitos`, `ultima`). Captura de forma que se lean todos los controles (p. ej. ocultar la barra fija solo en capturas de página completa y añadir una captura del viewport con la barra en su sitio, o capturar por regiones). `reordenando` debe mostrar el estado de reordenación (durante el arrastre o el guardado del orden, p. ej. con `page.route` que retrase el `PATCH` del orden), en ambos tamaños. **Mira cada captura.**
4. **Menor:** el error inicial sin álbum no lleva icono como el resto de los estados de error; añádelo.

## No pedidos

- Request-id en errores de subida por foto (uploader compartido): fuera de alcance; se valora al cierre de la feature.
- Arrastre táctil y medición de latencia con 24+ fotos: no se exigen en esta ronda.

## Pruebas

- Las del encargo original, incluidas `FO_TASK=T23 pnpm --filter @fo/web test:e2e t23- --workers=2`, `scripts/frontend/screenshots.sh T23` y `--check`, `check`, `lint`, `test` y tokens. La suite completa la corre el coordinador al integrar.
- Checkpoint: añade una sección «Cambios ronda 1» (heredoc entre comillas) con lo hecho por punto.
- Commits acotados, sin push ni `Co-authored-by`. Árbol limpio salvo `T23-review.md` sin seguimiento.
- **No envíes avisos intermedios.** Al terminar: `hc send t6g "T23 implementer hecho: specs/004-frontend-mvp/checkpoints/T23.md"`.
