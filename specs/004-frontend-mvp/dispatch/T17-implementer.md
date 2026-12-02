# Encargo T17 — implementer

- Feature: 004-frontend-mvp
- ID: T17 (P-14 Mi cuenta y alta de 2FA)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `BASE_AL_DESPACHAR`
- Rama: `feat/004-t17-account`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T17`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Sesión y gates, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T17 (abajo), `docs/constitution.md`, `docs/api/auth.md` (completo), `packages/server/src/auth/allowed-endpoints.ts`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (P-14, P-15, A-04, A-05, A-07, A-09 completas), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/routes/admin/(session)/(panel)/cuenta/**` (puedes poner componentes propios de la página como `.svelte` sin prefijo `+` en esa carpeta)
  - `apps/web/src/lib/components/admin/two-factor/**`
  - `packages/shared/src/ui-text/account.ts` (hoy `accountText = {}`)
  - `apps/web/scripts/seed-demo.ts` (**solo** para añadir la cuenta `editor-2fa` a la lista `roles`; ver E2E)
  - `apps/web/e2e/t17-*.e2e.ts`
  - `apps/web/e2e/shots/t17.shots.ts`
  - `specs/004-frontend-mvp/evidence/T17/**`
  - `specs/004-frontend-mvp/checkpoints/T17.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T17`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T17 pnpm --filter @fo/web test:e2e t17- && scripts/frontend/screenshots.sh T17 && scripts/frontend/screenshots.sh T17 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T17.md`
  - También `FO_TASK=T17 pnpm --filter @fo/web test:e2e t03- t05- t16-` (dependen de `/admin/cuenta` y del admin sin 2FA).
  - `FO_TASK=T17 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T17.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T17 — P-14 Mi cuenta y alta de 2FA
