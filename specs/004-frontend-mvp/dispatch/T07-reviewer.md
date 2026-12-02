# Encargo T07 — reviewer

- Feature: 004-frontend-mvp
- ID: T07 (Contenido publicado y fachada de embeds)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `22792cdcbccfe64db5e4e0a6cecfd0546bbfa0fb`
- Rama: `feat/004-t07-content-view`
- HEAD a revisar: `fb1a573`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T07`
- Documentos: tarjeta T07, `spec.md` (CA-34, CA-43, CA-44, CA-56, CA-57, S-44), `plan.md`, ADR-0018, ADR-0020, ADR-0026, ADR-0036, `packages/server/src/content/render.ts` (la fuente real del HTML), `apps/web/AGENTS.md`, `DESIGN.md` (lectura, `card-news`, embeds), inventario (C-27; S-03, P-05), `docs/frontend/skills.md` y `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T07-implementer.md`
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T07-review.md` (escríbelo con un heredoc entre comillas, `<<'EOF'`, para no perder el código) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T07/review/` (esa ruta exacta). Puerto 5207; ciérralo.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens` y `FO_TASK=T07 pnpm --filter @fo/web test:e2e t07-` (axe). La VB la corrió el coordinador en verde (00:46 CST).
3. **Contrato:** genera el HTML con el `render.ts` real (todos los nodos, marcas y los 5 embeds, con URL y casos límite) y compáralo con la demostración escrita a mano y con los estilos. Sin JS, con JS, activado; red: antes del clic solo `i.ytimg.com` (S-44). Seguridad: `id` y URL de cada proveedor, `allow`, `referrerpolicy`, `sandbox` si aplica, `title`, foco.
4. **Diseño de lectura** frente a `DESIGN.md`: ritmo vertical, ancho, tipografía, listas, citas, figuras y crédito, portada (S-22/S-48), fechas.

## Ya visto por el coordinador (no lo repitas; amplía si hay más)
a. Las fachadas son bloques negros a todo lo ancho con el texto dos veces (enlace y botón), sin icono ni miniatura: la de YouTube que permite S-44 queda oculta por `.embed-facade img { display: none }`. b. Todas las fachadas e iframes usan 16:9, también Instagram y TikTok (verticales): salto de diseño al activar. c. Los enlaces del cuerpo llevan `inline-flex` y 44 px de alto, lo que rompe el interlineado; WCAG 2.5.8 exceptúa los enlaces en línea. d. Cada `li` de las listas lleva el margen de párrafo (`lg`): las listas se ven sueltas. e. La demostración es HTML escrito a mano, no el de `render.ts`. f. `aspect-ratio` y `min-height` sin token del sistema en algunos puntos; revisa que `check-tokens` cubre el `<style>` del componente.

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T07 reviewer hecho: specs/004-frontend-mvp/checkpoints/T07-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
