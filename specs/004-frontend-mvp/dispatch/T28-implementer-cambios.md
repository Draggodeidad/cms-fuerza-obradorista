# Encargo T28 — implementer (cambios)

- Feature: 004-frontend-mvp
- ID: T28 (P-13 Bitácora)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t28-audit`
- HEAD de partida: `80203a2`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T28`
- Revisión: `specs/004-frontend-mvp/checkpoints/T28-review.md` (sin seguimiento; no la incluyas en commits)
- Alcance: el mismo de `dispatch/T28-implementer.md`. **No toques `data-table`** (es de T08; su paginación móvil y la tarjeta anidada van en el `fix` T43).
- Coordinador: terminal `t6g`

## Cambios pedidos (verificados por el coordinador)

1. **Detalle en un diálogo.**
   - Hoy el detalle se abre dentro de la celda «Resumen» (`bitacora/+page.svelte:201`). La fila crece y las demás celdas quedan centradas, lejos de su encabezado.
   - La tabla de T08 no admite filas expandidas a lo ancho, y el inventario prevé «Diálogos o subpantallas: detalle de registro». Muestra el detalle en un diálogo: `ui/dialog`, a pantalla completa a 375, con el título «Detalle del registro» y el resumen.
   - Contenido del diálogo: fecha, acción, usuario, elemento, IP, `metadata` traducida, y las acciones «Ver elemento», «Filtrar por este usuario» y «Filtrar por este elemento».
   - Al cerrar, el foco vuelve al botón que lo abrió.
   - Las celdas de la tabla quedan alineadas arriba.
2. **Botón «Ver detalle» reconocible.** `audit/detail.svelte:64` usa la variante fantasma sin indicador. Usa `buttonVariants({ variant: 'outline' })` (o un icono con nombre accesible), con objetivo de ≥ 44 px.
3. **Error de validación sin datos viejos.**
   - En `+page.svelte:110`, un 400 `VALIDATION_ERROR` actualiza `dateErrors` pero deja `rows` y `total` de la consulta anterior bajo la nueva URL.
   - Al fallar cualquier consulta, vacía filas y total. La paginación no muestra un rango.
   - Muestra el error de forma visible fuera de la hoja de filtros en móvil (aviso con icono sobre la tabla, además del error en el campo `to`).
   - E2E: consulta buena → cambiar a un rango inválido que responde 400 → no quedan filas.
4. **Medida de 44 px en la E2E.** `t28-audit.e2e.ts:275` falla en escritorio con 43.99997 frente a 44. Compara con tolerancia subpíxel (`>= 44 - 0.01`) o redondea, y sigue midiendo objetivos reales.
5. **Sugerencias aceptadas:**
   - Correo sin `break-all`: usa `break-words` (cortes naturales) y un ancho de columna suficiente.
   - Filtro de usuario: si `ui/**` no tiene combobox con búsqueda, alinea la búsqueda y el selector en la misma fila de filtros (búsqueda con su etiqueta a la izquierda del selector «Usuario», o dentro del mismo grupo), sin descuadrar los demás. No inventes un primitivo nuevo.

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T28 pnpm --filter @fo/web test:e2e t28- --workers=2 && scripts/frontend/screenshots.sh T28 && scripts/frontend/screenshots.sh T28 --check`
- `FO_TASK=T28 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Mira las capturas a 375 y 1280: datos, detalle (diálogo), rango inválido, filtros.

## Reglas
- Commits acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint: añade, no reescribas; actualiza `## Skills`. Árbol limpio salvo `T28-review.md`.
- Localizadores E2E acotados a la región, al diálogo, a la hoja o al listbox abierto, sin `.first()`.
- No pares entre cambios; «bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T28 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T28.md"`.
