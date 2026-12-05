# Encargo T01 — implementer (cambios 4, textos y toast)

- Feature: 004-frontend-mvp
- ID: T01
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `9236c9100738a78aa2024930c92113f4ddc81317`
- Rama: `feat/004-t01-tokens`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T01`
- Alcance y prohibiciones: los de `dispatch/T01-implementer.md`. No toques `T01-review.md`.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T01.md`
- Coordinador: terminal `t6g`

El coordinador miró `00d111b` en navegador (375 y 1280): las seis correcciones están bien. Quedan tres puntos; corrige solo esto:

1. **Textos dentro de componentes** (`AGENTS.md`: van en `packages/shared/src/ui-text`): `date-picker.svelte` escribe «Selecciona una fecha» y «Limpiar fecha». Pásalos a `common.ts`. Los `aria-label` de los botones anterior/siguiente del calendario y del selector de mes/año, si salen en inglés por defecto de bits-ui, también en español desde `common.ts`. Repasa el resto de `ui/**` con el mismo criterio.
2. **Toast:** el botón de cerrar sale a la izquierda, antes del icono, con `aria-label="Close toast"`, y la región se anuncia como «Notifications». Colócalo al final (derecha) y fija `closeButtonAriaLabel` y `containerAriaLabel` en `sonner.svelte` desde `common.ts`. Icono de cerrar de 16px con contraste; si hay acción y cierre, la acción va antes.
3. **`Input type="file"`:** el texto queda pegado arriba del campo. Céntralo en vertical y da al botón nativo (`file:`) el tratamiento del sistema, con tokens, en 44px.

Comprueba en navegador (ruta temporal en 5201, borrada antes del commit). Verificación: `pnpm lint && pnpm typecheck && pnpm --filter @fo/web test && pnpm --filter @fo/shared test && pnpm build && scripts/frontend/check-tokens.sh && scripts/sdd/check.sh`. Commit, checkpoint con la fecha y el último commit al día en la cabecera, y aviso: `hc send t6g "T01 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T01.md"`.
