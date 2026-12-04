# Encargo T26 — reviewer

- Feature: 004-frontend-mvp
- ID: T26 (P-10 Datos del sitio y P-12 Categorías)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `314276e`
- Rama: `feat/004-t26-site-settings`
- HEAD a revisar: `517e0d2`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T26`
- Documentos: tarjeta T26 y reglas en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T26-implementer.md` (es la lista de comprobación: P-10 y P-12 enteras), `spec.md` (CA-12, CA-13, S-21, S-43, CA-43, CA-44, CA-56, CA-57), `plan.md` (§Diseño), inventario P-10 y P-12 (y §2/§3/§5), `docs/api/settings.md` (categorías incluidas o en `docs/api/`), cabeceras de `admin/editor/editor.svelte`, `admin/media-picker/**`, `admin/dialogs/**`, `$lib/drafts`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T26-review.md` (heredoc entre comillas, `<<'EOF'`) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T26/review/`. Puerto 5226; ciérralo. Si guardas en el servidor real, restaura los datos del sitio y los nombres de categoría originales.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens`, `node scripts/frontend/bundle-budget.mjs` y `FO_TASK=T26 pnpm --filter @fo/web test:e2e t26- --workers=2` (axe). La suite completa la corre el coordinador al integrar (los fallos de `t22-albums` y `t05-shell` que vio el implementer ya están explicados: T47 y un intermitente).
3. **Contrato:** recorre P-10 y P-12 punto por punto contra el encargo del implementer: seis pestañas con `?tab=` y `select` en móvil; un `PUT` completo con `updatedAt`; vacíos → `null`; validación cliente; tres selectores de imagen; dos Tiptap montados en diferido y sin cargar Tiptap si no se abren; `VALIDATION_ERROR` anidado → pestaña, foco e indicador por pestaña; `mediaIds`; `EDIT_CONFLICT`; `NOT_FOUND`; 401 con cambios; `unsaved-bar`; respaldo local S-43 solo de los dos textos; `stale-notice`/rerender; categorías en línea (Escape/Enter, conflicto recarga solo la fila, fuera del `PUT`). Request-id en errores; toasts literales.
4. **Puntos que vio el coordinador en las capturas (confírmalos o descártalos con motivo):**
   - un hueco vacío grande (~100 px) entre el encabezado de la página y el selector/lista de pestañas, en 375 y 1280 (`portada-375.jpg`, `categorias-1280.jpg`);
   - en `portada-375.jpg` la barra fija «Guardar cambios» queda encima del campo de imagen de portada: comprueba en navegador que la barra no tapa contenido al desplazarse (`padding` inferior suficiente) y que la captura no lo esconda.
5. **Robustez:** respuestas tardías o en desorden (carga, guardado, categoría) no pisan el estado actual; cambiar de pestaña no pierde datos; nada que aparezca desplaza lo que el usuario toca.
6. **Diseño** frente a `DESIGN.md` en 375 y 1280: sin desborde, objetivos ≥ 44 px, errores con icono, diálogos a pantalla completa en móvil (opción `fullscreen` de T45) donde T26 crea los suyos, capturas de **Evidencia** completas y legibles (míralas).

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Distingue lo que reprodujiste de lo deducido del código. Si un defecto está en un componente compartido de otra tarea, anótalo aparte, no como bloqueo de T26. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T26 reviewer hecho: specs/004-frontend-mvp/checkpoints/T26-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
