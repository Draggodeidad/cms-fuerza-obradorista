# Encargo T06 — reviewer

- Feature: 004-frontend-mvp
- ID: T06 (Shell público, SEO, 404 y error)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `2e76da0`
- Rama: `feat/004-t06-public-shell`
- HEAD a revisar: `f86b535`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T06`
- Documentos: tarjeta T06, `spec.md` (CA-22, CA-23, CA-33, CA-43, CA-44, CA-49, CA-56, CA-57), `plan.md` (§Rutas, §Diseño, presupuesto público), ADR-0026, ADR-0036, `apps/web/AGENTS.md`, `DESIGN.md` (sitio público, pie de página, menú móvil, tarjetas), inventario (S-01, S-07, S-08, S-09 y componentes públicos compartidos), `docs/frontend/skills.md` y `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T06-implementer.md`
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T06-review.md` (escríbelo con un heredoc entre comillas, `<<'EOF'`, para no perder el código) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T06/review/` (esa ruta exacta). Puerto 5206 (preview 5406); ciérralos.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens`, `node --test scripts/dev-headers.test.mjs`, `FO_TASK=T06 pnpm --filter @fo/web test:e2e t06- t03-` (axe) y `node scripts/frontend/bundle-budget.mjs` (CA-49).
3. **Contrato:** `csr=false` en lo público y 0 KB de JS; SEO (title, description, canonical, Open Graph, JSON-LD escapado frente a títulos hostiles, `robots`), 404 con el marco público y 404 mínimo sin base de datos, error genérico sin filtrar detalles, cabeceras y CSP. `public-reader.ts`: qué lee, cuándo falla y cómo se degrada. Las rutas `t06-*` y `[...path]`: que respondan 404 en producción y no abran rutas nuevas ni contenido de prueba. La excepción de `bundle-budget.mjs` (404 aceptado solo en `[...x]` y `/(public)/tNN-*`) no debe ocultar otros fallos.
4. **Diseño** frente a `DESIGN.md` en 375 y 1280: cabecera, menú móvil (`<details>` sin JS: teclado, `Escape`, foco, cierre al navegar), pie, tarjetas, paginación, 404 y error.

## Ya visto por el coordinador (verifícalo; amplía si hay más)
a. Pie: las redes salen como una lista vertical larga de enlaces de texto («Red demo facebook» … nueve) con 52 px entre líneas; a 1280 quedan en una columna a la derecha con un hueco enorme al centro. Valora iconos o nombres de plataforma en fila (nombre accesible completo), agrupar contacto y privacidad, y la jerarquía del pie.
b. Menú móvil: el panel flota sobre el título sin fondo ni separación y el disparador es solo texto «Menú» sin icono. `DESIGN.md` prevé `sheet` (280 ms) para el menú móvil; comprueba si aplica sin JS y con `prefers-reduced-motion`.
c. Tarjetas: la tarjeta sin imagen deja el título arriba mientras las demás lo tienen bajo la foto; la rejilla queda desalineada. Valora una reserva o variante coherente.
d. 404: el icono es un «!» tipográfico y hay mucho vacío arriba a 375; considera un icono del sistema (lucide) y el centrado vertical.

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T06 reviewer hecho: specs/004-frontend-mvp/checkpoints/T06-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
