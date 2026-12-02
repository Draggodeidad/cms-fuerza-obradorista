# Encargo T10 — implementer (cambios 2)

- Feature: 004-frontend-mvp
- ID: T10
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `bc626e7`
- Rama: `feat/004-t10-uploader`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T10`
- Alcance: el de `dispatch/T10-implementer.md` (misma lista). No toques `T10-review.md` ni `evidence/T10/review/` (son del reviewer).
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T10.md` (añade; cabecera al día)
- Coordinador: terminal `t6g`

La segunda revisión (`T10-review.md`, «Segunda pasada») confirma los cinco arreglos anteriores y deja un bloqueante, verificado por el coordinador en `uploader.svelte:170-192`:

**Respuesta 201 que no se puede leer.** Si el servidor responde 2xx con un cuerpo que no pasa `mediaSchema` (JSON inválido o incompleto), hoy el archivo queda «Lista», `onuploaded` no se llama y `onbatchend` no lo incluye en ninguna lista. La imagen ya está guardada, pero la pantalla no tiene su `id` y la interfaz dice que todo salió bien.

1. Estado propio para ese caso (por ejemplo `unconfirmed`): el archivo no se marca como lista ni como error; el texto (en `packages/shared/src/ui-text/upload.ts`) dice que la imagen pudo guardarse, que no se pudo confirmar y que se busque en Medios por su nombre (el nombre que se envió, ya saneado). Sin botón de reintento (crearía un duplicado); sí se puede quitar de la lista.
2. `onbatchend` lo informa en una lista aparte (por ejemplo `unconfirmed: string[]` con el nombre enviado). Documenta el campo en la cabecera del componente y en el tipo.
3. Prueba de contrato (E2E por `/dev/ui#t10`): un 201 con `{ "id": "test" }` produce el estado, el texto, sin reintento, y aparece en `unconfirmed` del fin de lote; un 201 válido sigue igual.
4. `e2e/shots/t10.shots.ts:83` simula hoy el 201 con `{ id: 'test' }`: pásalo a un `MediaItem` completo y válido para las capturas normales, y añade una captura del estado nuevo (375 y 1280). Míralas.

Verificación: `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T10 pnpm --filter @fo/web test:e2e t10- && scripts/frontend/screenshots.sh T10 && scripts/frontend/screenshots.sh T10 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T10.md && pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`. Commits en español sin `Co-authored-by`; árbol limpio salvo `T10-review.md` y `evidence/T10/review/`; puerto 5210 cerrado. «Bloqueado» solo por un archivo fuera de alcance, red o permiso. Aviso: `hc send t6g "T10 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T10.md"`.
