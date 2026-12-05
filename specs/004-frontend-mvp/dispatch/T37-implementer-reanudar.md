# Encargo T37 — reanudación tras el límite de cuota

- Feature: 004-frontend-mvp · ID: T37 · Rol: implementer
- Rama: `feat/004-t37-hardening`
- HEAD esperado: `b3d2e9e` (sin commit: `apps/web/e2e/t37-dialogs.e2e.ts` y el checkpoint)
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T37`
- Encargo principal: `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T37-implementer.md` (vigente)
- Coordinador: terminal `t6g`

Te cortó el límite de uso de Codex. Retoma desde tu checkpoint; **no repitas** bloques cerrados (1, 3, 4 y 5 con evidencia).

Decisiones del coordinador sobre tus defectos (no los corrijas tú):
- **D1** (`state_read_outside_render` en el layout raíz) → tarea `fix` **T54**.
- **D2** (`cross-spawn` en `pnpm audit --prod`) → tarea `fix` **T53**. En `evidencia.md`, CA-53 queda «pendiente de T53»; el coordinador lo actualiza al integrar.
- **P1** (jerarquía de botones en el error 500 público) → propuesta registrada; se decide tras tu auditoría conjunta.

Pendiente:
1. Commit de `t37-dialogs.e2e.ts` (verifica que pasa) y cierre del **bloque 2** (rutas dinámicas, diálogos restantes, teclado, movimiento reducido, estados HTTP, INP). Comprueba también la intermitencia de `t05-shell` (gate `editor-temporal` en móvil) con `--repeat-each` bajo carga.
2. **Bloque 6** (auditoría conjunta) y **bloque 7** (`docs/frontend/evidencia.md` con la tabla CA → comando → resultado → hora).

Ritmo: sin repetir la suite completa ni Lighthouse; salidas filtradas; sin avisos intermedios. Al terminar: `hc send t6g "T37 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T37.md"`.
