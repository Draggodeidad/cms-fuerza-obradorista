# Encargo T27 — implementer (cambios, ronda 1)

- Rama: `feat/004-t27-users`
- HEAD de partida: `6ae67ee`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T27`
- Revisión: `specs/004-frontend-mvp/checkpoints/T27-review.md` (sin commit; no lo edites ni lo añadas)
- Alcance: el de `dispatch/T27-implementer.md`.

## Cambios pedidos (verificados por el coordinador)

1. **Respuesta tardía en crear/restablecer (hallazgo 1).** En `usuarios/+page.svelte` el diálogo (`bind:open={formOpen}`) se puede cerrar durante `submit`; al responder se escribe `saved = true` y se elige el toast con el `mode` actual. Corrige así:
   - Mientras `busy`, el diálogo **no se cierra** (Escape, clic fuera y «Cerrar»/«Cancelar» bloqueados o deshabilitados) y los campos quedan de solo lectura.
   - Captura `mode`, la fila y la contraseña al iniciar `submit` y usa esas copias al resolver; descarta la respuesta si el diálogo ya no corresponde a esa operación (token de operación).
   - E2E: `page.route` que retrasa el `POST`, intento de cerrar con Escape durante la petición → el diálogo sigue abierto y, al responder, muestra la contraseña enviada con «Copiar» y el toast correcto.
2. **Fila propia sin menú vacío (hallazgo 5).** T08 siempre dibuja «⋯». En la fila propia, en vez de un menú vacío, muestra un elemento no interactivo y legible (p. ej. «No puedes cambiar tu propia cuenta desde aquí.», en `ui-text/users.ts`) o el que el inventario permita; sin tocar T08. E2E que lo compruebe.
3. **Evidencia con datos reales (hallazgo 4).** Añade o sustituye la captura `datos` (375 y 1280) por una con el listado real de la semilla y la fila propia visible, sin mostrar contraseñas; las simulaciones se quedan para los estados controlados. **Mira cada captura.**

## No pedidos (decisión del coordinador)

- Hallazgo 2 (diálogo móvil a pantalla completa): es de `ui/dialog`/T09 y afecta a varias pantallas; va a una tarea de corrección compartida. No lo resuelvas aquí.
- Hallazgo 3 (Superforms + Formsnap): ninguna pantalla integrada los usa; es una desviación de toda la feature que decide el coordinador. Mantén el formulario actual.

## Pruebas

- Las del encargo original, incluida `FO_TASK=T27 pnpm --filter @fo/web test:e2e t27-` y `scripts/frontend/screenshots.sh T27 --check`, y la suite completa con `--workers=2` una vez al final.
- Checkpoint: añade una sección «Cambios ronda 1» (heredoc entre comillas) con lo hecho por punto; actualiza `## Skills` si aplica.
- Commits acotados, sin push ni `Co-authored-by`. Árbol limpio salvo `T27-review.md` sin seguimiento.
- **No envíes avisos intermedios.** Al terminar: `hc send t6g "T27 implementer hecho: specs/004-frontend-mvp/checkpoints/T27.md"`.
