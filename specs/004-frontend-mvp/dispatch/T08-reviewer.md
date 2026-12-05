# Encargo T08 — reviewer

- Feature: 004-frontend-mvp
- ID: T08 (Tabla con filtros y paginación)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `a23c748`
- Rama: `feat/004-t08-data-table`
- HEAD a revisar: `820343a`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T08`
- Documentos: tarjeta T08, `spec.md` (CA-35, CA-43, CA-44, CA-56, CA-57), `plan.md` (§Diseño), `docs/api/posts.md`, `users.md`, `audit.md`, `media.md` (parámetros de listado; **el orden es fijo**, no se pide orden: lo corrigió el coordinador en el encargo), `apps/web/AGENTS.md`, `DESIGN.md` (tablas, filtros, estados, badges), inventario C-11 y las fichas P-03, P-07, P-08, P-11, P-13, `docs/frontend/skills.md` y `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T08-implementer.md`
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T08-review.md` (escríbelo con un heredoc entre comillas, `<<'EOF'`, para no perder el código) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T08/review/` (esa ruta exacta). Puerto 5208; ciérralo.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens` y `FO_TASK=T08 pnpm --filter @fo/web test:e2e t08- --workers=2` (axe).
3. **Contrato:**
   - estado en la URL (`page`, `pageSize` ≤ 50, búsqueda, filtros) con `replaceState` en la búsqueda; atrás y adelante restauran;
   - página fuera de rango y valores inválidos en la URL;
   - anuncio de «Mostrando 1–20 de 134» sin repetirse en cada tecla;
   - vacío con y sin filtros («Quitar filtros»), esqueleto y error con «Reintentar» y request-id;
   - API genérica tipada por fila (`snippet` de columnas, filtros y acciones), como la usarán T19, T22, T24, T27 y T28.
4. **Diseño** frente a `DESIGN.md` en 375 y 1280:
   - escritorio: jerarquía de tabla, ancho de columnas, alineación y encabezado de acciones;
   - móvil: tarjetas, hoja de filtros (`ui/sheet`) con foco devuelto, y menú «⋯» con nombre accesible que incluye el título;
   - objetivos ≥ 44 px y sin desborde a 375.

## Ya visto por el coordinador (verifícalo; amplía si hay más)
a. La columna «Estado» muestra texto plano: los estados de la demostración deberían usar `admin/base/status-badge` (o el consumidor debe poder pasarlo; comprueba que el ejemplo lo hace).
b. Los selectores de estado y de «Resultados por página» son `<select>` nativos con tipografía pequeña y sin el estilo del sistema; existe `ui/select` (T01). Decide con `DESIGN.md` si se exige el del sistema.
c. En escritorio, la columna de acciones no tiene encabezado visible y el «⋯» flota a media fila con mucho espacio a la derecha; reparto de columnas desigual. La paginación no indica «Página n de m».
d. En móvil cada tarjeta repite las etiquetas «Título»/«Estado» y mide ~100 px; valora título como encabezado de la tarjeta y estado como badge.

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T08 reviewer hecho: specs/004-frontend-mvp/checkpoints/T08-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
