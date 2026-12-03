# Encargo T12 — reviewer

- Feature: 004-frontend-mvp
- ID: T12 (Editor de contenido Tiptap) — camino crítico
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `39efee7`
- Rama: `feat/004-t12-editor`
- HEAD a revisar: `3102d74`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T12`
- Documentos: tarjeta T12 y reglas en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T12-implementer.md` (léelo entero: es la lista de comprobación), `spec.md` (CA-39, CA-43, CA-44, CA-56, CA-57), `plan.md` (§Diseño), inventario P-04 (cuerpo) y P-10, `packages/shared/src/schemas/**` (`contentDocumentSchema` y límites), `docs/api/content.md`, `docs/api/media.md`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T12-review.md` (escríbelo con un heredoc entre comillas, `<<'EOF'`) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T12/review/`. Puerto 5212; ciérralo.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens`, `node scripts/frontend/bundle-budget.mjs` y `FO_TASK=T12 pnpm --filter @fo/web test:e2e t12- t04- t13- --workers=2` (axe y CSP).
3. **Contrato** (punto por punto del encargo):
   - lista cerrada en el esquema de ProseMirror;
   - ida y vuelta del JSON con `demoDocument` y documentos límite;
   - pegado de Word, WhatsApp y web;
   - diálogos de enlace y embed con sus esquemas y mensajes;
   - imagen por `GET /api/admin/media/:id` con caché, 404 y falta de alt;
   - límites sin duplicar números;
   - barra `role="toolbar"` con flechas y `aria-pressed`;
   - `injectCSS: false`, `import()` diferido e IME;
   - API pública documentada para T20 y T26: valor `ContentDocument`, validez expuesta, id de foco de imagen exportado, `userId`/`isAdmin`.
   - Valora el riesgo anotado: el tamaño del chunk de Tiptap no se midió porque aún no hay consumidor de producción. ¿Se puede estimar ya, p. ej. con un build que lo importe temporalmente, sin dejar cambios?
4. **Diseño** frente a `DESIGN.md` en 375 y 1280, con las capturas y en vivo.

## Ya visto por el coordinador (verifícalo; amplía si hay más)
a. `completo-1280.jpg`: la barra de escritorio son etiquetas de texto sin aspecto de botón, sin grupos ni separadores, y se corta («Insertar publi…») con desplazamiento horizontal incluso a 1280. ¿Se ven deshacer y rehacer? Valora iconos con nombre accesible y grupos, o que envuelva.
b. Mismo archivo: en cada fachada de embed, el enlace «Ver publicación original» va en rojo sobre casi negro (contraste aparente muy bajo) y repite la acción del botón grande. ¿Es la fachada de T07 o CSS propio (`embed.css`, `embed-preview.svelte`)? Mide el contraste.
c. `barra-movil-375.jpg`: sobre el editor queda una franja vacía (la barra en su sitio original mientras está fija abajo), y la barra fija tapa contenido de la página (un botón rojo cortado). Comprueba que la reserva no deja un hueco raro y que nada queda tapado sin poder desplazarlo.
d. El editor no muestra etiqueta visible ni contorno claro en reposo; solo al enfocar. Comprueba la etiqueta accesible y el borde frente a `DESIGN.md`.
e. La demo monta el editor solo al navegar a su ancla o enfocar la sección, para no mover la prueba de arrastre de T13. Valora si es razonable o si esconde un salto de diseño del editor al montarse (reserva de alto).

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T12 reviewer hecho: specs/004-frontend-mvp/checkpoints/T12-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
