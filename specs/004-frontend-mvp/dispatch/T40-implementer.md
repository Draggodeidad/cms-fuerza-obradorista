# Encargo T40 — implementer

- Feature: 004-frontend-mvp
- ID: T40 (`fix` serial: prueba de alineación de tarjetas de T06)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `BASE_AL_DESPACHAR`
- Rama: `feat/004-t40-cards-test`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T40`
- Documentos (solo lectura): tarjeta T40 en `specs/004-frontend-mvp/tasks.md`, `apps/web/AGENTS.md`, `DESIGN.md` (tarjetas), `specs/004-frontend-mvp/checkpoints/T06.md` y `T06-review.md`.
- Alcance de edición:
  - `apps/web/e2e/t06-public.e2e.ts`
  - `apps/web/src/lib/components/public/cards/**` (solo si la causa es de la UI)
  - `specs/004-frontend-mvp/evidence/T06/**` (solo si regeneras capturas)
  - `specs/004-frontend-mvp/checkpoints/T40.md`
- Coordinador: terminal `t6g`

## Instrucciones
1. **Reproduce primero.** Corre `FO_TASK=T40 pnpm --filter @fo/web test:e2e t06-public --repeat-each=5 --grep 'tarjetas reservan' --project=chromium-mobile`. El coordinador vio 2 fallos de 5, siempre con 52,2 px.
2. **Encuentra la causa** y anótala en el checkpoint con la prueba. Hipótesis por descartar:
   - la medición sigue a `setViewportSize(1280)` sin esperar el nuevo diseño;
   - la imagen o la fuente cargan después de medir (salto de diseño real);
   - la fila de «Noticias» depende del ancho intermedio.
3. **Corrige.** Si es la prueba: espera un estado observable, por ejemplo que las dos tarjetas compartan fila o `document.fonts.ready` con las imágenes completas. No uses `waitForTimeout`. Si es la UI, corrige el salto en `cards/**` sin cambiar el diseño aprobado.
4. **Verificación:** `FO_TASK=T40 pnpm --filter @fo/web test:e2e t06-public --repeat-each=20` en verde en los dos proyectos, más `pnpm --filter @fo/web check && pnpm --filter @fo/web lint`. Si tocaste la UI: `scripts/frontend/screenshots.sh T06 && scripts/frontend/screenshots.sh T06 --check`, mira las capturas y pon `## Skills` en el checkpoint.

## Reglas
- Commits acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.
- «bloqueado» solo si necesitas otro archivo, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T40 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T40.md"`.
