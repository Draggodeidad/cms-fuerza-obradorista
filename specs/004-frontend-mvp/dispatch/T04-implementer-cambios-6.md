# Encargo T04 — implementer (cambios 6, prueba de objetivos)

- Feature: 004-frontend-mvp
- ID: T04
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `cffe32e372c3fed67c6a3ce663e2c85a294590d8`
- Rama: `feat/004-t04-dev-ui`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T04`
- Alcance: solo `apps/web/e2e/t04-catalog.e2e.ts` y el checkpoint. No toques `T04-review.md`.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T04.md`
- Coordinador: terminal `t6g`

Partes de `ee7f324`. Único punto: `expectTargets` descarta lo que está fuera de la pantalla, así que la llamada sobre la página solo mide el último tramo. Debe desplazar cada control (`scrollIntoView({ block: 'center', behavior: 'instant' })`), también dentro de superficies con desplazamiento propio, y medirlo ahí con la comprobación de impacto que ya existe; solo se omite lo que no se ve (sin tamaño, `visibility: hidden`, `aria-hidden`, deshabilitado). Incluye `[role="combobox"]` y `[role="button"]`. Afirma además que midió un mínimo razonable de controles en la página (el coordinador contó 99 en total, todos ≥ 44 px, en 375 y 1280), para que un filtro vacío no pase. Comprueba que falla con un control de menos de 44 px fuera de la pantalla (prueba temporal, sin comprometer) y anótalo.

Verificación: `pnpm --filter @fo/web check && pnpm --filter @fo/web test:e2e t04- && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`. Commit en español sin `Co-authored-by`, árbol limpio salvo `T04-review.md`. Si aparece un control realmente menor, es bloqueo: di cuál. Aviso al final: `hc send t6g "T04 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T04.md"`.
