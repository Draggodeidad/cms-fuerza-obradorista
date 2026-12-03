# Encargo T20 — reviewer (ronda 2)

- Feature: 004-frontend-mvp
- ID: T20 (P-04 Editor de nota)
- Rol: reviewer (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base de la ronda: `f1bc254` · HEAD a revisar: `230cc55`
- Rama: `feat/004-t20-post-editor`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T20`
- Documentos: tu revisión anterior `specs/004-frontend-mvp/checkpoints/T20-review.md`, `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T20-implementer-cambios.md`, `DESIGN.md`, `apps/web/AGENTS.md`.
- Alcance de edición: solo `T20-review.md` (añade `## Ronda 2` con un heredoc entre comillas, sin borrar la ronda 1) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T20/review-2/`. Puerto 5220; ciérralo. Si guardas o cambias estado de notas reales, usa notas propias y bórralas como admin.

1. Verifica los cambios pedidos con el diff `f1bc254..230cc55`, las pruebas y las capturas a 375 y 1280:
   - toda transición con cambios guarda antes; si el guardado falla, no hay transición y el error se ve;
   - portada inexistente con mensaje visible y asociado (escritorio y hoja móvil);
   - mapa explícito campo → control para el foco de errores (incluida categoría con `ui/select`), con apertura de la hoja en móvil;
   - hoja «Detalles» sin repetición; portada visible en la captura móvil;
   - columna de detalles sobre superficie y `ui/select` en categoría.
2. Corre `pnpm --filter @fo/web test`, `scripts/frontend/check-tokens.sh` y `FO_TASK=T20 pnpm --filter @fo/web test:e2e t20- --workers=2`. No cuentes `t13-reorder` ni `t18-dashboard` (base anterior a T42).
3. Comprueba que el guardado previo a una transición no duplica toasts ni deja el indicador en «Guardando» si la transición falla, y que `updatedAt` del guardado se usa en la transición siguiente sin `EDIT_CONFLICT` espurio.
4. Veredicto explícito: **aprobado** o **cambios**, con archivo:línea, reproducción y corrección. Mantén `## Skills`.

Termina todo antes de avisar: `hc send t6g "T20 reviewer hecho: specs/004-frontend-mvp/checkpoints/T20-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
