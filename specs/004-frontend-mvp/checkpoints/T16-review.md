# T16 — Checkpoint de reviewer

- Fecha: 2026-12-02 05:31 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T16 · Rol: reviewer · Estado: hecho
- Rama: `feat/004-t16-forced-password` · Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T16`
- Commit base: `f041e47` · HEAD revisado: `5b165a3`
- Terminal coordinador: `t6g` · Sesión: `codex:9014e409`

## Veredicto: cambios

### Hallazgos bloqueantes

1. **Sesión vencida durante el formulario no lleva al login.** `apps/web/src/lib/components/admin/password-form/password-form.svelte:74` y `:83`. Reproducir: abrir P-15 con sesión temporal, revocar esa sesión en otra pestaña y enviar campos válidos. `callAuth` clasifica 401 sin código reconocido como `session-expired`, pero el formulario cae en el mensaje genérico y permanece allí; reintentar no recupera la sesión. P-14/P-15 remiten a A-07. Corregir: tratar `session-expired` explícitamente y navegar al login con la ruta de retorno segura; agregar E2E que inyecte 401. `INVALID_PASSWORD` sigue siendo un error de contraseña, no una sesión vencida.
2. **Cambio confirmado seguido de fallo al releer sesión deja al usuario ante un formulario obsoleto.** `apps/web/src/lib/components/admin/password-form/password-form.svelte:68` y `apps/web/src/routes/admin/(session)/cuenta/contrasena/+page.svelte:9`. Reproducir: responder éxito a `change-password` y hacer fallar `get-session`. Se muestra «No se pudo conectar… inténtalo de nuevo» y se habilita Guardar: la contraseña ya cambió, por lo que volver a enviar con la temporal falla. Separar el estado de cambio exitoso y ofrecer reintento de lectura de sesión o recarga, sin volver a mutar la contraseña; probar recuperación y destino por `nextStep()`.
3. **Faltan datos de identidad exigidos por P-15.** `apps/web/src/routes/admin/(session)/cuenta/contrasena/+page.svelte:21`. Reproducir al entrar con una sesión temporal: solo aparecen título e introducción, no nombre ni correo. El inventario P-15 exige ambos datos de la sesión. Mostrarlos de forma legible desde la sesión ya resuelta sin exponerlos en URL o almacenamiento; comprobar ambas anchuras.
4. **Errores locales no se anuncian al enviar con teclado.** `apps/web/src/lib/components/admin/password-form/password-form.svelte:42`, `:114`, `:154`, `:178`. Reproducir con lector de pantalla: enviar los tres campos vacíos desde Guardar; los mensajes aparecen en nodos sin región viva y el foco queda en el botón, sin resumen ni traslado al primer campo. `aria-describedby` solo los comunica al volver a cada campo. Enfocar el primer campo inválido o anunciar un resumen y conservar asociaciones; verificar con teclado y lector de pantalla, además de axe.

## Contrato y cobertura

- El diff y los dos commits solo tocan el alcance del implementer y su evidencia/checkpoint. `changePassword` envía `currentPassword`, `newPassword`, `revokeOtherSessions: true` y `x-captcha-response`; la confirmación queda en cliente. Límites 12–128, `autocomplete` actual/nueva y nombres accesibles presentes. Sin contraseñas ni token en URL, consola o almacenamiento en el diff.
- El widget limpia token al expirar o fallar, ofrece reintento y se reinicia tras la respuesta de cada llamada; 400/403 captcha terminan en mensaje genérico y reinicio. 429 tiene mensaje específico; `INVALID_PASSWORD`, `PASSWORD_TOO_SHORT`, `PASSWORD_TOO_LONG` se traducen. 403 genérico no se distingue del fallo general: falta cobertura específica para verificar su experiencia. `+page.server.ts` conserva la guardia, la recarga y usuarios sin gate se resuelven por ella. Éxito normal relee sesión y aplica `nextStep()`; admin sin 2FA va a cuenta y editor al panel. La prueba de éxito simula respuesta y destino; no prueba mutación real ni fallo posterior.
- Comprobación estática y pruebas T03 cubren expiración/fallo del widget y guardias; no se ejecutó una prueba manual con lector de pantalla real. No se afirma validación de ese dispositivo. La VB fue realizada por el coordinador según encargo.
- No se repiten como hallazgos los problemas visuales a–d ya comunicados por el coordinador. Las capturas existentes de 375 y 1280 confirman el formulario mínimo de una columna; `DESIGN.md` no especifica explícitamente tarjeta o marca para P-15. El patrón de mostrar contraseña coincide con T15; el documento no prescribe un icono concreto. El formulario excede los 640 px nominales al usar `reading-max` de 680 px incluyendo padding; sugerencia: usar el ancho de formulario del sistema. El panel provisional de éxito es anterior a T05 y queda fuera de T16.

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md).

| Skill | Procedimiento | Resultado |
|---|---|---|
| Taste Skill | Bordes, sistema, copia, controles y capturas existentes 375/1280 | Jerarquía clara; ritmo y medidor ya señalados por coordinador; ancho como sugerencia. |
| Impeccable | `context`, audit y critique A/B secuenciales, `detect --json` | Detector `[]`; auditoría orientativa 0–4: accesibilidad 2, rendimiento 3, tema 3, responsive 3, integridad 2; estados y anuncio de errores requieren cambios. |
| Review animations / Emil | SKILL y STANDARDS, contraste con diff | No hay movimiento nuevo específico que requiera tabla Antes/Después; controles reutilizados. |

- Corregido: ninguno (rol de revisión).
- Descartado: paleta/fuentes alternativas y animación ornamental, prevalece `DESIGN.md`; tarjeta de login como obligación no está especificada para esta ruta.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

## Pruebas

| Comando | Resultado |
|---|---|
| `pnpm --filter @fo/web test` | 18 archivos, 43 pruebas correctas. |
| `scripts/frontend/check-tokens.sh` | Correcto. |
| `FO_TASK=T16 pnpm --filter @fo/web test:e2e t16- t03-` | 34 correctas, incluye axe. |
| `impeccable detect --json apps/web/src/lib/components/admin/password-form/password-form.svelte` | `[]`. |
| `ss -ltn 'sport = :5216'` | Sin proceso escuchando tras pruebas. |

## Archivos pendientes (sin commit)
- `specs/004-frontend-mvp/checkpoints/T16-review.md`: este informe. Sin capturas propias ni cambios de código.

## Bloqueo
Ninguno para la revisión. Los hallazgos requieren correcciones del implementer y verificación del coordinador.

## Siguiente acción
Coordinador: reproducir los hallazgos, solicitar correcciones y volver a revisar.
