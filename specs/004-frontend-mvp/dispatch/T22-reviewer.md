# Encargo T22 — reviewer

- Feature: 004-frontend-mvp
- ID: T22 (P-06 Listado de álbumes)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `84549b2`
- Rama: `feat/004-t22-albums-list`
- HEAD a revisar: `e8104ea`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T22`
- Documentos: tarjeta T22 y reglas en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T22-implementer.md` (es la lista de comprobación), `spec.md` (CA-8, CA-43, CA-44, CA-56, CA-57), `plan.md` (§Diseño), inventario P-06, `docs/api/albums.md`, `admin/data-table/pagination.ts` y cabecera de `data-table.svelte` (T08), `admin/editorial/transitions.svelte` (T14), `admin/posts-list/publish-handoff.ts` y la pantalla de T19 (`(gated)/notas/+page.svelte`) como referencia de patrones, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T22-review.md` (escríbelo con un heredoc entre comillas, `<<'EOF'`) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T22/review/`. Puerto 5222; ciérralo. Si haces transiciones reales, deja los datos como estaban.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens` y `FO_TASK=T22 pnpm --filter @fo/web test:e2e t22- --workers=2` (axe).
3. **Contrato:**
   - filtros `q`, `status`, `page` y `pageSize` en la URL, con `normalizePagination`, `replaceState` y corrección de valores inválidos igual que T08;
   - «Nuevo álbum»: título `trim().max(300)`, `POST` **sin `coverMediaId`**, sin doble envío, redirección a `/admin/galeria/{id}`, error con request-id;
   - transiciones iguales a las de T14 con sus confirmaciones (despublicar simple, archivar con nombre) y los toasts del inventario;
   - eliminar solo para el admin (`page.data.user.role`), destructivo con título, toast «Álbum eliminado.», recarga y retroceso de página si queda vacía;
   - `INVALID_TRANSITION` y `EDIT_CONFLICT` recargan; `NOT_FOUND`; request-id en los errores;
   - `PUBLISH_REQUIREMENTS` → `savePublishMissing(id, missing)` y navegación a `/admin/galeria/{id}`;
   - sin número de fotos (S-39).
4. **Estructura:** toda la pantalla quedó en `galeria/+page.svelte` (≈580 líneas) y no hay nada en `admin/albums-list/**`. Valora si la tarjeta, la rejilla con su paginación y el diálogo deben separarse en `albums-list/` (legibilidad y reutilización por T23), y si se duplicó lógica de T08 o T19 que debió reutilizarse.
5. **Diseño** frente a `DESIGN.md` en 375 y 1280: tarjetas 16:9 con proporción reservada, marcador sin portada (icono y borde, como T19), título `line-clamp-2` con nombre accesible completo, objetivos ≥ 44 px, sin desborde, nada que salte al cargar.

## Ya visto por el coordinador (verifícalo; amplía si hay más)
a. `datos-1280.jpg`: el bloque de metadatos (título, badge, fecha · lugar, actualizado) ocupa casi tanto como la portada; valora la jerarquía y la densidad.
b. Revisa la paginación de la rejilla en 375 y 1280 frente a la de T08 (agrupación y objetivos).

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T22 reviewer hecho: specs/004-frontend-mvp/checkpoints/T22-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
