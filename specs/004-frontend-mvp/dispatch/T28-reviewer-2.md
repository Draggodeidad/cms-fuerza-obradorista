# Encargo T28 — reviewer (ronda 2)

- Feature: 004-frontend-mvp
- ID: T28 (P-13 Bitácora)
- Rol: reviewer (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base de la ronda: `80203a2` · HEAD a revisar: `c6d0eb1`
- Rama: `feat/004-t28-audit`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T28`
- Documentos: tu revisión anterior `specs/004-frontend-mvp/checkpoints/T28-review.md`, `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T28-implementer-cambios.md`, `DESIGN.md`, `apps/web/AGENTS.md`.
- Alcance de edición: solo `T28-review.md` (añade `## Ronda 2` con un heredoc entre comillas, sin borrar la ronda 1) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T28/review-2/`. Puerto 5228; ciérralo.

1. Verifica los cambios pedidos con el diff `80203a2..c6d0eb1`, las pruebas y las capturas a 375 y 1280:
   - detalle en diálogo, con foco de vuelta y celdas arriba;
   - «Ver detalle» como botón;
   - el 400 vacía las filas y el error es visible en móvil;
   - tolerancia subpíxel;
   - correo y filtro de usuario.
   La paginación móvil y la tarjeta anidada son de T43: no las cuentes contra T28.
2. Corre `pnpm --filter @fo/web test`, `scripts/frontend/check-tokens.sh` y `FO_TASK=T28 pnpm --filter @fo/web test:e2e t28- --workers=2`.
3. En el diálogo, comprueba a 375 (pantalla completa) que las acciones caben sin desborde, que «Filtrar por…» cierra el diálogo y aplica el filtro en la URL, y que axe pasa.
4. Veredicto explícito: **aprobado** o **cambios**, con archivo:línea, reproducción y corrección. Mantén `## Skills`.

Termina todo antes de avisar: `hc send t6g "T28 reviewer hecho: specs/004-frontend-mvp/checkpoints/T28-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
