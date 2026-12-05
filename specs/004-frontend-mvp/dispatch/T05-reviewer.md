# Encargo T05 — reviewer

- Feature: 004-frontend-mvp
- ID: T05 (Shell del panel)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `673a93bf7f45b092eab63bb7770b2a4a58fd7298`
- Rama: `feat/004-t05-admin-shell`
- HEAD a revisar: `5d6d4d6`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T05`
- Documentos: tarjeta T05, `spec.md` (CA-32, CA-43, CA-44, CA-56, CA-57), `plan.md` (§Árbol de rutas, §Sesión y gates), ADR-0014 y ADR-0036, `apps/web/AGENTS.md`, `DESIGN.md`, inventario (C-24; rutas y permisos por rol), `docs/frontend/skills.md` y `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T05-implementer.md`
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T05-review.md` y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T05/review/` (esa ruta exacta). Puerto 5205; ciérralo. Cuota justa: sé eficiente, sin repetir lo que ya está probado.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens` y `FO_TASK=T05 pnpm --filter @fo/web test:e2e t05- t03-` (axe).
3. Navegación por rol (editor no ve ni entra en las de admin; la barrera real sigue siendo la API), gate de 2FA, «Sin permiso», 404 y error del panel, migas, «Saltar al contenido», hoja móvil (foco, Escape, scroll, `aria-current`), barra inferior con teclado móvil, cierre de sesión con error y red caída, rutas provisionales tipadas, nada de `/dev/ui` ni rutas de prueba (`error-prueba`) accesibles en producción.
4. El cambio en `t03-session.e2e.ts` sigue comprobando que el layout de sesión no se recarga.

Clasifica: **bloqueante** (contradice `DESIGN.md`, accesibilidad, estado faltante, contrato, seguridad, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Usa comillas invertidas con un heredoc entre comillas (`<<'EOF'`) para que el código no se pierda. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T05 reviewer hecho: specs/004-frontend-mvp/checkpoints/T05-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
