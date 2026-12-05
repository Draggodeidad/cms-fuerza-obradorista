# Encargo T28 — reviewer

- Feature: 004-frontend-mvp
- ID: T28 (P-13 Bitácora)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `da78ec0`
- Rama: `feat/004-t28-audit`
- HEAD a revisar: `80203a2`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T28`
- Documentos: tarjeta T28 y reglas en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T28-implementer.md` (es la lista de comprobación), `spec.md` (CA-15, CA-43, CA-44, CA-56, CA-57), inventario P-13, `docs/api/audit.md`, `packages/shared/src/schemas/audit.ts`, cabecera de `admin/data-table/data-table.svelte` (T08), `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`.
- Contrato de «Ver elemento» fijado por el coordinador: post → `/admin/notas/{entityId}`; album → `/admin/galeria/{entityId}`; media → `/admin/medios?media={entityId}`; user → `/admin/usuarios`; otros tipos sin enlace. Las pantallas destino son de otras tareas.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T28-review.md` (escríbelo con un heredoc entre comillas, `<<'EOF'`) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T28/review/`. Puerto 5228; ciérralo.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens` y `FO_TASK=T28 pnpm --filter @fo/web test:e2e t28- --workers=2` (axe).
3. **Contrato:**
   - filtros `userId`, `action`, `entityType`, `entityId`, `from`/`to` y paginación en la URL, sin búsqueda libre;
   - fechas en hora de Ciudad de México convertidas a UTC `.000Z` (inicio 00:00:00.000, fin 23:59:59.999), con validación de rango en cliente y `VALIDATION_ERROR` en `to`;
   - `metadata` traducida (`role_change`, `update.fields`, `change`), sin JSON crudo ni `{@html}`;
   - «Ver elemento» y filtros rápidos; 403 y sin permiso para editor; request-id.
4. **Diseño** frente a `DESIGN.md` en 375 y 1280.

## Ya visto por el coordinador (verifícalo; amplía si hay más)
a. `detalle-1280.jpg`:
   - el detalle se abre dentro de la celda «Resumen», así que la fila crece y las demás celdas quedan centradas en vertical, lejos de su encabezado;
   - el correo se parte a mitad de palabra («admin@exam / ple.test»);
   - «Ocultar detalle» parece texto sin aspecto de control.
   Valora un detalle a lo ancho de la fila, bajo ella, y la alineación superior.
b. `filtros-1280.jpg` / `detalle-1280.jpg`: el campo «Buscar usuario por nombre o correo» va encima del selector «Usuario» y descuadra la fila de filtros. ¿No sería un solo combobox con búsqueda? Si `ui/**` no lo trae, valora la disposición.
c. `datos-375.jpg`: la paginación móvil se parte en tres líneas, con «Siguiente» solo. Hay tarjeta dentro de tarjeta. Las dos cosas vienen de `data-table` (T08); la anidación ya tiene su `fix` (T43). Anota la paginación como hallazgo de T08 si es de allí, no de T28.
d. «Ver detalle» en móvil no tiene aspecto de botón.

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Separa lo que es de T08. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T28 reviewer hecho: specs/004-frontend-mvp/checkpoints/T28-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
