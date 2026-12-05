# Encargo T59 — implementer

- Feature: 004-frontend-mvp · ID: T59 · Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`, `apps/web/AGENTS.md`
- Commit base: `9c20a10` · Rama: `feat/004-t59-a11y-coverage`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T59`
- Documentos: tarjeta (abajo), `spec.md` (CA-44, CA-46), `checkpoints/T37.md` (tabla de límites), `checkpoints/FEATURE-review.md`, ayudas existentes en `apps/web/e2e/` (axe, espera de animaciones, fixtures de sesión y datos de T37: reutilízalas, no las dupliques).
- Alcance de edición: el de la tarjeta. Nada más.
- **Ritmo de cuota:** sin suite completa ni Lighthouse; salidas filtradas; sin avisos intermedios. No leas `DESIGN.md` ni skills de diseño.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T59.md` · Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T59 — Cobertura completa de CA-44 y CA-46
- **Objetivo:** acreditar CA-44 y CA-46 sin «con límites»: axe en **todos** los diálogos, hojas y popovers del sitio y del panel, y con `prefers-reduced-motion: reduce`, ninguna transformación y solo fundidos ≤ 120 ms **durante** cada transición, no solo en reposo.
- **Origen:** revisión completa de la feature (`checkpoints/FEATURE-review.md`, bloqueante 2, 2026-12-05): T37 cubrió una muestra (tabla de límites de `checkpoints/T37.md` y `evidencia.md`).
- **Rama:** `feat/004-t59-a11y-coverage` · **Tamaño:** M · **Puerto:** 5259
- **Depende de:** T37
- **Criterios:** CA-44, CA-46
- **Alcance:** `apps/web/e2e/t59-*.e2e.ts` (nuevos; no se tocan las pruebas de T37 ni `t37-dialogs.e2e.ts`, que edita T56), `docs/frontend/evidencia.md` (solo las filas CA-44/CA-46 y la sección de límites), `specs/004-frontend-mvp/checkpoints/T59.md`. Defectos de la app → «Defectos para el coordinador»; no se corrige código de la app.
- **Entregable:** (1) inventario generado desde el código (`rg` de `Dialog.Root`, `AlertDialog.Root`, `Sheet`, `Popover`, menús) → tabla en el checkpoint: componente → ruta → cómo se abre → prueba que lo cubre; (2) una prueba por entrada que abre el diálogo y pasa axe (WCAG 2.2 A/AA) cuando las animaciones terminaron, en 375 y 1280; (3) con movimiento reducido, captura `document.getAnimations()` **justo al abrir y al cerrar** cada diálogo y cada transición de página, y comprueba que sus keyframes solo animan `opacity` y que `duration` ≤ 120 ms (y que las transiciones CSS en curso cumplen lo mismo); (4) evidencia actualizada.
- **Skills:** no aplica.
- **Verificación:** `FO_TASK=T59 pnpm --filter @fo/web test:e2e t59- --workers=3` en verde (o con defectos reportados y casos en `fixme` con referencia); `pnpm lint && pnpm typecheck`.
- Datos de prueba con identificadores únicos y limpieza por API en `finally`. Sin esperas fijas ni localizadores por orden.
- Commits locales acotados, sin push y sin `Co-authored-by`. Árbol limpio.
- Al terminar o bloquearte: `hc send t6g "T59 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T59.md"`.
