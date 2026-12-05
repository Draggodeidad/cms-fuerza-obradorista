# Encargo T18 — reviewer (ronda 2)

- Feature: 004-frontend-mvp
- ID: T18 (P-02 Inicio)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base de la ronda: `df0201a` · HEAD a revisar: `dd39c08`
- Rama: `feat/004-t18-dashboard`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T18`
- Documentos: tu revisión anterior `specs/004-frontend-mvp/checkpoints/T18-review.md`, `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T18-implementer-cambios.md`, `DESIGN.md`, `apps/web/AGENTS.md`.
- Alcance de edición: solo `T18-review.md` (añade una sección `## Ronda 2` con un heredoc entre comillas, sin borrar la ronda 1) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T18/review-2/`. Puerto 5218; ciérralo.

1. Verifica cada bloqueante y sugerencia aceptada de la ronda 1 con el diff `df0201a..dd39c08`, las pruebas y las capturas.
2. Corre `pnpm --filter @fo/web test`, `scripts/frontend/check-tokens.sh` y `FO_TASK=T18 pnpm --filter @fo/web test:e2e t18- t03- --workers=2`.
3. Revisa además lo que vio el coordinador:
   a. Las filas tienen alto fijo `h-4xl` (96 px) con `overflow-hidden`, y la línea de metadatos es `whitespace-nowrap` con `overflow-hidden`. Comprueba a 375 y a 320 px, y con zoom de texto 200 % (WCAG 1.4.4/1.4.10), que nada queda recortado sin forma de leerlo: badge, categoría y fecha.
   b. El esqueleto invisible en escritorio (`invisible … md:hidden`) y `aria-hidden`: que no haya `role="status"` duplicado ni anuncios dobles al cargar.
   c. El toast de error de álbum con `duration: Infinity`: que se pueda cerrar con teclado y que se anuncie.
4. Veredicto explícito: **aprobado** o **cambios**, con bloqueantes y sugerencias (archivo:línea, reproducción y corrección). Mantén `## Skills`.

Termina todo antes de avisar: `hc send t6g "T18 reviewer hecho: specs/004-frontend-mvp/checkpoints/T18-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
