# Encargo T08 — implementer (cambios)

- Feature: 004-frontend-mvp
- ID: T08 (Tabla con filtros y paginación)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t08-data-table`
- HEAD de partida: `820343a`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T08`
- Revisión: `specs/004-frontend-mvp/checkpoints/T08-review.md` (sin seguimiento; no la incluyas en commits)
- Alcance: el mismo de `dispatch/T08-implementer.md`. Recuerda: sin orden en la URL; el orden es el fijo de cada endpoint.
- Coordinador: terminal `t6g`

## Cambios pedidos (verificados por el coordinador)

1. **URL inválida o fuera de rango.**
   - Normaliza `page` y `pageSize` en una sola función compartida (enteros estrictos; `pageSize` de 1 a 50) antes de consultar, y corrige la URL con `replaceState`.
   - Si `page` pasa de la última página con `total > 0`, lleva a la última página en vez de mostrar el vacío.
   - El selector de tamaño refleja cualquier valor válido que llegue por URL.
   - E2E con `?page=99`, `?page=2abc` y `?pageSize=999`.
2. **Filtros para todas las pantallas consumidoras.**
   - Búsqueda opcional (`search?: { param, label } | false`), porque la bitácora no admite `q`.
   - Filtros con un `snippet` tipado además de la lista de opciones estática, para que P-13 pueda poner fechas `from`/`to`, usuario, acción y entidad (`docs/api/audit.md`).
   - Textos de vacío con y sin filtros configurables por el consumidor.
   - Ejemplo en `/dev/ui` con una configuración tipo bitácora sin búsqueda.
   - Documenta la API en la cabecera.
3. **Controles del sistema.** `ui/select` en lugar de los `<select>` nativos e `Input` de `ui/input` con la tipografía de control (`body-md`, no `label-sm`), conservando etiqueta, foco y ≥ 44 px.
4. **Badge de estado en la demostración.** Usa `admin/base/status-badge` con estados reales.
5. **Columna de acciones.** Encabezado visible y ancho ajustado al botón, alineada al final, para dejar el espacio al contenido.
6. **Sugerencias aceptadas:**
   - En móvil, la tarjeta tiene encabezado con título y badge; las etiquetas quedan solo para metadatos que las necesiten.
   - La paginación muestra «Página n de m».
   - Al navegar por el historial o cambiar filtro o página, cancela el temporizador de búsqueda pendiente, para no aplicar una consulta vieja (E2E).

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T08 pnpm --filter @fo/web test:e2e t08- --workers=2 && scripts/frontend/screenshots.sh T08 && scripts/frontend/screenshots.sh T08 --check`
- `FO_TASK=T08 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Mira las capturas a 375 y 1280 (datos, filtros, vacío, error y el ejemplo tipo bitácora).

## Reglas
- Commits acotados por bloque (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint: añade, no reescribas; actualiza `## Skills`. Árbol limpio salvo `T08-review.md` (no es tuyo).
- No pares entre cambios ni cortes el turno; «bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T08 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T08.md"`.
