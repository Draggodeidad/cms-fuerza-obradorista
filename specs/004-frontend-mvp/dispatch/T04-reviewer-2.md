# Encargo T04 — reviewer (segunda pasada, delta)

- Feature: 004-frontend-mvp
- ID: T04
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `cffe32e372c3fed67c6a3ce663e2c85a294590d8` · Delta a revisar: `2b42f31..HEAD`
- Rama: `feat/004-t04-dev-ui`
- HEAD a revisar: `ee7f324`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T04`
- Documentos: tarjeta T04, `spec.md` (CA-31, CA-43, CA-44, CA-56, CA-57), `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`, y los encargos `T04-implementer-cambios-2.md`, `-3.md`, `-4.md` y `-5.md` en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/`
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T04-review.md` (añade una sección `## Segunda pasada`, sin borrar la primera) y capturas propias sin commit en `evidence/T04/review/`. Puerto 5204; ciérralo.

1. Comprueba uno por uno que tus 6 bloqueantes anteriores están resueltos. Descartados por el coordinador: texto nativo de `type=file` (lo cubre T10) y prueba aislada de `csr` (la cubre T03); no los repitas.
2. Revisa los componentes de `ui/**` que cambiaron como API para T05–T28: accesibilidad, teclado, solo lectura, deshabilitado, error, sin regresiones en otros usos.
3. Corre Vitest, `check-tokens` y `test:e2e t04-` (con axe). Mira tus capturas a 375 y 1280 de campos, controles, estados, diálogo y hoja.
4. `## Skills` de la segunda pasada (Taste Skill, Impeccable, Emil Kowalski con review-animations), en un solo contexto y con su banner.

Clasifica: **bloqueante** (contradice `DESIGN.md`, accesibilidad, estado faltante, contrato, problema visual evidente) o **sugerencia**, con archivo:línea y reproducción. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T04 reviewer hecho: specs/004-frontend-mvp/checkpoints/T04-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
