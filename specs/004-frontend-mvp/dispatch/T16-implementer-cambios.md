# Encargo T16 — implementer (cambios 1)

- Feature: 004-frontend-mvp
- ID: T16
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `5b165a3`
- Rama: `feat/004-t16-forced-password`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T16`
- Alcance: el de `dispatch/T16-implementer.md` (misma lista). No toques `T16-review.md` (léelo).
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T16.md` (añade; cabecera al día)
- Coordinador: terminal `t6g`

Revisión: `T16-review.md`. El coordinador comprobó en el código los cuatro bloqueantes y vio en la ficha P-15 «Datos que se muestran: nombre y correo de la sesión». Relee la ficha P-15, A-07, A-08 y `DESIGN.md`. Dos bloques con commit, sin parar entre ellos; avisa solo al final.

**Bloque 1 · comportamiento y accesibilidad**
1. `session-expired` (401 sin código de contraseña): ir al login con `redirectTo` seguro (A-07), sin el mensaje genérico. `INVALID_PASSWORD` sigue siendo un error de la contraseña actual. E2E con un 401 inyectado.
2. Cambio confirmado y fallo al releer la sesión: estado propio («La contraseña ya cambió…»), sin volver a habilitar «Guardar» ni repetir la mutación, con un botón para reintentar la lectura de la sesión (o recargar) que siga `nextStep()`. E2E con éxito en `change-password` y fallo en `get-session`.
3. Nombre y correo de la sesión, visibles y legibles, sin pasarlos por la URL ni por almacenamiento. Capturas a 375 y 1280.
4. Errores locales al enviar: foco en el primer campo inválido y anuncio (resumen con `role="alert"` o equivalente), conservando `aria-describedby`. E2E con teclado.

**Bloque 2 · diseño (lo vio el coordinador en las capturas)**
5. Medidor de fortaleza: vacío no puede verse como una barra gris llena. Usa `ui/progress` o tokens del sistema, con nivel en texto y `aria-valuetext`.
6. Ritmo vertical: sin huecos de ~70 px entre campos cuando no hay error ni de ~100 px alrededor de «Verificación lista.». Reserva solo el alto real del widget de Turnstile y usa la escala de `DESIGN.md`.
7. «Mostrar contraseña» con el mismo patrón que T15 (en cambios a la vez): botón de icono (ojo / ojo tachado de `@lucide/svelte`) del alto del campo, pegado a él, con `aria-label` que cambia y `aria-pressed`.
8. Ancho del formulario con el token de formularios del sistema, no `reading-max`, que con el relleno pasa de los 640 px (sugerencia de la revisión).
9. Capturas a 375 y 1280: inicial (con nombre y correo), errores, contraseña actual incorrecta, sesión vencida (si se ve algo antes de redirigir), éxito con fallo de sesión y éxito. Míralas todas.

Verificación: `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T16 pnpm --filter @fo/web test:e2e t16- t03- && scripts/frontend/screenshots.sh T16 && scripts/frontend/screenshots.sh T16 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T16.md && pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`. Commits en español sin `Co-authored-by`; árbol limpio salvo `T16-review.md`; puerto 5216 cerrado. «Bloqueado» solo por un archivo fuera de alcance, red o permiso. Aviso: `hc send t6g "T16 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T16.md"`.
