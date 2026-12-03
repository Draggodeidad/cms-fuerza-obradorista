# Encargo T19 — reviewer (ronda 2)

- Feature: 004-frontend-mvp
- ID: T19 (P-03 Listado de notas)
- Rol: reviewer (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base de la ronda: `41ac795` · HEAD a revisar: `6f92a56`
- Rama: `feat/004-t19-posts-list`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T19`
- Documentos: tu revisión anterior `specs/004-frontend-mvp/checkpoints/T19-review.md`, `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T19-implementer-cambios.md`, `DESIGN.md`, `apps/web/AGENTS.md`.
- Alcance de edición: solo `T19-review.md` (añade `## Ronda 2` con un heredoc entre comillas, sin borrar la ronda 1) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T19/review-2/`. Puerto 5219; ciérralo.

1. Verifica los cuatro cambios pedidos con el diff `41ac795..6f92a56`, las pruebas y las capturas a 375 y 1280:
   - título en tinta con dos líneas y el nombre accesible completo;
   - marcador sin portada;
   - `items-start`;
   - autor y categoría.
   La tarjeta dentro de otra tarjeta en móvil se corrige aparte en T43 (zona de T08): no la cuentes contra T19.
2. Corre `pnpm --filter @fo/web test`, `scripts/frontend/check-tokens.sh` y `FO_TASK=T19 pnpm --filter @fo/web test:e2e t19- --workers=2`.
3. Comprueba que el título con `line-clamp-2` y el `ChevronRight` no reducen el objetivo táctil por debajo de 44 px, y que el enlace mantiene un foco visible claro.
4. Veredicto explícito: **aprobado** o **cambios**, con archivo:línea, reproducción y corrección. Mantén `## Skills`.

Termina todo antes de avisar: `hc send t6g "T19 reviewer hecho: specs/004-frontend-mvp/checkpoints/T19-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
