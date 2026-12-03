# Encargo T20 — implementer (cambios, ronda 2)

- Rama: `feat/004-t20-post-editor` · HEAD de partida: `230cc55`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T20`
- Revisión: `specs/004-frontend-mvp/checkpoints/T20-review.md` (§Ronda 2; sin seguimiento)
- Alcance: el de `dispatch/T20-implementer.md`.

## Cambios pedidos (verificados por el coordinador)

1. **Un solo aviso por transición** (`post-editor.svelte:437` y `:472`). `transition` llama a `save()`, que muestra «Cambios guardados.», y después muestra el aviso de la transición. Añade a `save` un modo silencioso (p. ej. `save({ silent: true })`) que no muestre el toast de éxito, y úsalo desde `transition`; los errores del guardado sí se muestran.
2. **Pruebas E2E:**
   - con cambios, archivar (o publicar) muestra exactamente un toast de éxito (cuenta los toasts de la región del toaster);
   - con `page.route`, el guardado previo tiene éxito y la transición falla (p. ej. 409 `INVALID_TRANSITION` o 500): se ve el error, el indicador no queda en «Guardando», el título guardado persiste y una edición posterior se guarda sin `EDIT_CONFLICT`.

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && scripts/frontend/check-tokens.sh && FO_TASK=T20 pnpm --filter @fo/web test:e2e t20- --workers=2`

## Reglas
- Commit acotado (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint: añade, no reescribas. Árbol limpio salvo `T20-review.md`.
- Sin avisos intermedios. Al terminar o bloquearte: `hc send t6g "T20 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T20.md"`.
