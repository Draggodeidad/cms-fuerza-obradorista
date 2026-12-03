# Encargo T19 — implementer (cambios)

- Feature: 004-frontend-mvp
- ID: T19 (P-03 Listado de notas)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t19-posts-list`
- HEAD de partida: `41ac795`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T19`
- Revisión: `specs/004-frontend-mvp/checkpoints/T19-review.md` (sin seguimiento; no la incluyas en commits)
- Alcance: el mismo de `dispatch/T19-implementer.md`. **No toques `data-table`** (es de T08).
- Coordinador: terminal `t6g`

## Cambios pedidos (verificados por el coordinador)

1. **Título.**
   - `notas/+page.svelte:260`: el enlace usa `text-primary underline` y no tiene límite, así que ocupa 6 líneas a 1280 y 17 a 375. Además, `DESIGN.md` reserva el guinda del CMS para la acción principal y la navegación activa.
   - Usa tinta (`text-ink`) con peso de etiqueta. El subrayado aparece al pasar el ratón y con foco visible; si no hay subrayado permanente, deja otra señal de enlace clara.
   - Limita el título a 2 líneas (`line-clamp-2`), con el título completo en el nombre accesible y en `title`.
2. **Marcador sin portada.**
   - `:251`: el marcador `bg-surface-sunken` se confunde con el fondo y la fila parece tener un hueco.
   - Pon un marcador neutro reconocible: icono de imagen de `@lucide/svelte` con `aria-hidden` y un borde `rule` sobre `surface-sunken`. Mismo tamaño reservado.
3. **Alineación.** La miniatura va arriba junto al título (`items-start`), no centrada en vertical.
4. **Columnas y badges (sugerencia aceptada).**
   - Que «Autor» no se parta con espacio de sobra; ajusta los anchos de columna desde tu configuración de columnas, no desde T08.
   - Estado y categoría usan tratamientos distintos y desparejos. El estado conserva `admin/base/status-badge`. La categoría va como texto de metadato (`text-muted`) o con un badge neutro coherente; elige uno y justifícalo en `## Skills`.

La tarjeta móvil dentro de otro contenedor con borde viene de `data-table` (T08). El coordinador la corrige en un `fix` aparte (T43): no la toques ni la compenses aquí.

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T19 pnpm --filter @fo/web test:e2e t19- --workers=2 && scripts/frontend/screenshots.sh T19 && scripts/frontend/screenshots.sh T19 --check`
- `FO_TASK=T19 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Mira las capturas a 375 y 1280, con títulos largos, sin portada y con portada.

## Reglas
- Commits acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint: añade, no reescribas; actualiza `## Skills`. Árbol limpio salvo `T19-review.md`.
- Localizadores E2E acotados a la región de la tabla, al diálogo o al menú abierto, sin `.first()`.
- No pares entre cambios; «bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T19 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T19.md"`.
