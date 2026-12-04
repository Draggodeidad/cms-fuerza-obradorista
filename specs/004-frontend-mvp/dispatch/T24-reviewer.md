# Encargo T24 — reviewer

- Feature: 004-frontend-mvp
- ID: T24 (P-08 Biblioteca de medios)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `90091b4`
- Rama: `feat/004-t24-media-library`
- HEAD a revisar: `37a7c29`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T24`
- Documentos: tarjeta T24 y reglas en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T24-implementer.md` (es la lista de comprobación, incluida la «Aclaración del coordinador» sobre request-id), `spec.md` (CA-10, CA-43, CA-44, CA-56, CA-57), `plan.md` (§Diseño), inventario P-08 (y §2/§5), `docs/api/media.md`, cabeceras de `admin/media/uploader.svelte`, `admin/media/media-edit*.svelte`, `admin/data-table/**`, `admin/dialogs/**`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T24-review.md` (heredoc entre comillas, `<<'EOF'`) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T24/review/`. Puerto 5224; ciérralo. Si subes imágenes, usa datos propios y elimínalos al terminar; no toques los de la semilla.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens` y `FO_TASK=T24 pnpm --filter @fo/web test:e2e t24- --workers=2` (axe). La suite completa la corre el coordinador al integrar.
3. **Contrato (P-08 entera):**
   - rejilla con búsqueda (URL), paginación, carga, vacío y búsqueda vacía;
   - detalle con alt/crédito (edición con `media-edit`), usos con enlaces (`settings_*` sin enlace para el editor), copiar URL;
   - subir (uploader compartido; 413/415 tal como los presenta el componente, sin exigir request-id en ellos);
   - eliminar solo admin y sin usos, diálogo destructivo con nombre; conflicto de usos al eliminar (carrera) mostrado con los usos;
   - enlace directo a un medio inexistente; `FORBIDDEN`, `NOT_FOUND`, `VALIDATION_ERROR`, sesión expirada; request-id en las peticiones propias de T24; toasts literales.
4. **Rendimiento y robustez:** nada que aparezca desplaza lo que el usuario toca; respuestas tardías o en desorden no pisan el estado actual.
5. **Diseño** frente a `DESIGN.md` en 375 y 1280: sin desborde, objetivos ≥ 44 px, estados de error con icono, capturas de **Evidencia** completas y legibles (míralas).

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Distingue lo que reprodujiste de lo deducido del código. Si un defecto está en un componente compartido de otra tarea, anótalo aparte, no como bloqueo de T24. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T24 reviewer hecho: specs/004-frontend-mvp/checkpoints/T24-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
