# Encargo T25 — reviewer

- Feature: 004-frontend-mvp
- ID: T25 (P-09 Redes sociales)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `88a0cac` (la rama se rebasó sobre él; el encargo original decía `f3ce5c2`)
- Rama: `feat/004-t25-social`
- HEAD a revisar: `d5a5cfd`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T25`
- Documentos: tarjeta T25 y reglas en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T25-implementer.md` (es la lista de comprobación), `spec.md` (CA-11, S-38, CA-43, CA-44, CA-56, CA-57), `plan.md` (§Diseño), inventario P-09 (y §2/§3/§5), `docs/api/social.md`, `packages/shared/src/schemas/social.ts`, cabeceras de `admin/reorder/**`, `admin/dialogs/**`, `admin/base/**`, `ui/dialog`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T25-review.md` (heredoc entre comillas, `<<'EOF'`) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T25/review/`. Puerto 5225; ciérralo. Si creas redes, usa datos propios (URL única) y elimínalos al terminar; restaura el orden original; no toques los datos de la semilla.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens` y `FO_TASK=T25 pnpm --filter @fo/web test:e2e t25- --workers=2` (axe). La suite completa la corre el coordinador al integrar. Los fallos de `t22-albums` y `t20-editor` vistos por el implementer en la suite completa no son de T25 (T47 ya corrigió el de T22 en integración).
3. **Contrato (P-09 entera):**
   - lista reordenable con `admin/reorder` (T13) sin modificar: `PUT /api/admin/social-links/order` con **todos** los ids, actualización con la respuesta, toast «Orden guardado.»;
   - S-38: con `total > 50` reordenar deshabilitado y aviso visible; el resto de acciones sigue;
   - fila: icono, `label` o plataforma, `handle`, URL abreviada sin desborde, interruptor «Visible» con nombre accesible que incluye la red, menú «⋯» con Editar/Eliminar;
   - crear/editar: plataforma, `url`, `label`/`handle` opcionales (vacíos o espacios → `null`), `visible` por defecto `true`; al editar solo campos cambiados; sin cambios → «Indica al menos un cambio.» sin petición; `VALIDATION_ERROR` con `fields` en su campo y foco al primero;
   - interruptor: `PATCH { visible }`, toasts «Red oculta.»/«Red visible.», ocupado mientras guarda y vuelve a su valor si falla;
   - eliminar con diálogo destructivo con nombre → «Red eliminada.»;
   - errores: orden inválido (mensaje literal y recarga), `NOT_FOUND` (mensaje y recarga), `FORBIDDEN`, gates 401/403 de T03; request-id en errores; vacío literal con «Agregar red»; editor ve el «sin permiso» genérico de T05.
4. **Rendimiento y robustez:** nada que aparezca desplaza lo que el usuario toca; respuestas tardías o en desorden (interruptor, orden, recargas) no pisan el estado actual.
5. **Diseño** frente a `DESIGN.md` en 375 y 1280: sin desborde, objetivos ≥ 44 px, estados de error con icono, diálogos a pantalla completa en móvil (opción `fullscreen` de T45), capturas de **Evidencia** completas y legibles (míralas).

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Distingue lo que reprodujiste de lo deducido del código. Si un defecto está en un componente compartido de otra tarea, anótalo aparte, no como bloqueo de T25. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T25 reviewer hecho: specs/004-frontend-mvp/checkpoints/T25-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
