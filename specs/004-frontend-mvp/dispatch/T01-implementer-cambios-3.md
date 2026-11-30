# Encargo T01 — implementer (cambios 3)

- Feature: 004-frontend-mvp
- ID: T01
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `9236c9100738a78aa2024930c92113f4ddc81317`
- Rama: `feat/004-t01-tokens`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T01`
- Alcance y prohibiciones: los de `dispatch/T01-implementer.md`. No toques `T01-review.md`.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T01.md`
- Coordinador: terminal `t67`

El coordinador miró `2037967` en navegador (375 y 1280). Casi todo quedó bien; corrige solo esto:

1. **Switch:** marcado, el círculo se sale de la pista por la derecha; en un contenedor flex a 375px la pista se encoge (20px) y el círculo desaparece. Pista 44×24 (`shrink-0`), círculo de 20px con 2px de margen en ambos estados, traslación exacta; `border-subtle` sin marcar y `primary` marcado.
2. **Pie de `dialog` y `alert-dialog`:** quedó la franja gris con márgenes negativos de shadcn (`-mx`, `-mb`) calculados para otro relleno: no llega al borde (8px a cada lado). Quita fondo, borde y márgenes negativos: los botones van directamente en el cuerpo con `gap-sm`, apilados en 375 y a la derecha desde `sm`. `alert-dialog`: título y texto alineados a la izquierda como `dialog`.
3. **Pestañas:** la activa lleva `shadow-float`; `DESIGN.md` reserva la sombra a lo que flota. Sin sombra: `surface` sobre `surface-sunken` con borde 1px `rule`, sin recortes en las esquinas.
4. **date-picker:** disparador de 44px de alto (hoy 50).
5. **Toast con acción:** «Reintentar» sale como texto plano pegado al mensaje. Botón de la acción a la derecha, `label-md`, subrayado o borde `paper`, objetivo ≥ 44px, foco doble sobre `ink`; icono de error/éxito alineado; botón de cerrar si se usa.
6. **`:read-only`** también coincide con `disabled` y `type=file`: limita el fondo hundido a `readonly` real.

Míralo tú en navegador (ruta temporal en 5201, borrada antes del commit) en 375 y 1280, también con foco de teclado. Verificación: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm --filter @fo/web test && pnpm build && scripts/frontend/check-tokens.sh --self-test && pnpm audit --prod --audit-level high && scripts/sdd/check.sh` y `pnpm test:deploy`. Commit, checkpoint (`## Skills` al día), aviso: `hc send t67 "T01 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T01.md"`.