- **Objetivo:** gestionar la propia cuenta y activar 2FA sin ayuda.
- **Rama:** `feat/004-t17-account` · **Tanda:** 5 · **Tamaño:** L · **Puerto:** 5217 (`preview` 5417)
- **Depende de:** T05, T09, T16
- **Inventario:** P-14, A-04, A-05, A-09
- **Criterios:** CA-3, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/cuenta/**`, `apps/web/src/lib/components/admin/two-factor/**`, `packages/shared/src/ui-text/account.ts`, `apps/web/scripts/seed-demo.ts` (solo añadir la cuenta `editor-2fa` para el alta real de CA-3; ajuste del coordinador 2026-12-02).
- **Entregable:**
  - Secciones de datos, contraseña, 2FA y sesiones; flujo A-04 completo; estado forzado A-05; A-09.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** editor sin 2FA, admin forzado, QR, verificación con error, códigos de respaldo, desactivar, cerrar otras sesiones.
- **Verificación:** VB con `t17`/`T17`.
- **Riesgos:** Secreto y códigos nunca en logs, URL ni almacenamiento; imprimir solo los códigos.

## Criterios de aceptación (texto de spec.md)

- **CA-3 (P-14, A-04, A-05, A-09 · T17)** — Mi cuenta: cambio de contraseña, alta de 2FA (contraseña → QR generado en el navegador + clave + enlace `otpauth://` → código → códigos de respaldo con copiar, descargar, imprimir y casilla obligatoria), desactivar (solo editor), cerrar otras sesiones y salir. Admin sin 2FA: navegación deshabilitada y aviso fijo. Ninguna petición a terceros para el QR. · Verificación: VB con `t17` (incluye alta de 2FA real con TOTP calculado).
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- **Lo que ya existe (no lo reimplementes ni lo edites):**
  - Gates de T03 y T05: el layout del panel ya redirige a `/admin/cuenta` al admin sin 2FA, deshabilita la navegación salvo «Cuenta» y muestra el aviso fijo (`routes/admin/(session)/(panel)/+layout.svelte`, `data.step`). `cuenta/+page.server.ts` ya manda a `/admin/cuenta/contrasena` si la contraseña es temporal: consérvalo.
  - `cuenta/+page.svelte` es la página provisional (solo un `h1`): sustitúyela. Encabezado «Mi cuenta».
  - Turnstile: `admin/turnstile/**` (T03). Diálogos de confirmación: `admin/dialogs/**` (T09). Toasts: `admin/toaster`. Base: `admin/base/**` (T04). `ui/**` (T01). Sesión y errores: `callAuth`/`createAuth`/`mapFailure` existentes.
  - `admin/password-form/**` (T16) es del cambio **obligatorio** (P-15): fija `revokeOtherSessions: true` y vuelve a `/admin/cuenta/contrasena`. No sirve tal cual para P-14 y **no puedes editarlo**. Escribe el formulario de P-14 en tu alcance y copia sus reglas (12–128, confirmación, Turnstile nuevo por operación, foco al primer error, `widget.reset()` tras cada intento).
- **Secciones de P-14** (inventario P-14): datos de solo lectura (nombre, correo, rol, estado de 2FA); cambio de contraseña con casilla `revokeOtherSessions` marcada por defecto y toast «Contraseña actualizada.»; verificación en dos pasos; sesiones (A-09: confirmación y toast «Cerramos tus otras sesiones.»); «Cerrar sesión» → `POST /sign-out` → `/admin/login`. Textos y errores exactos del inventario, en `ui-text/account.ts`.
- **A-04 en pasos** (`two-factor/**`):
  1. Contraseña → `twoFactor.enable({ password })` → `{ totpURI, backupCodes }`. **No lleva Turnstile** (el captcha solo cubre `/sign-in/email` y `/change-password`).
  2. QR **generado en el navegador** con `uqr` (ya es dependencia de `@fo/web`): usa `encode(totpURI)` y dibuja la matriz como SVG en el marcado de Svelte (sin `{@html}`, sin imágenes remotas ni `data:` de terceros). La E2E comprueba que no sale ninguna petición fuera del origen. Debajo: clave secreta (el parámetro `secret` del URI) en texto para copiar, agrupada para leerla, y el botón «Abrir en la app autenticadora» (`href` = `totpURI`), visible sobre todo en móvil.
  3. Código de 6 dígitos (`inputmode="numeric"`, `autocomplete="one-time-code"`, `pattern`) → `twoFactor.verifyTotp({ code })`. Hasta aquí 2FA no está activa.
  4. Códigos de respaldo (los del paso 1) con «Copiar», «Descargar .txt» (Blob + `URL.revokeObjectURL`) e «Imprimir» (hoja de impresión que muestra solo los códigos), y la casilla obligatoria «Guardé mis códigos en un lugar seguro» antes de «Terminar».
  5. Fin: recargar la sesión (`invalidateAll` o la lectura de sesión existente). Si no hay otros gates, «Continuar al panel» → `/admin`.
  - Errores: `INVALID_PASSWORD`, `INVALID_CODE` («El código no es correcto. Revisa la hora de tu teléfono.»), `TOTP_ALREADY_ENABLED` (recargar sesión), 429 con `X-Retry-After` (cuenta atrás y botón deshabilitado), 401 → A-07.
  - Abandonar en el paso 2 o 3 y volver a empezar genera secreto nuevo: no reutilices el anterior.
- **A-05 (admin sin 2FA):** la sección de 2FA aparece primero y el flujo A-04 abierto. El admin **no ve** «Desactivar»; si aun así llega un 403 `TWO_FACTOR_REQUIRED` en `disable`, muestra el texto del inventario.
- **Desactivar (solo editor):** diálogo con contraseña → `twoFactor.disable({ password })` → toast «Verificación en dos pasos desactivada.».
- **Secretos (riesgo de la tarjeta):** `totpURI`, la clave y los códigos viven solo en el estado del componente. Nunca en URL, `localStorage`, `sessionStorage`, borradores de T09, `console`, títulos, capturas de error ni bitácoras de prueba. Bórralos del estado al terminar o al abandonar el flujo. Las capturas de evidencia usan respuestas interceptadas con valores falsos, nunca un secreto real.
- **E2E:**
  - La mayoría de los estados con `page.route` sobre `/api/auth/*` (como `t16-password.e2e.ts`): editor sin 2FA, editor con 2FA, admin forzado (`e2e/.auth/admin-sin-2fa.json`), QR, verificación con error, códigos, desactivar, cerrar otras sesiones, 429.
  - **CA-3 pide un alta real con TOTP calculado.** Las cuentas sembradas se comparten con otras pruebas y la semilla no las reinicia, así que **no** actives 2FA en `admin`, `admin-sin-2fa`, `editor`, `editor-temporal` ni `editor-bloqueado`. Añade `editor-2fa` a `roles` en `seed-demo.ts` (rol editor, sin 2FA, sin contraseña temporal; mira cómo se tratan los demás nombres y no cambies nada más del archivo). La prueba real: inicia sesión por API con `editor-2fa` (cuentas en `apps/web/.wrangler/demo-accounts.json`; el TOTP se calcula como en `e2e/global-setup.ts`), activa por la UI con el código calculado, comprueba `twoFactorEnabled` y, en un bloque `finally`, **desactiva** con su contraseña para dejar la cuenta como estaba. Corre esa prueba en un solo proyecto (por ejemplo `test.skip` fuera de `chromium-desktop`) y en serie.
  - Cuidado: `e2e/global-setup.ts` inicia sesión con **todas** las cuentas del archivo; si `editor-2fa` quedara con 2FA y sin `totpSecret`, toda la suite fallaría con «Falta secreto TOTP local.». Por eso el `finally` es obligatorio; si una corrida se corta a medias, `scripts/frontend/dev-env.sh T17 --reset` la restablece. Anótalo en el checkpoint.
  - Límite de `two-factor/*`: 5 por minuto por IP y endpoint. Cada worker tiene su IP (`e2e/fixtures/test.ts`); no repitas llamadas reales sin necesidad.
  - Espera `{ timeout: 30_000 }` tras cada navegación (Vite compila en frío).
- **Diseño:** secciones apiladas con encabezados claros, sin tarjetas anidadas. El flujo A-04 muestra el paso actual («Paso 2 de 4») y el foco va al encabezado de cada paso. QR con zona tranquila y tamaño fijo reservado (sin saltos de diseño). Códigos con la tipografía de `DESIGN.md` y cifras tabulares (`tabular-nums`), en rejilla; no introduzcas una fuente monoespaciada (`DESIGN.md` no tiene). Sin desborde a 375 (con prueba), objetivos ≥ 44 px, errores con icono, nada que se mueva bajo el dedo.
- Puerto 5217 (preview 5417) con `scripts/frontend/dev.sh T17`; ciérralo al terminar. Capturas con `captureShot`. **Mira cada captura** en 375 y 1280 antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos.** Avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas; `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**` y el resto de `packages/shared/**`. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T17 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T17.md"`.
