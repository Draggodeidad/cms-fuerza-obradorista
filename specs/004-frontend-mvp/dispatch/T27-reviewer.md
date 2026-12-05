# Encargo T27 — reviewer

- Feature: 004-frontend-mvp
- ID: T27 (P-11 Usuarios)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `154df52`
- Rama: `feat/004-t27-users`
- HEAD a revisar: `6ae67ee`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T27`
- Documentos: tarjeta T27 y reglas en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T27-implementer.md` (es la lista de comprobación; la paginación de `data-table` en vacío y error es aceptable), `spec.md` (CA-14, CA-43, CA-44, CA-56, CA-57), `plan.md` (§Diseño), inventario P-11, `docs/api/users.md`, cabecera de `admin/data-table/data-table.svelte` (T08), `admin/dialogs/*.svelte` (T09), `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T27-review.md` (heredoc entre comillas, `<<'EOF'`) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T27/review/`. Puerto 5227; ciérralo. Si creas o cambias cuentas, usa cuentas propias con correo único y déjalas bloqueadas o restauradas; no toques las de la semilla.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens` y `FO_TASK=T27 pnpm --filter @fo/web test:e2e t27- --workers=2` (axe). La suite completa la corre el coordinador al integrar.
3. **Contrato:**
   - filtros `q`, `role` y `banned` en la URL; insignias del inventario («Debe activar 2FA» en un admin sin 2FA);
   - «Nueva cuenta»: generador con `crypto.getRandomValues`, longitud y alfabeto; «Copiar»; contraseña visible en bloque monoespaciado hasta cerrar y borrada al cerrar; **nunca** en `localStorage`, `sessionStorage`, URL, `console` ni registros; `CONFLICT` en el campo `email`;
   - rol con confirmación y aviso al ascender a alguien sin 2FA; bloquear destructivo con nombre; desbloquear; restablecer con la misma regla de visibilidad;
   - fila propia sin rol, bloqueo ni restablecer; `SELF_ACTION_FORBIDDEN`, `LAST_ADMIN`, `NOT_FOUND`, `VALIDATION_ERROR`, `FORBIDDEN`; request-id; toasts literales;
   - editor ve «sin permiso».
4. **Seguridad:** revisa que la contraseña temporal no quede en el estado del componente tras cerrar, ni en capturas con un valor real, ni en el HTML de un toast.
5. **Diseño** frente a `DESIGN.md` en 375 y 1280.

## Ya visto por el coordinador (verifícalo; amplía si hay más)
a. `datos-1280.jpg` y `datos-375.jpg` muestran una sola cuenta simulada («Cuenta de ejemplo»): no hay evidencia de la lista real ni de la fila propia sin acciones. Valora si la evidencia de «con datos» debe usar la semilla (con la fila propia).
b. `contrasena-visible-375.jpg`: el diálogo no es a pantalla completa en móvil (el inventario lo pide; el worker lo descartó porque el diálogo es compartido de T09). Confirma si es aceptable o si hay una forma dentro del alcance.
c. El botón compartido de `data-table` dice «Quitar filtros» y el inventario «Limpiar filtros»: es de T08, no cuenta contra T27.

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T27 reviewer hecho: specs/004-frontend-mvp/checkpoints/T27-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
