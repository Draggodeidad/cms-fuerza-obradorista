# Encargo T22 — reviewer (ronda 2)

- Feature: 004-frontend-mvp
- ID: T22 (P-06 Listado de álbumes)
- Rol: reviewer (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base de la ronda: `e8104ea` · HEAD a revisar: `e4122d2`
- Rama: `feat/004-t22-albums-list`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T22`
- Documentos: tu revisión anterior `specs/004-frontend-mvp/checkpoints/T22-review.md`, `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T22-implementer-cambios.md`, `DESIGN.md`, `apps/web/AGENTS.md`.
- Alcance de edición: solo `T22-review.md` (añade `## Ronda 2` con un heredoc entre comillas, sin borrar la ronda 1) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T22/review-2/`. Puerto 5222; ciérralo.

1. Verifica los cuatro cambios pedidos con el diff `e8104ea..e4122d2`, las pruebas y las capturas a 375 y 1280:
   - recarga sin salto (tarjetas conservadas con `aria-busy`, controles deshabilitados) y primera carga con esqueletos suficientes; prueba de `y` estable de «Siguiente»;
   - paginación agrupada como en T08 (T43), oculta con `total === 0` o error;
   - tarjeta y diálogo separados en `admin/albums-list/` sin cambio de comportamiento;
   - tarjeta más compacta conservando el menú de 44 px y la jerarquía.
2. Corre `pnpm --filter @fo/web test`, `scripts/frontend/check-tokens.sh` y `FO_TASK=T22 pnpm --filter @fo/web test:e2e t22- --workers=2`.
3. **Ya visto por el coordinador** (verifícalo): en `paginacion-375.jpg` las portadas salen en blanco (¿la captura no espera a las imágenes, o falla la carga?) y el rango dice «Mostrando 1–16 de 40» con 20 por página (¿datos simulados incoherentes o error de cálculo?). Distingue si es defecto de la pantalla o solo de la evidencia.
4. Veredicto explícito: **aprobado** o **cambios**, con archivo:línea, reproducción y corrección. Mantén `## Skills`.

Termina todo antes de avisar: `hc send t6g "T22 reviewer hecho: specs/004-frontend-mvp/checkpoints/T22-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
