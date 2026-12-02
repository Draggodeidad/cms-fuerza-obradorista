# Encargo T15 — implementer (cambios 1)

- Feature: 004-frontend-mvp
- ID: T15
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `955d4d8`
- Rama: `feat/004-t15-login`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T15`
- Alcance: el de `dispatch/T15-implementer.md` (misma lista). No toques `T15-review.md` (léelo).
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T15.md` (añade; cabecera al día)
- Coordinador: terminal `t6g`

Revisión: `T15-review.md`. El coordinador comprobó en el código los hallazgos 1 y 2. Relee la ficha P-01 (estados) y `DESIGN.md` (campos, botones). Dos bloques con commit, sin parar entre ellos; avisa solo al final.

**Bloque 1 · comportamiento y accesibilidad**
1. Foco en cada cambio de pantalla: tras `tick()`, enfoca el encabezado (`tabindex="-1"`) o el primer campo al pasar a TOTP, a respaldo, al volver, a cuenta bloqueada y a desafío vencido. E2E con teclado que compruebe `document.activeElement` en cada transición.
2. TOTP incompleto: «Verificar» no puede quedar activo y fallar en silencio. Valida al enviar con un mensaje asociado al campo (seis dígitos) o mantenlo desactivado con la explicación visible y asociada. Di junto al campo que el código se envía solo al completar los seis dígitos. E2E.
3. Carga según P-01: botón con indicador (spinner con nombre accesible o `aria-busy`), sin cambiar su tamaño. Confirma también que el error se muestra arriba, enfocado y con `aria-live`, como pide la ficha.
4. 429: la cuenta atrás se anuncia de forma accesible y no en cada segundo (al empezar y al terminar). El botón desactivado cumple el contraste de `DESIGN.md` para estados desactivados.

**Bloque 2 · diseño (lo vio el coordinador en las capturas)**
5. «Mostrar contraseña»: botón de icono (ojo / ojo tachado de `@lucide/svelte`) del mismo alto que el campo, pegado a él, con `aria-label` que cambia y `aria-pressed`. Hoy es un botón de texto que a 375 ocupa dos líneas y mide 63 px frente a los 44 del campo. T16 usará el mismo patrón: documenta en el checkpoint cómo está hecho.
6. Huecos: sin espacio vacío reservado entre la descripción y el primer campo cuando no hay error, ni los ~150 px bajo «Verificación lista.». Reserva solo el alto real del widget gestionado de Turnstile. Ritmo vertical con la escala de `DESIGN.md`.
7. Capturas a 375 y 1280 de todos los estados de la tarjeta, más el foco tras pasar a TOTP. Míralas todas.

Verificación: `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T15 pnpm --filter @fo/web test:e2e t15- t03- && scripts/frontend/screenshots.sh T15 && scripts/frontend/screenshots.sh T15 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T15.md && pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`. Commits en español sin `Co-authored-by`; árbol limpio salvo `T15-review.md`; puerto 5215 cerrado. «Bloqueado» solo por un archivo fuera de alcance, red o permiso. Aviso: `hc send t6g "T15 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T15.md"`.
