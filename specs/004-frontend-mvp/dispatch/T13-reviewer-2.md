# Encargo T13 — reviewer (segunda pasada, delta)

- Feature: 004-frontend-mvp
- ID: T13
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `4a3ee4eda78933b873100acd379d54ca110bf765` · Delta a revisar: `c8e8834..HEAD`
- Rama: `feat/004-t13-reorder`
- HEAD a revisar: `5211e14`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T13`
- Documentos: tarjeta T13, `spec.md` (CA-40, CA-43, CA-44, CA-56, CA-57), `apps/web/AGENTS.md`, `DESIGN.md` (movimiento y línea 347), `docs/frontend/skills.md`, y los encargos `T13-implementer-cambios.md` y `T13-implementer-cambios-2.md` en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/`
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T13-review.md` (añade `## Segunda pasada`, sin borrar la primera) y capturas propias sin commit en `evidence/T13/review/`. Puerto 5213; ciérralo.

1. Comprueba uno por uno tus 5 bloqueantes anteriores y los a–e del coordinador.
2. Revisa el componente como API para T23 (fotos) y T25 (redes): carreras con guardado y arrastre, sombra, foco, anuncios, teclado, táctil y desplazamiento, movimiento reducido, desmontaje. Busca regresiones que hayan introducido los cambios (p. ej. el bloqueo propio de `dndzone`, `pointerZone`, la curva de `flip`).
3. Corre Vitest, `check-tokens` y `FO_TASK=T13 pnpm --filter @fo/web test:e2e t13-` (axe). Mira tus capturas a 375 y 1280.
4. `## Skills` de la segunda pasada (Taste Skill, Impeccable, Emil Kowalski con review-animations), un solo contexto, con banner.

Clasifica: **bloqueante** (contradice `DESIGN.md`, accesibilidad, estado faltante, contrato, problema visual evidente) o **sugerencia**, con archivo:línea y reproducción. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T13 reviewer hecho: specs/004-frontend-mvp/checkpoints/T13-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
