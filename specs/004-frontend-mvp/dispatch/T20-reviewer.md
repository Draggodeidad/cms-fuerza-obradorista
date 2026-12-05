# Encargo T20 — reviewer

- Feature: 004-frontend-mvp
- ID: T20 (P-04 Editor de nota)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `cceb9e0`
- Rama: `feat/004-t20-post-editor`
- HEAD a revisar: `f1bc254`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T20`
- Documentos: tarjeta T20 y reglas en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T20-implementer.md` (es la lista de comprobación), `spec.md` (CA-6, CA-43, CA-44, CA-56, CA-57), `plan.md` (§Diseño), inventario P-04, `docs/api/posts.md`, cabeceras de `admin/editor/editor.svelte` (T12), `admin/editorial/*.svelte` (T14), `admin/media-picker/*.svelte` (T11), `admin/dialogs/*.svelte` (T09), `$lib/drafts`, `admin/posts-list/publish-handoff.ts` (T19), `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T20-review.md` (escríbelo con un heredoc entre comillas, `<<'EOF'`) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T20/review/`. Puerto 5220; ciérralo. Si guardas o publicas notas reales, usa notas propias y bórralas como admin.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens` y `FO_TASK=T20 pnpm --filter @fo/web test:e2e t20- --workers=2` (axe). **No** cuentes contra T20 los fallos de `t13-reorder` y `t18-dashboard` en esta rama: su base es anterior a T42, que los corrigió en la rama de integración.
3. **Contrato** (P-04 entera, lista del encargo): `updatedAt` reemplazado en cada respuesta y PATCH con solo lo cambiado; `/nueva` → POST → `[id]` con toast; guardar antes de publicar; `publishedAt` solo tras la primera publicación (zona de Ciudad de México ↔ UTC); errores por `details[].path`, `details.mediaIds` resaltados en cuerpo o portada, `details.fields`, `SLUG_TAKEN`, `EDIT_CONFLICT` (también sin `updatedAt`) con «Recargar» y «Copiar mi texto», `INVALID_TRANSITION`, `NOT_FOUND`, 413/415; respaldo local por usuario y nota (`contentJson` serializado y validado con `contentDocumentSchema`) y recuperación; aviso al salir; 401 con cambios → A-07 sin perder texto; `takePublishMissing(id)` al cargar; vista previa con guardado previo; «Eliminar definitivamente» solo admin. Requisitos enlazados a su campo (foco).
4. **Diseño** frente a `DESIGN.md` en 375 y 1280.

## Ya visto por el coordinador (verifícalo; amplía si hay más)
a. `borrador-375.jpg`: la captura del estado «borrador» en móvil muestra la hoja «Detalles» abierta, con «Detalles» repetido tres veces (título de la hoja, descripción y encabezado), y la portada en blanco. ¿Es la vista inicial o solo la captura? El título, la descripción y el encabezado no deben repetirse.
b. `borrador-1280.jpg`: el estado «Borrador» junto a «Publicar» aparece como texto suelto (en 375 sí tiene fondo de badge); hay un hueco vertical grande entre la ayuda del slug y «Categoría»; «Categoría» usa `<select>` nativo cuando el resto del panel usa `ui/select`.
c. `requisitos-1280.jpg`: el panel pide «Agrega un título» y «Agrega un resumen» con título y resumen llenos (¿datos simulados incoherentes o lógica?). Comprueba que cada enlace lleva el foco a su campo.
d. Chunk de Tiptap: 121 KB gzip (anotado por el implementer); confirma que `bundle-budget.mjs` pasa y que el chunk solo carga en las rutas del editor.
e. `post-editor.svelte` tiene ≈940 líneas en un solo componente: valora si conviene separar (detalles, barra de guardado, respaldo) por legibilidad, sin pedirlo si no hay un problema concreto.

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T20 reviewer hecho: specs/004-frontend-mvp/checkpoints/T20-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
