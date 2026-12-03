# Encargo T12 — reviewer (ronda 2)

- Feature: 004-frontend-mvp
- ID: T12 (Editor de contenido Tiptap) — camino crítico
- Rol: reviewer (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base de la ronda: `3102d74` · HEAD a revisar: `7a07512`
- Rama: `feat/004-t12-editor`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T12`
- Documentos: tu revisión anterior `specs/004-frontend-mvp/checkpoints/T12-review.md`, `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T12-implementer-cambios.md`, `DESIGN.md`, `apps/web/AGENTS.md`, `apps/web/src/lib/content/article-view.svelte` (fachada de T07).
- Alcance de edición: solo `T12-review.md` (añade `## Ronda 2` con un heredoc entre comillas, sin borrar la ronda 1) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T12/review-2/`. Puerto 5212; ciérralo.

1. Verifica cada bloqueante (1–5) y cada sugerencia aceptada de la ronda 1 con el diff `3102d74..7a07512`, las pruebas, las capturas y en vivo a 375 y 1280.
2. Corre `pnpm --filter @fo/web test`, `scripts/frontend/check-tokens.sh`, `node scripts/frontend/bundle-budget.mjs` y `FO_TASK=T12 pnpm --filter @fo/web test:e2e t12- t04- --workers=2`. El arrastre de `t13-` es intermitente y tiene su propio `fix` (T42); no lo cuentes contra T12.
3. Revisa además lo que vio el coordinador:
   a. `completo-1280.jpg`: la barra aparece a media página, encima de la fachada de YouTube, en vez de arriba del editor. ¿En escritorio la barra se fija abajo como en móvil? En escritorio debe ir pegada arriba del área de edición (`sticky`) y no tapar contenido; la barra sobre el teclado es solo para móvil.
   b. Entre la etiqueta «Contenido» y el primer párrafo hay ~60 px vacíos, y la etiqueta queda dentro del borde del campo. Compáralo con los campos de `DESIGN.md`: ¿la etiqueta va fuera del borde, como en el resto de formularios?
   c. `barra-movil-375.jpg`: bajo el área editable queda una franja vacía dentro del borde. ¿Es la reserva para la barra fija? Valora si se ve como parte del campo.
   d. Fachadas: ahora siguen a T07. Comprueba el contraste del enlace «Ver publicación original» y de los botones, y que no queden dos acciones con el mismo nombre.
4. Veredicto explícito: **aprobado** o **cambios**, con archivo:línea, reproducción y corrección. Mantén `## Skills`.

Termina todo antes de avisar: `hc send t6g "T12 reviewer hecho: specs/004-frontend-mvp/checkpoints/T12-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
