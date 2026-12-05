# Encargo T23 — reviewer

- Feature: 004-frontend-mvp
- ID: T23 (P-07 Editor de álbum)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `6976ea9`
- Rama: `feat/004-t23-album-editor`
- HEAD a revisar: `ae38694`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T23`
- Documentos: tarjeta T23 y reglas en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T23-implementer.md` (es la lista de comprobación), `spec.md` (CA-9, CA-43, CA-44, CA-56, CA-57, S-36, S-37), `plan.md` (§Diseño), inventario P-07 (y P-06 para transiciones), `docs/api/albums.md`, `docs/api/media.md`, cabeceras de `admin/media/uploader.svelte`, `admin/media-picker/*.svelte`, `admin/reorder/reorder.svelte`, `admin/editorial/*.svelte`, `admin/posts-list/publish-handoff.ts`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T23-review.md` (heredoc entre comillas, `<<'EOF'`) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T23/review/`. Puerto 5223; ciérralo. Si creas álbumes o subes fotos, usa datos propios y elimínalos al terminar; no toques los de la semilla.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens` y `FO_TASK=T23 pnpm --filter @fo/web test:e2e t23- --workers=2` (axe). La suite completa la corre el coordinador al integrar.
3. **Contrato (P-07 entera):**
   - subida múltiple de 3 en 3 con reintento por foto → `POST …/photos`; biblioteca múltiple sin repetidas (`exclude`); quitar foto («Quitar» deshabilitado y explicado en la última foto de un álbum publicado, S-37); `eventDate` según S-36;
   - reordenar con **todos** los IDs (arrastre, «Mover antes/después»), pie de foto, portada y edición de alt con `media-edit`;
   - las operaciones de fotos van en cola serializada; `EDIT_CONFLICT` en carreras se maneja sin perder datos;
   - requisitos y transiciones editoriales de T14 con `updatedAt`; `takePublishMissing(id)` al cargar (handoff de T19);
   - aviso de cambios sin guardar, sesión expirada (A-07), `NOT_FOUND`, `FORBIDDEN`, `VALIDATION_ERROR` con campos, request-id; toasts literales;
   - S-36 y S-37 tal como dice `spec.md`.
4. **Rendimiento y robustez:** 24+ fotos sin bloquear la UI; nada que aparezca desplaza lo que el usuario toca; los objetos URL de vista previa se liberan.
5. **Diseño** frente a `DESIGN.md` en 375 y 1280: sin desborde, objetivos ≥ 44 px, estados de error con icono, capturas de **Evidencia** completas y legibles.

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Distingue lo que reprodujiste de lo deducido del código. Si un defecto está en un componente compartido de otra tarea, anótalo aparte, no como bloqueo de T23. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T23 reviewer hecho: specs/004-frontend-mvp/checkpoints/T23-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
