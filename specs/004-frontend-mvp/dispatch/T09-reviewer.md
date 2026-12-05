# Encargo T09 — reviewer

- Feature: 004-frontend-mvp
- ID: T09 (Diálogos, protección de cambios y sesión expirada)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `29d2f2c`
- Rama: `feat/004-t09-dialogs`
- HEAD a revisar: `b2eacf8`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T09`
- Documentos: tarjeta T09, `spec.md` (CA-36, CA-43, CA-44, CA-56, CA-57), `plan.md` (§Sesión y gates, §Diseño), ADR-0036, `apps/web/AGENTS.md`, `DESIGN.md` (diálogos, botones, campos, avisos), inventario (C-09, C-10, C-16, C-17, C-18, A-07; secciones normativas de diálogos, sesión y errores), `docs/frontend/skills.md`, `MEMORY.md` (entrada del bloqueo de scroll de Bits UI) y `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T09-implementer.md`
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T09-review.md` (escríbelo con un heredoc entre comillas, `<<'EOF'`, para no perder el código) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T09/review/` (esa ruta exacta). Puerto 5209; ciérralo.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens` y `FO_TASK=T09 pnpm --filter @fo/web test:e2e t09-` (axe).
3. **Contrato:** cada diálogo frente a su ficha C-xx. Sesión expirada frente a A-07 y plan §Sesión: login en pestaña nueva, al volver el foco relee la sesión y permite reintentar sin perder el formulario; sin cambios, `goto` al login con `redirectTo` seguro. `drafts`: clave por recurso **y** usuario, caducidad, `QuotaExceededError`, evento `storage`, nada sensible guardado, limpieza tras guardar. `unsavedGuard`: `beforeunload` y `beforeNavigate`, se desactiva tras guardar, no bloquea la navegación del propio guardado. Revisa la API pública de cada componente (cabeceras) como la usará un formulario de T20/T24/T29.
4. **Diseño** frente a `DESIGN.md` en 375 y 1280: jerarquía, foco atrapado y devuelto, `Escape`, sin desborde a 375 con el scroll bloqueado, objetivos ≥ 44 px, anuncio de cambios.

## Ya visto por el coordinador (verifícalo; amplía si hay más)
a. El diálogo de sesión expirada tiene botón «×». Si el usuario lo cierra, ¿qué evita que pierda el trabajo y qué pasa en el siguiente guardado? Confirma que el flujo A-07 sigue siendo alcanzable.
b. El destructivo dice «¿Eliminar este elemento?» genérico; valora si el título o la descripción deben nombrar el elemento (lo pide la ficha C-10).
c. A 375, «Iniciar sesión en otra pestaña» es el único botón; comprueba que existe la salida «Ya inicié sesión / Reintentar» o que el relectura al volver el foco basta y se anuncia.

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T09 reviewer hecho: specs/004-frontend-mvp/checkpoints/T09-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
