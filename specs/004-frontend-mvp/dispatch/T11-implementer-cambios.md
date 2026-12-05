# Encargo T11 — implementer (cambios)

- Feature: 004-frontend-mvp
- ID: T11 (Selector de imagen, texto alternativo y contenido por actualizar)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t11-media-picker`
- HEAD de partida: `09d2050`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T11`
- Revisión: `specs/004-frontend-mvp/checkpoints/T11-review.md` (sin seguimiento; no la incluyas en commits)
- Alcance: el mismo de `dispatch/T11-implementer.md`.
- Coordinador: terminal `t6g`

## Cambios pedidos (los 7 bloqueantes de la revisión, verificados por el coordinador en el código)

1. **Avisos `staleContent` acumulados.**
   - Hoy `updated()` hace `stale = content` y el cierre hace `stale = []`, de modo que un segundo PATCH o cerrar el selector borra avisos pendientes.
   - Acumula por `type`+`id` (unión) y retira solo lo que se haya actualizado de verdad (`updated`).
   - Expón los pendientes al consumidor con una prop de retorno (`onstalechange(items)` o `bind:stale`), para que la pantalla siga mostrando el aviso después de cerrar el selector. Documéntalo en la cabecera.
   - Vitest o E2E: alt de A, luego crédito de B; el aviso de A sigue ahí.
2. **Resultado del re-render.**
   - Reinicia `result` y `error` al empezar cada operación.
   - Si una tanda falla, informa cuántas notas se actualizaron, cuántas se omitieron y cuántas quedaron **sin procesar**, y permite reintentar las que faltan.
   - Nunca muestres «Actualizadas: 0. Omitidas: 0» como si hubiera terminado.
   - Notas y textos del sitio llevan resultados separados.
   - E2E con una segunda tanda que falla.
3. **Rejilla obsoleta.** Mientras carga o tras un error de otra consulta, la rejilla anterior no se puede seleccionar: ocúltala o desactívala (`inert` o `aria-disabled`), con un esqueleto de proporción reservada. El error se muestra sin datos viejos que parezcan actuales. E2E con un GET retrasado y otro fallido.
4. **Pestañas.** Usa `ui/tabs` (T01), sin modificarlo: `tablist`/`tab`/`tabpanel`, flechas y foco visible.
5. **Jerarquía y selección.**
   - A 1280, el diálogo de biblioteca es más ancho (por ejemplo `max-w` de 3–4 columnas, con un token existente o una variable derivada) y la rejilla tiene más columnas.
   - La tarjeta seleccionada lleva borde `primary` y una marca (icono lucide `check` en una esquina), además del texto y de `aria-pressed`.
   - La acción de edición pasa a ser un botón de icono (lucide `pencil`) de ≥ 44 px dentro de la tarjeta, con nombre accesible «Editar texto alternativo y crédito de {nombre}».
   - A 375 la tarjeta sigue siendo compacta.
6. **Huecos y paginación.** Quita el hueco de ~90 px bajo la búsqueda y el que hay sobre los botones de edición; reserva solo lo que ocupa el estado real. La paginación muestra rango y total («1–20 de 134»), con `aria-live` cortés.
7. **Nombres accesibles.**
   - El botón de selección usa `originalName ?? altText ?? «Imagen sin nombre (subida el {fecha})»` y nunca queda vacío.
   - El de editar incluye ese mismo nombre.
   - Prueba E2E con un medio sin nombre ni alt.

Cubre además lo que la revisión vio sin probar:
- 401 → A-07 en el PATCH;
- subida `unconfirmed` (aviso, sin seleccionar);
- `Escape` y retorno de foco en el diálogo sobre diálogo.

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T11 pnpm --filter @fo/web test:e2e t11- --workers=2 && scripts/frontend/screenshots.sh T11 && scripts/frontend/screenshots.sh T11 --check`
- `FO_TASK=T11 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Mira las capturas de biblioteca, selección múltiple, edición y aviso a 375 y 1280.

## Reglas
- Commits acotados por bloque (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint: añade, no reescribas; actualiza `## Skills`. Árbol limpio salvo `T11-review.md` (no es tuyo).
- No pares entre cambios ni cortes el turno; «bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T11 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T11.md"`.
