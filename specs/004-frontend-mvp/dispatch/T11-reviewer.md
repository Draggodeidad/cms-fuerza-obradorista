# Encargo T11 — reviewer

- Feature: 004-frontend-mvp
- ID: T11 (Selector de imagen, texto alternativo y contenido por actualizar)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `fd6e555`
- Rama: `feat/004-t11-media-picker`
- HEAD a revisar: `09d2050`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T11`
- Documentos: tarjeta T11, `spec.md` (CA-38, CA-43, CA-44, CA-56, CA-57), `plan.md` (§Diseño, §Sesión y gates), `docs/api/media.md`, `docs/api/posts.md` (`rerender`), `docs/api/settings.md`, `docs/api/content.md` §alt, `apps/web/AGENTS.md`, `DESIGN.md`, inventario §2 (selector una y múltiple, edición de alt y crédito, aviso de contenido por actualizar), `docs/frontend/skills.md` y `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T11-implementer.md`
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T11-review.md` (escríbelo con un heredoc entre comillas, `<<'EOF'`, para no perder el código) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T11/review/` (esa ruta exacta). Puerto 5211; ciérralo.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens` y `FO_TASK=T11 pnpm --filter @fo/web test:e2e t11-` (axe). Con la máquina cargada usa `--workers=2`.
3. **Contrato.** Compara campo por campo con `docs/api/media.md`:
   - `GET /api/admin/media` (`q`, `page`, `pageSize`);
   - `PATCH /api/admin/media/:id` (límites, al menos un campo, `credit: null`, `EDIT_CONFLICT` con el `message` del servidor vía `conflict-dialog`, 401 → A-07 con `session-expired-dialog`);
   - `staleContent` → `POST /api/admin/posts/rerender` con `updated`/`skipped` y el endpoint del sitio solo para admin;
   - `requireAlt` en portada, `exclude`, selección única y múltiple, imágenes recién subidas (incluidas las `unconfirmed` de T10).
   Revisa la API pública de los componentes (cabeceras) tal como la usarán T12, T20, T23, T24 y T26.
4. **Diseño** frente a `DESIGN.md` en 375 y 1280:
   - jerarquía y ritmo;
   - foco y navegación de la rejilla con teclado;
   - anuncio de la selección y de los resultados;
   - estados de carga, vacío, error y búsqueda vacía;
   - diálogo sobre diálogo (foco y `Escape`);
   - sin desborde y objetivos ≥ 44 px.

## Ya visto por el coordinador (verifícalo; amplía si hay más)
a. A 1280 el selector es un diálogo estrecho (~480 px) con rejilla de dos columnas: para una biblioteca debería ser más ancho y con más columnas.
b. La selección solo se marca con el texto «Seleccionada» bajo el nombre: falta un estado visual claro (borde, marca) y comprobar `aria-pressed`/`aria-selected` y su anuncio.
c. Cada tarjeta lleva debajo un botón de contorno «Editar texto alternativo y crédito» en tres líneas, más pesado que la propia imagen. Valora un botón de icono con nombre accesible completo o una acción dentro de la tarjeta.
d. «Biblioteca» y «Subir nueva» son botones sueltos, no `ui/tabs` (`role="tablist"`, flechas).
e. Hay huecos vacíos: ~90 px entre la búsqueda y la rejilla, y otro grande sobre los botones del diálogo de edición. La paginación dice «Página 1» sin el total.

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T11 reviewer hecho: specs/004-frontend-mvp/checkpoints/T11-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
