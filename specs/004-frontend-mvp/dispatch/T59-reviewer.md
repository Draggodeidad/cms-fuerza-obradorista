# Encargo T59 — reviewer (acotado)

- Feature: 004-frontend-mvp · ID: T59 · Rol: reviewer (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Base: `9c20a10` · HEAD a revisar: `c9c480f` · Rama: `feat/004-t59-a11y-coverage`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T59`
- Documentos: tarjeta T59 en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/tasks.md`, `specs/004-frontend-mvp/checkpoints/T59.md`, `spec.md` (CA-44, CA-46). No leas `DESIGN.md` ni skills de diseño.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T59-review.md`. Sin commits.

**Cuota semanal escasa:** revisión enfocada. Una sola ejecución de `FO_TASK=T59 pnpm --filter @fo/web test:e2e t59- --workers=3` como máximo; salidas filtradas.

1. **El registrador de movimiento** (`t59-dialogs.e2e.ts` ~líneas 30–160): ¿captura de verdad cada animación y transición al abrir y al cerrar? ¿El control positivo demuestra que el registrador vale en la misma página? Mutación (restaurada con `git diff --exit-code`): quita temporalmente la regla de movimiento reducido de una animación en `apps/web/src/app.css` (p. ej. que `motion-pop` use `transform` también con `prefers-reduced-motion`) y comprueba que alguna prueba de movimiento falla.
2. **Axe:** ¿se ejecuta con el diálogo en reposo (sin ocultar contrastes)? ¿Los 4 `fixme` de T59-D1 son el único hueco, con referencia?
3. **Inventario** del checkpoint contra `rg "Dialog.Root|AlertDialog.Root|Sheet|Popover|DropdownMenu|Select.Root" apps/web/src --glob '*.svelte'`: ¿falta alguna superficie de producto?
4. **Fragilidad y limpieza:** datos con identificadores únicos y limpieza en `finally`; nada de esperas fijas ni localizadores por orden.

Clasifica **bloqueante** o **sugerencia** (archivo:línea, reproducción, corrección; reproducido vs deducido) y da un veredicto explícito. Al terminar: `hc send t6g "T59 reviewer hecho: specs/004-frontend-mvp/checkpoints/T59-review.md"`. Sin subagentes, sin push, sin cambiar permisos.
