# Encargo T14 — reviewer, segunda ronda

- Feature: 004-frontend-mvp
- ID: T14 (Estado editorial: transiciones, requisitos y dirección)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `d9649be` · primera revisión sobre `9bd1b53`
- Rama: `feat/004-t14-editorial`
- HEAD a revisar: `52bb036`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T14`
- Documentos: la primera revisión `specs/004-frontend-mvp/checkpoints/T14-review.md`, `specs/004-frontend-mvp/dispatch/T14-implementer-cambios.md`, el checkpoint `specs/004-frontend-mvp/checkpoints/T14.md`, tarjeta T14, `spec.md` (CA-41, CA-43, CA-44, CA-56, CA-57), `docs/api/posts.md` y `docs/api/albums.md` (transiciones, `PUBLISH_REQUIREMENTS`, `post_slug_redirect`), `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T14-review.md`; **añade** al final `## Segunda revisión — <fecha de scripts/sdd/now.sh>` sin borrar la primera (heredoc entre comillas). Capturas propias sin commit en `specs/004-frontend-mvp/evidence/T14/review-2/`. Puerto 5214; ciérralo.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Revisa `9bd1b53..HEAD`: el diff debe caer en el alcance de T14.
3. Para cada bloqueante de la primera revisión y cada punto del encargo de cambios (incluido el 2: `details.missing` llega al consumidor con `onrequirements`): **resuelto** o **no resuelto**, con la reproducción usada. Comprueba que las pruebas nuevas fallarían sin la corrección.
4. Puntos a mirar con atención:
   - `slug-field.svelte`: el `Input` interno ahora lleva `border-0 bg-transparent outline-none`. Comprueba que el estado inválido (`aria-invalid`) sigue siendo visible en el contenedor, que el foco con teclado se ve (contraste del contorno con `DESIGN.md`) y que no hay desborde a 375;
   - `requirements.svelte`: el foco al encabezado cuando aparece el panel no debe robar el foco en cada cambio de `missing` (solo al aparecer) y debe tener sentido para T20 y T26, que lo usarán en un editor con el foco en un botón «Publicar»;
   - `transitions.svelte`: con `PUBLISH_REQUIREMENTS` ya no se muestra el `message`; confirma que el panel lo sustituye y que otros errores (`INVALID_TRANSITION`, `EDIT_CONFLICT`) siguen mostrándose;
   - el hueco bajo las acciones desapareció sin que aparecer un mensaje mueva lo que el usuario está tocando.
5. Corre Vitest, `check-tokens` y `FO_TASK=T14 pnpm --filter @fo/web test:e2e t14- --workers=4` (axe).
6. Diseño frente a `DESIGN.md` en 375 y 1280 con las capturas nuevas.

Clasifica: **bloqueante** o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito (aprobada o cambios). Termina todo antes de avisar: `hc send t6g "T14 reviewer-2 hecho: specs/004-frontend-mvp/checkpoints/T14-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
