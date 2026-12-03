# Encargo T19 — reviewer

- Feature: 004-frontend-mvp
- ID: T19 (P-03 Listado de notas)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `78a3763`
- Rama: `feat/004-t19-posts-list`
- HEAD a revisar: `41ac795`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T19`
- Documentos: tarjeta T19 y reglas en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T19-implementer.md` (es la lista de comprobación), `spec.md` (CA-5, CA-43, CA-44, CA-56, CA-57), `plan.md` (§Diseño), inventario P-03, `docs/api/posts.md`, cabeceras de `admin/data-table/data-table.svelte` (T08) y `admin/editorial/transitions.svelte` (T14), `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T19-review.md` (escríbelo con un heredoc entre comillas, `<<'EOF'`) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T19/review/`. Puerto 5219; ciérralo. Si haces transiciones reales, deja los datos como estaban.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens` y `FO_TASK=T19 pnpm --filter @fo/web test:e2e t19- --workers=2` (axe).
3. **Contrato:**
   - filtros `q`, `status` y `category` (ID, no slug) y `page` en la URL;
   - transiciones por estado iguales a las de T14, con las confirmaciones (archivar con nombre, despublicar simple, eliminar destructivo con título) y los toasts del inventario;
   - «Eliminar definitivamente» solo para el admin, con recarga y retroceso de página si queda vacía;
   - `NOT_FOUND` e `INVALID_TRANSITION` recargan; `VALIDATION_ERROR` de un filtro lo limpia y avisa;
   - request-id en los errores;
   - `PUBLISH_REQUIREMENTS` → `publish-handoff.ts` (lectura única, tolerante a datos corruptos) y navegación al editor.
   - Revisa la API de `publish-handoff.ts` tal como la consumirá T20.
4. **Diseño** frente a `DESIGN.md` en 375 y 1280.

## Ya visto por el coordinador (verifícalo; amplía si hay más)
a. `admin-1280.jpg`: los títulos son enlaces subrayados en color primario, y uno largo ocupa 6 líneas; en `editor-375.jpg` ocupa 17. Valora el peso visual del título como enlace y un límite de líneas que conserve el título completo en el nombre accesible.
b. `admin-1280.jpg`: la fila sin portada («Conversatorio…») deja el hueco vacío en lugar del marcador neutro que pide el encargo. Los badges de estado y categoría se ven distintos entre sí (uno sin fondo).
c. `editor-375.jpg`: la tarjeta móvil va dentro de otro contenedor con borde (tarjeta dentro de tarjeta), y la miniatura queda centrada en vertical junto a un título enorme.
d. La columna «Autor» envuelve el nombre en dos líneas a 1280 aunque sobra espacio en otras columnas.

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T19 reviewer hecho: specs/004-frontend-mvp/checkpoints/T19-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
