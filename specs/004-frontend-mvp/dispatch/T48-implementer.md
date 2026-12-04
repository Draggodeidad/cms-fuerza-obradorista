# Encargo T48 — implementer

- Feature: 004-frontend-mvp
- ID: T48 (`fix`: axe espera el fin de las animaciones)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `a627616`
- Rama: `feat/004-t48-axe-animations`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T48`
- Documentos (solo lectura): tarjeta T48 (abajo), `apps/web/e2e/fixtures/axe.ts`, `apps/web/e2e/t20-editor.e2e.ts` (líneas 4–75), `apps/web/src/app.css` (`.motion-pop`, `.motion-fade`), `apps/web/AGENTS.md`.
- Alcance de edición: `apps/web/e2e/fixtures/axe.ts` y `specs/004-frontend-mvp/checkpoints/T48.md`. Nada más. Las 3 pruebas que usan `AxeBuilder` directamente quedan fuera (anótalas en el checkpoint si crees que también lo necesitan).
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T48`
  - `pnpm --filter @fo/web lint && pnpm exec prettier --check apps/web/e2e/fixtures/axe.ts && FO_TASK=T48 pnpm --filter @fo/web test:e2e t20-editor.e2e.ts:4 --repeat-each=10 --workers=3 && FO_TASK=T48 pnpm --filter @fo/web test:e2e --grep @axe --workers=2`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T48.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T48 — `fix` serial: axe espera el fin de las animaciones
- **Objetivo:** que ninguna prueba `@axe` mida un diálogo a mitad de su animación de entrada.
- **Origen:** suites integradas del 2026-12-03 (T25, T29 y la raíz en `b98490a`): `t20-editor.e2e.ts:4` (móvil) falla de forma intermitente con `color-contrast` 4.46 sobre `dialog-content` con `motion-pop` y `dialog-overlay` con `motion-fade` (colores intermedios de la animación). Aislada pasa 10/10.
- **Rama:** `feat/004-t48-axe-animations` · **Tamaño:** S · **Puerto:** 5248
- **Depende de:** T02
- **Criterios:** VB
- **Alcance:** `apps/web/e2e/fixtures/axe.ts`. Solo el fixture.
- **Entregable:** `expectNoAxeViolations` espera a que terminen las animaciones en curso (`document.getAnimations()` → `finished`, ignorando las canceladas) antes de `analyze()`. Sin cambiar etiquetas ni reglas de axe.
- **Skills:** no aplica.
- **Verificación:** `FO_TASK=T48 pnpm --filter @fo/web test:e2e --grep @axe --workers=3` en verde y `t20-editor.e2e.ts:4 --repeat-each=10` en verde con la suite de fondo; Prettier.

## Indicaciones

- Antes de `analyze()`: `await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))))` o equivalente; las animaciones infinitas (si las hubiera, p. ej. un spinner) no deben colgar la prueba: excluye las de `iterations === Infinity` o pon un tope razonable.
- Mantén las mismas etiquetas de axe. TypeScript estricto, sin `any`.

## Reglas
- Sin suite completa (la corre el coordinador). **No envíes avisos intermedios.** Commit acotado (`test(web): …`, Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio. Sin subagentes; no cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T48 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T48.md"`.
