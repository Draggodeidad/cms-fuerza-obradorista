# Encargo T20 — implementer (cambios)

- Feature: 004-frontend-mvp
- ID: T20 (P-04 Editor de nota)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t20-post-editor`
- HEAD de partida: `f1bc254`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T20`
- Revisión: `specs/004-frontend-mvp/checkpoints/T20-review.md` (sin seguimiento; no la incluyas en commits)
- Alcance: el mismo de `dispatch/T20-implementer.md`. No toques componentes de otras tareas (`slug-field`, `status-badge`, `editor`, `dialogs`…).
- Coordinador: terminal `t6g`

## Cambios pedidos (verificados por el coordinador)

1. **No perder cambios en las transiciones** (`post-editor.svelte:432`–`:460`).
   - Hoy solo «Publicar» guarda antes; archivar, despublicar y restaurar pasan la respuesta a `apply` y descartan los cambios locales sin aviso.
   - Con cambios sin guardar, **toda** transición guarda primero (si el guardado falla, no se hace la transición y se muestra el error); después aplica la respuesta.
   - E2E: editar el título sin guardar y archivar, despublicar y restaurar: el título editado persiste en el servidor y en pantalla.
2. **Portada inexistente visible** (`:614`).
   - Con `details.mediaIds` que incluye la portada, además de `aria-invalid`: borde y mensaje de error con icono junto a «Portada» (por ejemplo, «Esta imagen ya no existe en la biblioteca. Elige otra.», en `ui-text`), asociado con `aria-describedby`, y foco/apertura de la hoja en móvil como en el cuerpo.
   - E2E con `page.route` que devuelve ese ID en un PATCH: mensaje visible en escritorio y en la hoja móvil.
3. **Foco del error de categoría** (`:155`–`:173`).
   - `categoryId` (en `details[].path` o `details.fields`) debe ir a `post-category`; en móvil abre la hoja y enfoca. Revisa que el mapa campo → ID cubra todos los campos del formulario (título, resumen, slug, categoría, portada, SEO, cuerpo) y no dependa de `post-${key}`.
   - E2E: error de categoría al guardar → foco en el control, en 1280 y 375.
4. **Hoja «Detalles» sin texto repetido** (`:539` y `:821`).
   - Título de la hoja «Detalles»; la descripción dice para qué sirve (por ejemplo, «Estado, dirección, categoría, portada y SEO de la nota.») o va visualmente oculta; sin el `h2` interior repetido dentro de la hoja (consérvalo en la columna de escritorio).
5. **Evidencia móvil de portada** (`t20.shots.ts:188`).
   - Espera a que la imagen de portada esté decodificada (`img.decode()` o `naturalWidth > 0`) antes de capturar. Comprueba en el navegador que la portada se ve en la hoja a 375.
6. **Sugerencias aceptadas.**
   - «Categoría» con `ui/select` (como el resto del panel), conservando el foco del punto 3 y la etiqueta asociada.
   - La columna de detalles en escritorio sobre una superficie propia (`bg-surface`, borde `rule`, `rounded-md`, padding de tokens), para agrupar los controles y que el badge «Borrador» se lea como badge y no como texto suelto. En la hoja móvil no hace falta.
   - El hueco tras la ayuda del slug viene de `slug-field` (T14): no lo toques; anótalo en el checkpoint.

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T20 pnpm --filter @fo/web test:e2e t20- --workers=2 && scripts/frontend/screenshots.sh T20 && scripts/frontend/screenshots.sh T20 --check`
- `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh && node scripts/frontend/bundle-budget.mjs`. La suite completa no hace falta en esta ronda (la corre el coordinador al integrar; tu base es anterior a T42).
- Mira las capturas a 375 y 1280: borrador, hoja de detalles, requisitos, error de portada y de categoría.

## Reglas
- Commits acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint: añade, no reescribas (heredoc entre comillas); actualiza `## Skills`. Árbol limpio salvo `T20-review.md`.
- Localizadores E2E acotados a su región, diálogo u hoja, sin `.first()`.
- No pares entre cambios ni envíes avisos intermedios; «bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T20 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T20.md"`.
