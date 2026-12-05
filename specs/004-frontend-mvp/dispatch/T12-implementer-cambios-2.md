# Encargo T12 — implementer (cambios, ronda 3)

- Feature: 004-frontend-mvp
- ID: T12 (Editor de contenido Tiptap) — camino crítico
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t12-editor`
- HEAD de partida: `7a07512`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T12`
- Revisión: `specs/004-frontend-mvp/checkpoints/T12-review.md`, sección `## Ronda 2` (sin seguimiento; no la incluyas en commits, ni `evidence/T12/review*/`)
- Alcance: el mismo de `dispatch/T12-implementer.md`.
- Coordinador: terminal `t6g`

## Cambio pedido (verificado por el coordinador; único bloqueante que queda)

1. **Etiqueta fuera del marco.** En `editor.svelte:325`, `:336` y `:456`, el borde va en todo `.editor-shell`, así que «Contenido» queda dentro del campo. Ponlo encima del marco, como las etiquetas de los demás campos del catálogo (mismo estilo y separación), y conserva `aria-labelledby`. El borde envuelve solo la barra y el área editable.
2. **Reserva de la barra móvil.** En `:604`, los 64 px de `padding-bottom` van en `.editor-content`, fuera de `.tiptap`. Quedan dentro del borde y parecen espacio de escritura que no lo es. Elige una de dos:
   - que la reserva sea parte del área editable (el `padding-bottom` en `.tiptap`, de modo que un toque ahí coloque el cursor al final);
   - o que quede fuera del marco.

   Conserva el desplazamiento del final del documento por encima de la barra fija. Comprueba «Vacío» y el final de un documento largo, con y sin foco, a 375.
3. Quita el hueco de ~60 px entre la etiqueta y el primer párrafo si todavía existe.

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T12 pnpm --filter @fo/web test:e2e t12- t04- --workers=2 && scripts/frontend/screenshots.sh T12 && scripts/frontend/screenshots.sh T12 --check`
- `FO_TASK=T12 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final; el arrastre de `t13-` es intermitente y tiene su `fix` T42) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Mira las capturas a 375 y 1280: vacío sin foco, vacío con foco en móvil, documento completo.

## Reglas
- Commit acotado (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint: añade, no reescribas. Árbol limpio salvo `T12-review.md` y `evidence/T12/review*/`.
- Al terminar o bloquearte: `hc send t6g "T12 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T12.md"`.
