# Encargo T13 — reviewer

- Feature: 004-frontend-mvp
- ID: T13 (Lista reordenable accesible)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `4a3ee4eda78933b873100acd379d54ca110bf765`
- Rama: `feat/004-t13-reorder`
- HEAD a revisar: `c8e8834`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T13`
- Documentos: tarjeta T13, `spec.md` (CA-40, CA-43, CA-44, CA-56, CA-57), `plan.md` (§Protocolo de diseño en tres capas), `apps/web/AGENTS.md`, `DESIGN.md` (línea 347 y movimiento), inventario (C-20, P-07, P-09), `docs/frontend/skills.md` y `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T13-implementer.md`
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T13-review.md` y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T13/review/`. Puerto 5213; ciérralo.

1. Lee completas las skills que `docs/frontend/skills.md` marca para el reviewer (Taste Skill, Impeccable con `craft-floor`, `audit` y `critique`, `emil-design-eng` y `review-animations` con `STANDARDS.md`). Un solo contexto, con su banner; registro en `## Skills`.
2. Corre Vitest, `check-tokens` y `test:e2e t13-` (axe). La VB completa la corrió el coordinador en verde (10:33 CST).
3. Revisa a fondo el componente: carreras (guardado, cambios externos de `items` durante un arrastre o un guardado, desmontar), el elemento sombra de `svelte-dnd-action`, foco tras mover con ratón y teclado, teclado sobre el asa, anuncios repetidos, scroll durante el arrastre y con pulsación larga, lista vacía o de un elemento, 50 elementos, etiquetas largas a 375, rejilla con fotos. ¿La pueden usar T23 (fotos) y T25 (redes) sin modificarla?

## Ya visto por el coordinador (no lo repitas; amplía si hay más)
a. `DESIGN.md` 347: el elemento levantado no sube 2px ni lleva sombra, y los demás no se recolocan con `enter` (`dropAnimationDisabled`, sin `animate:flip`); con movimiento reducido, sin transformaciones. b. El asa tiene teclado propio de la librería, sin anuncio (`autoAriaDisabled`): dos caminos de teclado, uno mudo. c. La captura `levantado` no muestra el levantamiento y `botones-movil` es idéntica a `lista`. d. Los textos de demostración van dentro de `reorderText` y llegan a producción. e. La demostración usa un `input` nativo en vez de `ui/checkbox`.

Clasifica: **bloqueante** (contradice `DESIGN.md`, accesibilidad, estado faltante, contrato, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T13 reviewer hecho: specs/004-frontend-mvp/checkpoints/T13-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
