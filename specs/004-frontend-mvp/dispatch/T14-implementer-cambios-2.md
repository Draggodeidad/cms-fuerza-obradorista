# Encargo T14 — implementer (cambios, ronda 2)

- Feature: 004-frontend-mvp
- ID: T14 (Estado editorial: transiciones, requisitos y dirección)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t14-editorial`
- HEAD de partida: `52bb036`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T14`
- Revisión: `specs/004-frontend-mvp/checkpoints/T14-review.md`, sección «Segunda revisión» (sin seguimiento; no la incluyas en commits, ni `evidence/T14/review-2/`)
- Alcance: el mismo de `dispatch/T14-implementer.md`.
- Coordinador: terminal `t6g`

La segunda revisión da por resueltos los demás puntos. Queda uno (verificado por el coordinador):

1. **Campo de dirección: estado inválido y foco** (`slug-field.svelte:37` y `:48`).
   - Con `border-0` en el `Input`, su borde de error mide 0, y el contenedor sigue con borde neutral aunque haya `aria-invalid=true`. Aplica el estado inválido al contenedor: borde de error, el mismo tratamiento que `ui/input` con `aria-invalid`.
   - El contenedor usa `outline-primary` (guinda). `DESIGN.md` exige el anillo `focus` (`#1F4FD1`), azul a propósito. Usa el mismo anillo que `ui/input`: copia sus clases de foco y cámbialas a `focus-within`.
   - Quita el contorno nativo parcial del input interno, para que haya **un solo** foco visible.
   - Prueba E2E con estilos computados: con un valor inválido, el contenedor tiene el color de borde de error. Con foco por teclado (`Tab`), el contenedor tiene el anillo del color `focus` y el input no tiene contorno propio. Comprueba los dos a 375 y 1280.

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T14 pnpm --filter @fo/web test:e2e t14- --workers=4 && scripts/frontend/screenshots.sh T14 && scripts/frontend/screenshots.sh T14 --check`
- `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`. La suite E2E completa no hace falta en esta ronda: el coordinador corre la integrada.
- Mira las capturas de la dirección (válida, inválida y con foco) a 375 y 1280.

## Reglas
- Commits acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint: añade, no reescribas; actualiza `## Skills`. Árbol limpio salvo `T14-review.md` y `evidence/T14/review-2/` (no son tuyos).
- No pares entre cambios ni cortes el turno; «bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T14 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T14.md"`.
