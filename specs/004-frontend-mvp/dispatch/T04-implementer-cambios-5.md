# Encargo T04 — implementer (cambios 5, desborde móvil)

- Feature: 004-frontend-mvp
- ID: T04
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `cffe32e372c3fed67c6a3ce663e2c85a294590d8`
- Rama: `feat/004-t04-dev-ui`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T04`
- Alcance: solo `apps/web/src/routes/dev/ui/sections/_fields.svelte`, `apps/web/e2e/t04-*.e2e.ts`, `specs/004-frontend-mvp/evidence/T04/**` y el checkpoint. No toques `T04-review.md` ni `ui/**`.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T04.md`
- Coordinador: terminal `t6g`

Partes de `49fb3c3`. El bloqueo del selector móvil **no es de `ui/select`** (medido por el coordinador a 375 px): `ml-touch-target pl-sm` en la ayuda y el error de casilla e interruptor, que ya ocupan el ancho completo, desborda hasta 403 px (`documentElement.scrollWidth` 404). Al abrir una capa, el bloqueo de scroll interpreta esos 29 px como barra, pone `padding-right: 29px` en `body`, la página cambia de alto y el disparador sale de la pantalla. Afecta igual a diálogo y hoja.

1. Alinea ayuda y error con la etiqueta sin desbordar (sangría con `padding` o dentro del contenedor de la etiqueta, no `margin` sobre un elemento de ancho completo). La casilla y el interruptor tienen sangrías distintas: en la casilla, ayuda y error comparten la de **su** etiqueta (hoy el error quedó distinto de la ayuda).
2. E2E a 375: `documentElement.scrollWidth` ≤ `clientWidth` con la página cargada; y que abrir el selector no cambie la posición de su disparador. Que el E2E completo pase sin cambiar la prueba del selector.
3. Checkpoint: devuelve la tabla `## Skills` completa (Taste Skill, Impeccable con su banner, Emil Kowalski; corregido, descartado, propuestas) que había en `8178c98` y añade lo de estos retoques. Quita el bloqueo.

Verificación: `pnpm --filter @fo/web check && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && pnpm --filter @fo/web test:e2e t04- && scripts/frontend/screenshots.sh T04 && scripts/frontend/screenshots.sh T04 --check && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`. Mira `campos-375` y `campos-1280`. Commits en español sin `Co-authored-by`, árbol limpio salvo `T04-review.md`. Un solo turno; avisa solo al final: `hc send t6g "T04 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T04.md"`.
