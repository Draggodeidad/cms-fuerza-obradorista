# Handoff T56 — implementer (Antigravity)

- Fecha: 2026-12-05 00:10 CST (America/Mexico_City)
- Feature: `004-frontend-mvp` · Tarea: **T56** (CA-45)
- Rama: `feat/004-t56-dialog-focus` · Base: `253aa83`

## Archivos cambiados
- `apps/web/src/lib/components/admin/dialogs/session-expired-dialog.svelte`: seguimiento en captura (`focusin` en `document` mientras el diálogo está cerrado) del último elemento enfocable distinto de `body`/`documentElement`, respaldo en `rememberFocus` cuando `document.activeElement` cayó a `body`, y restauración en `restoreFocus` verificando conexión y habilitación (con espera de `tick()` si se rehabilita al cerrar y respaldo en `main` si tiene `tabindex`).
- `apps/web/src/lib/components/admin/dialogs/conflict-dialog.svelte`: mismo mecanismo de seguimiento y restauración de foco.
- `apps/web/e2e/t37-dialogs.e2e.ts`: retirado `test.fixme` de los casos `retorno de foco conflict` y `retorno de foco expired` (D5/D6) sin modificar sus aserciones.
- `apps/web/e2e/t56-dialog-focus.e2e.ts`: pruebas de cierre por botón «Cerrar» y cierre tras recuperación de sesión devolviendo el foco al disparador.
- `specs/004-frontend-mvp/checkpoints/T56.md`: checkpoint de avance y cierre.
- `specs/004-frontend-mvp/handoff/agy-T56.md`: este documento.

## Causa confirmada
Al inspeccionar `apps/web/src/lib/components/admin/post-editor/post-editor.svelte` (líneas 366–440, 731 y 851), `save()` activa `busy = true` antes de la petición `PATCH`, lo que deshabilita inmediatamente los botones «Guardar» (`disabled={busy || !valid}`). El navegador mueve el foco a `document.body` antes de que la respuesta 401/409 abra `SessionExpiredDialog` o `ConflictDialog`, por lo que `rememberFocus` guardaba `document.body` y `restoreFocus` devolvía el foco a `body` al cerrar. Al registrar el último elemento enfocable mediante `focusin` en captura mientras el diálogo está cerrado y devolverle el foco al cerrar, ambos casos D5/D6 en `t37-dialogs.e2e.ts` pasaron en escritorio y móvil (incluyendo 5 repeticiones cada uno).

## Verificación
| Comando | Resultado | Hora |
|---|---|---|
| `FO_TASK=T56 pnpm --filter @fo/web test:e2e t37-dialogs --workers=3` | 37 aprobadas, 1 omitida (hoja móvil en escritorio) | 00:03 CST |
| `FO_TASK=T56 pnpm --filter @fo/web test:e2e t37-dialogs --grep "retorno de foco (conflict|expired)" --repeat-each=5 --workers=3` | 20 aprobadas (5x desktop + 5x móvil por cada caso) | 00:03 CST |
| `FO_TASK=T56 pnpm --filter @fo/web test:e2e t09- t20- t23- t49- t56- --workers=3` | 95 aprobadas, 1 omitida (arrastre en móvil); primer intento previo tuvo 1 fallo por 500 en arranque en frío de `/dev/ui` (D1 en `+layout.svelte:12`) | 00:07 CST |
| `pnpm lint` | correcto (`eslint`, `check-architecture`, `prettier`, `check-tokens`) | 00:08 CST |
| `pnpm typecheck` | correcto (`0 errors`, 1 advertencia preexistente en `Turnstile`) | 00:08 CST |
| `./scripts/sdd/check.sh` | `OK: estructura SDD completa` | 00:08 CST |
| `git diff --check` | correcto (sin errores de espacios) | 00:08 CST |
| `FO_TASK=T56 pnpm --filter @fo/web test:e2e t37-dialogs t56- --workers=3` (tras ajuste final de tipos) | 41 aprobadas, 1 omitida (hoja móvil en escritorio) | 00:09 CST |

## Dudas abiertas
Ninguna.
