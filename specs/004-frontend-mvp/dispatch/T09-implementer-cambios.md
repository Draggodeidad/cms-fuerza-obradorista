# Encargo T09 — implementer (cambios)

- Feature: 004-frontend-mvp
- ID: T09 (Diálogos, protección de cambios y sesión expirada)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t09-dialogs`
- HEAD de partida: `b2eacf8`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T09`
- Revisión: `specs/004-frontend-mvp/checkpoints/T09-review.md` (sin seguimiento; no la incluyas en commits)
- Alcance: el mismo de `dispatch/T09-implementer.md`.
- Coordinador: terminal `t6g`

## Cambios pedidos (verificados por el coordinador en el código)

1. **Conflicto con el mensaje del servidor** (`conflict-dialog.svelte`). Añade la prop `message?: string` (el `message` del `EDIT_CONFLICT` recibido). Si llega, muéstralo como descripción; si no, usa el texto genérico. El texto genérico no debe atribuir el cambio a «otra persona» (puede venir de otra pestaña o de un proceso). Conserva «Recargar», «Copiar mis cambios» y la copia manual. Prueba E2E con un mensaje recibido.
2. **Contrato del respaldo** (`drafts/index.ts` y `session-expired-dialog.svelte`):
   - Tipa el valor respaldable como un objeto plano de campos de contenido, `Record<string, string | number | boolean | null | string[]>` o similar, en lugar de `unknown`.
   - Documenta en la cabecera de los dos archivos que el consumidor pasa **solo** campos de contenido elegidos uno a uno, nunca el formulario entero.
   - Como defensa, `saveDraft` descarta las claves que coincidan con `/pass|token|secret|totp|code|otp/i`. Pruébalo en Vitest con un objeto que traiga `password` y `token`.
3. **Reintento de la comprobación de sesión** (`session-expired-dialog.svelte`):
   - Añade un botón secundario «Ya inicié sesión» que llama a `checkSession`. Mantén también la comprobación al volver el foco.
   - Durante la comprobación: `aria-busy` y botón deshabilitado contra el doble clic.
   - Anuncia el resultado en una región `role="status"`.
   - Distingue tres casos con texto propio en `ui-text/dialogs.ts`:
     - sesión todavía no iniciada (`null`);
     - otro usuario (`id` distinto): pedir que entre con la misma cuenta, sin cerrar el diálogo;
     - error de red: «Inténtalo de nuevo».
   - Haz `checking` reactivo si lo usas en la vista.
   - E2E de los tres casos y del éxito.
4. **Sugerencia aceptada:** en la demostración, el título del destructivo nombra el elemento (p. ej. «¿Eliminar "Nota de ejemplo"?»).

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T09 pnpm --filter @fo/web test:e2e t09- && scripts/frontend/screenshots.sh T09 && scripts/frontend/screenshots.sh T09 --check`
- `FO_TASK=T09 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Mira las capturas de sesión y conflicto a 375 y 1280.

## Reglas
- Commits acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint: añade, no reescribas; actualiza `## Skills`. Árbol limpio salvo `T09-review.md` (no es tuyo).
- No pares entre cambios; «bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T09 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T09.md"`.
