# Encargo T18 — implementer (cambios, ronda 3)

- Feature: 004-frontend-mvp
- ID: T18 (P-02 Inicio)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t18-dashboard`
- HEAD de partida: `dd39c08`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T18`
- Revisión: `specs/004-frontend-mvp/checkpoints/T18-review.md`, sección `## Ronda 2` (sin seguimiento; no la incluyas en commits), con capturas en `evidence/T18/review-2/` (tampoco las incluyas).
- Alcance: el mismo de `dispatch/T18-implementer.md`.
- Coordinador: terminal `t6g`

## Cambios pedidos (verificados por el coordinador)

1. **Nada recortado ni fuera de pantalla.**
   - La columna de la tarjeta encoge (`min-w-0` / `minmax(0,1fr)`).
   - La línea de metadatos envuelve (`flex-wrap`, sin `whitespace-nowrap` ni `overflow-hidden`).
   - La fila usa `min-h-4xl` en lugar de `h-4xl` y crece con el texto; el título sigue en `line-clamp-2`, con el título completo en el nombre accesible.
   - La reserva de cinco filas se mantiene para el caso normal; con textos extremos se acepta que la tarjeta crezca, nunca que oculte información.
   - E2E: con categoría muy larga y título largo (`page.route`) a 320 y 375, `scrollWidth` ≤ `clientWidth` y la fecha visible dentro de la fila.
   - Repite con la fuente al 200 % (por ejemplo `html { font-size: 200% }` inyectado): sin solapes ni recortes.
2. **Toast de error de álbum cerrable con teclado.**
   - Añade `closeButton: true` al `toast.error` (el `Toaster` de `ui/sonner` ya pone la etiqueta en español con `closeButtonAriaLabel`; no lo modifiques).
   - E2E: fallo del POST → el botón de cierre se alcanza con Tab, Enter lo cierra y el foco vuelve a un lugar razonable.
3. **Sugerencia aceptada:** las dos cargas simultáneas tienen la misma etiqueta de `role="status"`. Haz que cada una nombre su tarjeta (p. ej. «Cargando notas recientes» y «Cargando borradores»), con textos en `ui-text/dashboard.ts`.

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T18 pnpm --filter @fo/web test:e2e t18- t03- --workers=2 && scripts/frontend/screenshots.sh T18 && scripts/frontend/screenshots.sh T18 --check`
- `FO_TASK=T18 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Mira las capturas a 375 y 1280.

## Reglas
- Commits acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint: añade, no reescribas. Árbol limpio salvo `T18-review.md` y `evidence/T18/review-2/`.
- No pares entre cambios; «bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T18 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T18.md"`.
