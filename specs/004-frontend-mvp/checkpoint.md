# 004 — Checkpoint del coordinador

## Estado actual
- Actualizado: 2026-12-05 01:53 CST (America/Mexico_City)
- Fase: implementación
- Rama de integración: `feat/004-frontend-mvp` · Commit base de la feature: `7738f43`
- Coordinador: terminal `t6g` · Concord `FO-004-frontend-mvp-COORD-5` (`claude-code:3ffa748c`)
- Despachos abiertos: ninguno. **Feature completa** (62/62 tareas `hecha`).
- Codex: plus, cuenta `ea0fefbd…` (cambio del usuario): 5 h 0 % (se restablece 17:53), semanal 47 % usado (se restablece 2026-12-10 02:09). Tope: 2 procesos.
- Bloqueo: ninguno
- **Siguiente acción:** PR `feat/004-frontend-mvp` → `main` abierto a petición del usuario; la fusión la decide el usuario. Decisiones pendientes del usuario: P1, propuesta de `DESIGN.md` (hero), proyección de `settings`, ADR-0038 (supuesto) y la regla de Rate Limiting de Cloudflare en el despliegue.

## Registro (más reciente arriba)

### 2026-12-05 01:53 CST — PR abierto
- A petición del usuario: `git push -u origin feat/004-frontend-mvp` y PR #9 (`feat/004-frontend-mvp` → `main`): https://github.com/Draggodeidad/cms-fuerza-obradorista/pull/9. La fusión la decide el usuario. Worktrees de T37–T62 eliminados (ramas conservadas).

### 2026-12-05 01:52 CST — Validación integrada final en verde; feature completa
- Sobre `72cfd3d`: lint; typecheck **0 errores y 0 advertencias**; `pnpm test` (shared 134, db 56, server 1198 + 1 omitida, web 79); `check.sh`; presupuesto (álbum 58 610 B, nota 1683 B, resto 0 B); `pnpm audit --prod --audit-level high` rc=0; `check-cold-start.mjs T63` 1/1 (8 rutas 200); E2E `--workers=3` **1069 pasaron, 21 omitidas** (solo móvil o solo escritorio), **0 fallos** (15,0 min). Lighthouse vigente de T37 (sin cambios en páginas públicas desde entonces).
- T59, T61 y T62 → `hecha`. Tablero: 62/62 `hecha`.
- El usuario pidió abrir el PR: push de `feat/004-frontend-mvp` y PR a `main` con `gh`.

### 2026-12-05 01:35 CST — Corrección de integración de T62
- El primer cherry-pick de T62 no se aplicó (el encargo estaba en el índice) y el commit `c0cde6c` se registró sin el código; la suite lanzada así se detuvo antes de terminar. Rehecho: `3c2dc5a` (código) y `37e263c` (checkpoint), comprobado en disco (`t62-editor-image.e2e.ts` existe y `node-views.ts` inicia `hidden`). Validación final relanzada sobre este HEAD.

### 2026-12-05 01:34 CST — T62 verificada e integrada; validación final, 2.º intento
- `8b7f86b`: el `<img>` del nodo de imagen nace `hidden` y solo se muestra en `show` cuando tiene `src`/`alt`/dimensiones. `t62-editor-image.e2e.ts` retiene la respuesta del medio (`page.route` con promesa) y pasa axe durante la carga; **falla antes del cambio** (`image-alt`) y pasa después. `t62- t12-editor t11-` 47 pasaron + 1 omitida; lint y typecheck 0 advertencias. Tarea S: verificada por el coordinador leyendo el diff. Integrada (cherry-pick de `8b7f86b`, `e3651d2`).

### 2026-12-05 01:30 CST — Validación final: 1 fallo real (T62); PR en espera
- El usuario pidió abrir el PR si la feature está completa. Validación integrada final: lint, **typecheck 0 advertencias**, `pnpm test` (134/56/1198 + 1/79), `check.sh`, presupuesto (álbum 58 610 B, nota 1683 B), `pnpm audit` rc=0, `check-cold-start.mjs T62` 1/1 (8 rutas 200), E2E **1066 pasaron, 21 omitidas, 1 fallo** (14,9 min): `t12-editor.e2e.ts:176` (`chromium-mobile`), axe `image-alt` sobre `<img>` vacío del nodo de imagen del editor. T59-D1 ya no aparece (T61 lo corrige).
- Aislada pasa 20/20 → intermitente bajo carga. Causa (coordinador): `node-views.ts` añade el `<img>` antes de cargar el medio; `src`/`alt` llegan después. Defecto real (CA-44) → **T62** (`fix` S). No se hace push ni PR hasta que la validación esté en verde.
- Preparación del PR verificada: `origin` = `github.com/Draggodeidad/cms-fuerza-obradorista`, `gh` autenticado; rama aún no publicada; 728 commits sobre `main` (`f8b2bf7` = `origin/main`), todos con la identidad del usuario y sin `Co-authored-by`; escaneo de secretos del diff sin hallazgos (solo una contraseña ficticia en `t27-users.e2e.ts`).

### 2026-12-05 01:11 CST — T61 verificada e integrada; validación integrada final
- `dbafb5e`: `<!-- svelte-ignore a11y_no_noninteractive_tabindex -->` con la justificación (T59-D1: región desplazable enfocable) sobre el `div` del viewport. Tarea S: verificada por el coordinador leyendo el diff. Integrada: cherry-pick de `81f5304`, `8e78917`, `dbafb5e`.
- Validación integrada final (cierra T59 y T61): lint, typecheck (debe dar 0 advertencias), `pnpm test`, `check.sh`, presupuesto, `pnpm audit --prod --audit-level high`, `check-cold-start.mjs` (1 intento, puerto de T62) y E2E completa `--workers=3`. Lighthouse no se repite: desde T37 no cambió nada que afecte a las páginas públicas (solo el comentario de `+layout.svelte`).

### 2026-12-05 01:10 CST — Suite con T59: 1 fallo = T59-D1 en escritorio
- Suite integrada con T59: lint, typecheck, `pnpm test`, `check.sh`, presupuesto en verde; E2E **1062 pasaron, 25 omitidas, 1 fallo** (12,4 min): `t59-dialogs.e2e.ts:975` «selector Usuario en /admin/bitacora @axe» (`chromium-desktop`). `error-context.md`: `scrollable-region-focusable`, es decir **T59-D1**, intermitente en escritorio, donde el `fixme` solo cubría móvil. No es una regresión de T59: es el defecto que corrige T61.
- Decisión: T59 no se marca `hecha` sola; T59 y T61 se cierran con una suite conjunta tras integrar T61.

### 2026-12-05 01:09 CST — T61 entregada; ajuste por advertencia
- `81f5304`: `select-content.svelte` hace enfocable el viewport desplazable (`child` snippet, `role="group"`, `tabindex={0}`; `role="presentation"` daba `aria-required-children`); `fixme` de T59-D1 retirados; `evidencia.md`, `AGENTS.md` (excepción S-44) y comentario de `+layout.svelte` (causa T60) actualizados. Worker: `t59- t37-keyboard t20-` 272 pasaron + 8 omitidas; selectores ×3 174 pasaron; teclado manual (Flechas, Inicio/Fin, selección, Escape, Tab) correcto.
- **Regresión detectada por el coordinador:** `svelte-check` vuelve a 1 advertencia (`a11y_no_noninteractive_tabindex`, `select-content.svelte:43`), que T57 había eliminado. Falso positivo justificado (axe exige región desplazable enfocable): se pide `<!-- svelte-ignore -->` con justificación y 0 advertencias.

### 2026-12-05 00:56 CST — T61 despachada
- Worktree `004-T61` sobre el HEAD con T59 integrada (su suite sigue en curso; si fallara, se ajusta antes de integrar T61). Encargo `dispatch/T61-implementer.md`.

### 2026-12-05 00:55 CST — T60 hecha; T59 integrada
- Suite integrada con T60: lint, typecheck, `pnpm test`, `check.sh`, presupuesto y E2E `--workers=3` **849 pasaron, 13 omitidas**, 0 fallos (7,5 min). T60 → `hecha`.
- T59 integrada (cherry-pick de `8c93402`…`c9c480f`). Suite en curso.

### 2026-12-05 00:52 CST — Revisión profunda de la feature: aprobado con límites
- `checkpoints/FEATURE-review-2.md`: **aprobado con límites**, sin bloqueantes. (A) Ningún `load` público devuelve correos, roles, borradores ni IDs de usuario; los datos no públicos (usuario de la sesión, borrador por API administrativa) solo llegan a la vista previa autenticada. (B) `/dev/ui` (`dev/ui/+page.ts:4`, `import.meta.env.DEV`) y `t06-*` (`error(404)` incondicional en producción) no son accesibles en el build.
- Destino de las sugerencias: `evidencia.md:71` desactualizado (D5/D6) → con T61; frase de `apps/web/AGENTS.md` sobre terceros (excepción S-44) → con T61; proyección mínima de `settings` en `(public)/+layout.server.ts` → **aceptada como límite** (configuración pública; no expone datos privados; las páginas sin hidratación no la serializan), propuesta de mejora posterior.
- Límites declarados por el reviewer: no inspeccionó todas las capturas ni cotejó cada prueba con su CA (cubierto por las revisiones de T37 y T59).

### 2026-12-05 00:51 CST — Revisión profunda: entrega parcial «bloqueada»; cierre pedido
- `FEATURE-review-2.md` (parcial): `{@html}` solo en `ContentBody`, con HTML generado en el servidor (`render.ts`, esquema cerrado y escape); el editor usa `DOMParser` solo para limpiar; CSP base y por superficie (`csp.ts`); guardas de panel presentes; build sin indicadores de secretos en `.svelte-kit/output/client` ni en la evidencia textual. Sugerencias: (1) `(public)/+layout.server.ts:13` serializa `settings` completo (configuración pública; proyectar campos mínimos); (2) `evidencia.md:71` sigue diciendo que D5/D6 están en `fixme` (desactualizado tras T56). Nota documental: `apps/web/AGENTS.md` dice que no se carga nada de terceros, pero la miniatura de YouTube antes del clic es la excepción S-44 de la spec.
- Se pidió cerrar solo (A) proyección de datos de cada `load` público y de la vista previa y (B) si `/dev/ui` y `t06-*` llegan a producción, y dar veredicto con límites.

### 2026-12-05 00:49 CST — Revisión profunda de la feature con Codex
- Encargo `dispatch/FEATURE-reviewer-2.md` (mismo contenido que el de Antigravity, que no se entregó, con prioridad en seguridad y coherencia por la cuota semanal). Worktree `004-FREV3` en `e805f58` (incluye T56, T57, T58 y T60; fuera: T59, ya revisada, y T61).

### 2026-12-05 00:48 CST — Revisión de T59 verificada: aceptada
- `checkpoints/T59-review.md`: veredicto «cambios». Verificación del coordinador:
  1. «Reposo de axe no garantizado» (`t59-dialogs.e2e.ts:151`): **refutado**. `axeAtRest` llama a `expectNoAxeViolations` (`e2e/fixtures/axe.ts`), que espera `animation.finished` de todas las animaciones finitas de `document.getAnimations()` (incluye `CSSTransition`) antes de `AxeBuilder`.
  2. Muestreo por fotograma (sugerencia): **límite aceptado**; una animación ≤ 120 ms abarca ~7 cuadros y el control positivo valida la captura. Se documentará en `evidencia.md` (con T61).
- La mutación del reviewer (escala en `motion-pop` y en la transición reducida global de `app.css`, restaurada) hizo fallar 98 pruebas con `transitionProperty: scale`: el registrador funciona. Inventario sin superficies omitidas; único `fixme` = T59-D1. T59 aceptada; se integra tras la suite de T60.

### 2026-12-05 00:45 CST — T60 ronda 3 verificada e integrada
- `65a75c1`: `scripts/frontend/dev.sh` ejecuta `svelte-kit sync` antes de Vite; se retira `tsconfig: false` (`vite.config.ts` vuelve a ser idéntico a la base). El verificador borra `.vite` y `node_modules/$app` en cada intento. **Base reproducida de forma determinista:** sin `$app` y sin la corrección, 1.er intento con cinco 500 y las firmas de escaneo, `[TSCONFIG_ERROR]` y recarga SSR. Después: 3/3; puerto ajeno rechazado; `t54- t05- t09-` 62 pasaron; lint y typecheck (0 advertencias). Verificado por el coordinador leyendo el diff y el checkpoint; los hallazgos B1/B2 de la revisión quedan resueltos en `51d7c42`.
- Integrada: cherry-pick de `98d1d2b`, `51d7c42`, `6798a1a`, `65a75c1`, `f253214`. Suite en curso.
- Pendiente menor (sugerencia): el comentario de `+layout.svelte` (precarga con `import.meta.glob`, T54) atribuye el `TypeError` al import `?url`; la causa real es la descrita en T60.

### 2026-12-05 00:43 CST — T59 entregada; reviewer; T61 abierta (T59-D1)
- T59 `8c93402`…`c9c480f`: `t59-dialogs.e2e.ts` (1731 líneas, 33 pruebas × 2 anchos): inventario de superficies, axe en reposo y registrador de movimiento por `requestAnimationFrame` sobre `getAnimations()` con **control positivo** (`transform` inyectado) y aserción con movimiento reducido (solo `opacity`, ≤ 120 ms). Barrido: 214 pasaron, 12 omitidas (4 `fixme` de T59-D1, 8 solo móvil), 0 fallos; lint y typecheck. `confirm` nativo y listas de `<select>` nativos fuera del alcance de axe (límite declarado). Comprobado por el coordinador: sin `waitForTimeout`, `.first()` ni `.nth()`.
- **T59-D1** (defecto de la app, CA-44): `scrollable-region-focusable` en `[data-select-viewport]` al abrir `Select` con lista desplazable (bitácora en 375 y 1280, categoría de notas en 375). → **T61** (`fix` S, `ui/select/**`), tras integrar T59.
- T59 es M: reviewer Codex acotado (`dispatch/T59-reviewer.md`), con mutación sobre `app.css` para probar el registrador.

### 2026-12-05 00:42 CST — T56 hecha
- Suite integrada con T56: lint, typecheck, `pnpm test`, `check.sh`, presupuesto y E2E `--workers=3` **849 pasaron, 13 omitidas** (antes 17: los 4 casos D5/D6 ya corren y pasan), 0 fallos (8,6 min). CA-45 acreditado. T56 → `hecha`.

### 2026-12-05 00:41 CST — Antigravity sin cuota; Codex con otra cuenta
- Antigravity: «Individual quota reached… Resets in 167h» (cuota Starter semanal). La revisión profunda de la feature **no llegó a entregarse** (sin `handoff/agy-FEATURE.md`); terminal cerrada y worktree `004-FREV2` eliminado. Se repetirá con Codex.
- El usuario cambió de cuenta de Codex: 5 h al 100 % (renueva 05:41), **semanal al 23 %** (renueva 2026-12-10): ritmo ahorrativo.
- T59 y T60 (ronda 3) retomadas por ID con `-m gpt-6.1-terra`, el modelo de `~/.codex/config.toml`, para deshacer el cambio a GPT-6-Luna que apareció en la sesión de T60 sin decisión del usuario.

### 2026-12-05 00:39 CST — Codex sin cuota de 5 h; T59 y T60 en pausa
- `f004-t59-impl` mostró el aviso de límite («Approaching rate limits… Switch to gpt-6-luna?»); `account/rateLimits/read`: 5 h al 0 % (renueva 04:29), semanal 53 %. Terminales de T59 y T60 cerradas; sesiones arriba.
- T59 casi terminada: `8c93402`, `e6f2a0e`, `76922b4` + sin commit (`t59-dialogs.e2e.ts`, `evidencia.md`, checkpoint). Último barrido `t59-` 214 pasaron, 12 omitidas (4 `fixme` y 8 solo móvil), 0 fallos; faltaba repetirlo tras un ajuste de limpieza y el typecheck final.
- **Modelo:** la sesión de T60 ronda 2 aparece con **GPT-6-Luna** en el pie de Codex, aunque `~/.codex/config.toml` fija `gpt-6.1-terra`. No fue una decisión del coordinador (MEMORY: el modelo no cambia sin el usuario); se informa al usuario. El código de `51d7c42` se verificará igual.

### 2026-12-05 00:38 CST — T60 ronda 2 «bloqueada»: causa real encontrada por el coordinador
- `51d7c42`: verificador corregido (B1 puerto ocupado → falla con mensaje claro; B2 solo líneas de firma, `process.exitCode`, temporales borrados; SIGTERM → 143 con el puerto libre; firmas deterministas detectadas en prueba sintética). Pero la base de `vite.config.ts` pasó 2/2 sin firmas: no reproducible.
- **Diagnóstico del coordinador:** `apps/web/tsconfig.json` hereda de `$app/tsconfig`, que `svelte-kit sync` genera en `apps/web/node_modules/$app/tsconfig.json` (`@sveltejs/kit/src/core/sync/write_tsconfig`). En un worktree recién creado (tras `pnpm install`, antes del primer `sync`) no existe → Rolldown `[TSCONFIG_ERROR]` → sin pre-empaquetado → recarga SSR → 500. Encaja con agy (worktree nuevo), T56 (primer intento) y T58 (typecheck, que sincroniza, en paralelo). La base «pasa» porque ya estaba sincronizada.
- Ronda 3: el verificador borra también `node_modules/$app`; corrección en el origen con `svelte-kit sync` en `dev.sh` antes de Vite; quitar `tsconfig: false` si deja de hacer falta.

### 2026-12-05 00:32 CST — Revisión de T60: cambios; ronda 2 con Codex
- `checkpoints/T60-review.md`: veredicto **cambios**. Verificación del coordinador:
  - B1 (puerto ocupado → falso positivo): **válido**, reproducido por el reviewer (servidor ajeno en 5299 → «correcto», exit 0) y visible en el código (`waitPort` acepta cualquier proceso).
  - B2 (imprime el log completo y `process.exit(1)` salta el `finally`): **válido** por lectura del código.
  - Sugerencia (señales SIGINT/SIGTERM): se incluye.
  - El reviewer no reprodujo el 500 en la base (2/2): es una carrera. La parte determinista es `[TSCONFIG_ERROR]` y «optimized dependencies changed. reloading» en el log → el script debe fallar también por esas firmas, así el antes y el después son verificables. Build y presupuesto idénticos en base y HEAD; `tsconfig: false` solo afecta al escaneo y pre-empaquetado de Vite (no a `build`).
- Antigravity está ocupado: ronda 2 a un Codex nuevo en `004-T60` (`dispatch/T60-implementer-cambios.md`). Reviewer detenido.

### 2026-12-05 00:31 CST — T58 hecha; T56 integrada
- Suite integrada con T58: lint, typecheck, `pnpm test`, `check.sh`, presupuesto y E2E `--workers=3` **841 pasaron, 17 omitidas**, 0 fallos (8,2 min). T58 → `hecha`.
- T56 integrada (cherry-pick de `9ce0229`, `e4f1e50`). Suite en curso: deben bajar las omitidas (D5/D6 sin `fixme`).

### 2026-12-05 00:26 CST — T60 entregada; reviewer de T60; revisión profunda de la feature con Antigravity
- T60 `98d1d2b` (Antigravity): **causa confirmada con traza**. Rolldown 1.3.4 (Vite 8.4.0) no resuelve `$app/tsconfig` al escanear dependencias (`[TSCONFIG_ERROR]`) y omite el pre-empaquetado; el entorno SSR optimiza bajo demanda en las primeras peticiones, recarga el grafo («optimized dependencies changed. reloading») y deja `ssr_context` nulo en renders concurrentes → `TypeError` en `+layout.svelte:12` → 500. Corrección: `optimizeDeps.rolldownOptions.tsconfig = false` (cliente y SSR). `scripts/frontend/check-cold-start.mjs` (borra `.vite`, arranca, ráfaga de 8 rutas). Antes: 5 de 7 rutas en 500; después: 5/5 arranques en frío, `t54- t05- t09-` 62 pasaron, lint, typecheck y `check.sh` correctos. Es la causa real del D1 que T54 solo había sorteado.
- T60 es M: reviewer Codex `f004-t60-rev` (`dispatch/T60-reviewer.md`): reproducir antes/después, efecto de `tsconfig: false` en el build de producción y robustez del script.
- Revisión profunda de la feature a Antigravity (`dispatch/FEATURE-agy-reviewer.md`), worktree `004-FREV2` en `47e05e3`: exige listar lo examinado en cada punto.

### 2026-12-05 00:20 CST — T57 hecha; T58 integrada
- Suite integrada con T57: lint, **typecheck 0 errores y 0 advertencias**, `pnpm test` (134/56/1198 + 1/79), `check.sh`, presupuesto y E2E `--workers=3` **839 pasaron, 17 omitidas**, 0 fallos (8,5 min). T57 → `hecha`.
- T58 integrada (cherry-pick de `133229c`, `c470044`). Suite en curso.

### 2026-12-05 00:16 CST — T60 abierta y despachada a Antigravity
- Dos avisos independientes (T56, T58) de fallos al cargar `/dev/ui` en arranque en frío o bajo concurrencia, más el antecedente de T54 (el import `?url` de la fuente fallaba en SSR de dev bajo concurrencia; se sorteó con `import.meta.glob`). Es la misma familia: la mitigación de T54 no eliminó la causa. **T60** (`fix` M): reproducir con traza del servidor y corregir en el origen; sin reintentos ni tiempos de espera.

### 2026-12-05 00:15 CST — T56 ajustada y verificada
- `e4f1e50`: lógica de retorno de foco extraída a `dialogs/focus-return.ts` (`createFocusReturn(getOpen, getDialogEl)` → `trackFocus`, `rememberFocus`, `restoreFocus`), usada por los dos diálogos; −143/+110 líneas. agy: `t37-dialogs t56-` 41 + 1 omitida, D5/D6 ×5 20/20, lint y typecheck. Tarea S: verificada por el coordinador leyendo el diff (sin reviewer; la revisión completa de la feature la incluirá). Antigravity detenido.

### 2026-12-05 00:15 CST — T58 entregada y verificada
- `133229c`: el uploader copia `x-request-id` de la respuesta XHR y reutiliza `mapFailure` de `api-client` (sin cuerpo en 5xx, para no filtrar detalles); el mensaje es el genérico de `errorsText.unexpected` con `shellText.requestId`. `t58-upload-request-id.e2e.ts` (5xx simulado: ID visible, «detalle interno» oculto). Worker: `t58-` 2/2, `t10-` 28, `t23-` verde, lint y typecheck 0 advertencias. Tarea S: verificada por el coordinador leyendo el diff. Se integra tras la suite de T57.
- **Segundo aviso** de un fallo al cargar `/dev/ui` bajo concurrencia (T58: durante lint/typecheck simultáneos; T56: 500 en arranque en frío). Si aparece en una suite integrada, se abre un `fix`.

### 2026-12-05 00:10 CST — T56 entregada (Antigravity); ajuste por duplicación
- `9ce0229`: causa confirmada (Guardar se deshabilita con `busy`, el foco cae a `body` antes de abrir el diálogo). Seguimiento de `focusin` en captura mientras el diálogo está cerrado, respaldo en `rememberFocus` y restauración con `tick()` si el disparador está deshabilitado; `fixme` de D5/D6 retirados; `t56-dialog-focus.e2e.ts`. Verificado: `t37-dialogs` 37 + 1 omitida, D5/D6 ×5 en ambos tamaños 20/20, `t09- t20- t23- t49- t56-` 95 + 1 omitida, lint, typecheck, `check.sh`.
- Pedido: la lógica (≈58 líneas) está duplicada en ambos diálogos → extraer a `dialogs/focus-return.svelte.ts` sin cambiar el comportamiento.
- Anotado: agy vio un 500 en el arranque en frío de `/dev/ui` (atribuido a `+layout.svelte:12`, la precarga de T54) en un primer intento; no se repitió. Se vigila en las suites integradas.

### 2026-12-05 00:10 CST — T59 se declaró bloqueada sin bloqueo real
- Checkpoint T59: inventario inicial (14 superficies), `t59-dialogs.e2e.ts` sin commit con 4 diálogos (8 pasaron); «bloqueo» = cobertura incompleta y captura de movimiento sin validar. No es un bloqueo: es trabajo de la tarea.
- Respuesta: commit de lo hecho y continuar; método de CA-46 con registrador por `requestAnimationFrame` sobre `document.getAnimations()` (keyframes y duración, `transitionProperty`), **control positivo** obligatorio (animación `transform` inyectada que debe capturarse) y aserción con movimiento reducido: solo `opacity`, ≤ 120 ms, al abrir y al cerrar. Pruebas agrupadas por tabla de casos y reutilizando las ayudas de T37.

### 2026-12-05 00:09 CST — T57 integrada; T58 despachada
- T57 `a47ccec`: `let widget = $state<Turnstile>()` y `widget?.reset()`. Tarea S: verificada por el coordinador sin reviewer. Integrada: `24d2471`, `0cef5df`, `57de89b`. Suite integrada en curso.
- T58 despachada a Codex en el hueco liberado, worktree `004-T58` en el HEAD integrado.

### 2026-12-05 00:07 CST — T57 entregada; ajuste pedido
- `084bf35`: `let widget = $state<Turnstile>(undefined!)`; typecheck 0 advertencias, lint, `t16- t05-` 50 pasaron. Pedido: la forma idiomática (`$state<Turnstile>()` y `widget?.reset()`) en lugar de la aserción `undefined!`.

### 2026-12-05 00:06 CST — Revisión completa de la feature: cambios; T59 abierta
- `checkpoints/FEATURE-review.md` (Codex, 00:04–00:05): veredicto **cambios**. Verificación del coordinador:
  1. CA-45 sin acreditar (D5/D6 en `fixme`): **válido**, ya cubierto por T56 en curso.
  2. CA-44 y CA-46 con cobertura parcial: **válido**. `spec.md` exige axe en todas las pantallas y sus diálogos y «sin transformaciones, solo fundidos ≤ 120 ms»; `evidencia.md` y la tabla de límites de T37 declaran una muestra y comprobación en reposo. → **T59** (M): inventario de diálogos desde el código, axe en cada uno y medición de `getAnimations()` durante las transiciones con movimiento reducido.
- La revisión fue **superficial** en seguridad transversal y coherencia entre tareas («sin conclusión», «no es exhaustiva»): se repetirá una revisión completa sobre el HEAD final, con más profundidad. Worktree `004-FREV` eliminado; reviewer detenido.

### 2026-12-05 00:04 CST — Trabajo en paralelo (petición del usuario)
- El usuario pidió aprovechar la cuota de Codex (5 h 67 %, semanal 64 %) con tareas en paralelo. Con T56 en Antigravity, se abren: **T57** (`fix` S: advertencia `non_reactive_update` de `password-form.svelte:39`, la única de `svelte-check`), **T58** (`fix` S: `x-request-id` en errores 5xx por foto del uploader, propuesta de T23; espera a que se libere un Codex) y una **revisión completa de la feature** (Codex, solo lectura, en un worktree separado en el HEAD integrado): seguridad transversal, constitución, coherencia entre tareas y trazabilidad de CA-01…CA-57.
- Sin archivos en común: T56 (diálogos), T57 (`password-form/**`), T58 (`media/uploader.svelte`), revisión (solo su checkpoint).

### 2026-12-04 23:59 CST — T56 despachada a Antigravity
- Worktree `004-T56` en `253aa83` (rama `feat/004-t56-dialog-focus`, limpio). Encargo `dispatch/T56-agy-implementer.md`: solo los dos diálogos, quitar los `fixme` de D5/D6, handoff `handoff/agy-T56.md`.

### 2026-12-04 23:59 CST — T37 hecha
- Suite integrada con T37: lint, typecheck, `pnpm test` (shared 134, db 56, server 1198 + 1 omitida, web 79), `check.sh`, presupuesto, **`pnpm audit --prod --audit-level high` rc=0** (CA-53 confirmado tras T53) y E2E `--workers=3` **839 pasaron, 17 omitidas** (D5/D6 `fixme` y omisiones condicionales por proyecto), 0 fallos, 6,9 min. T37 → `hecha`.

### 2026-12-04 23:50 CST — Segunda revisión de T37: aprobado; T37 integrada
- `handoff/agy-T37.md` (Antigravity): **aprobado**. Ronda 4 resuelve los hallazgos 1–3 de la primera revisión. Mutaciones reproducidas y restauradas (`git diff --exit-code` rc=0): `headline` del JSON-LD en `seo/metadata.ts:64` → `t37-seo` falla; sin `aria-label` en `lightbox.svelte:111` → `t37-keyboard` falla; `href` de red en `footer.svelte:32` → `critical/social` falla. Base: `t37-seo t37-inp t37-keyboard critical/` 46 pasaron. Sin esperas fijas ni localizadores por orden; datos con `randomUUID` y limpieza en `finally`. Sugerencia: constantes de la semilla en 3 pruebas (aceptada como límite).
- Verificado por el coordinador: árbol del worktree limpio salvo los dos archivos sin seguimiento esperados.
- Integrada: 10 commits (`c88e8f4`…`2b5f81b` → … `c58a0c9`), sin conflictos; 69 archivos, todos en `apps/web/e2e/`, `docs/frontend/` y `specs/004-frontend-mvp/{evidence,checkpoints}/`. Suite integrada en curso (incluye `pnpm audit --prod --audit-level high` para CA-53).

### 2026-12-04 23:47 CST — Antigravity como worker; segunda revisión de T37
- El usuario aprobó el reparto con Antigravity (`agy`) en modo `auto`. Registrado en `docs/sdd-workflow.md` (§1, §5) y `MEMORY.md`.
- Despacho: `f004-t37-agy`, encargo `dispatch/T37-agy-reviewer.md` (ronda 4 contra la primera revisión, 3 mutaciones restauradas, fragilidad y honestidad de `evidencia.md`). Handoff esperado: `handoff/agy-T37.md`. Worktree verificado: `feat/004-t37-hardening` @ `2b5f81b`, solo `T37-review.md` sin seguimiento.

### 2026-12-04 23:46 CST — T55 hecha
- Suite integrada en la raíz con T55: lint, typecheck, `pnpm test` (shared 134, db 56, server 1198 + 1 omitida, web 79), `check.sh`, presupuesto (nota 1683 B, álbum 58 610 B) y E2E `--workers=3` **656 pasaron, 0 fallos** (5,6 min), todos rc=0. Log del servidor (`FO_E2E_SERVER_LOG`, scratchpad): 0 respuestas 429 y ningún «No se pudo leer la sesión». El gate de `editor-temporal`, que fallaba en 3 de 5 suites, pasa.
- ADR-0038 (supuesto) y `checkpoints/T55-review.md` incorporados. T55 → `hecha`.

### 2026-12-04 23:45 CST — T37 ronda 4 verificada
- `2b5f81b` (solo `t37-inp`, `t37-seo`, `evidencia.md`, checkpoint). Hallazgo 1: `performance.interactionCount` debe crecer tras la acción (falla si Chromium no lo expone) y la espera fija pasó a `expect.poll`. Hallazgo 2: por ruta compara `<title>`/`og:title` con H1, `description` = `og:description`, `twitter:card` válido, canónica = `og:url`, `og:image` absoluta con 200 y JSON-LD con `@type` esperado (`PoliticalParty`, `CollectionPage`, `NewsArticle` con `headline`/`description`/`image`, `ImageGallery`, `WebPage`) y `url` canónica. Hallazgo 3: filas de `evidencia.md` separadas por ejecución con las horas del checkpoint; CA-56 con hora. Worker: `t37-inp t37-seo` 14 pasaron (23:43); sin defectos nuevos.
- Verificado por el coordinador leyendo el diff; los tres hallazgos quedan resueltos. Se integra tras cerrar T55 (serie). Implementer detenido.
- El usuario pidió sumar Antigravity (`agy`) como worker; propuesta de reparto enviada, a la espera de su OK y del modo de permisos.

### 2026-12-04 23:40 CST — Revisión de T37: cambios; ronda 4
- Reviewer (`checkpoints/T37-review.md`): veredicto **cambios**. Verificados por el coordinador en el código:
  1. `t37-inp.e2e.ts:35`: `durations.every(...)` aprueba con lista vacía → válido. Se pide `performance.interactionCount` como señal de que la interacción ocurrió.
  2. `t37-seo.e2e.ts:20-38`: solo presencia (`/\S/`, `toBeTruthy()`) → válido. Se pide comparar valores y `@type` de JSON-LD; si la app no cumple CA-50, defecto.
  3. `evidencia.md`: CA-44 cita un comando y hora (19:36, `--workers=1`) que no constan (ronda 3: `--repeat-each=10 --workers=3`); CA-48 dice 18:05 y el checkpoint 17:59; CA-56 sin hora → válido.
  4. Movimiento reducido solo en reposo: sugerencia, ya declarado como límite.
- Sin mutaciones de prueba (el reviewer no edita código): aceptado; los hallazgos 1 y 2 son verificables por lectura. Encargo `dispatch/T37-implementer-ronda4.md`; T37 reanudada por ID. Reviewer detenido.

### 2026-12-04 23:38 CST — Revisión de T55 verificada; T55 integrada en la raíz, suite en curso
- Reviewer (`checkpoints/T55-review.md`): veredicto **cambios**, dos bloqueantes. Verificación del coordinador:
  1. «Causa sin confirmar»: **parcialmente válido**. El mecanismo está reproducido (429 a las 150 lecturas desde una IP) y la ruta es estructural: `hooks.server.ts` (`handleFetch`) reenvía `cf-connecting-ip` del cliente en las peticiones internas, así que toda la suite comparte la cubeta `IP|/get-session`. Criterio ajustado por el coordinador: la confirmación final es la suite integrada con `FO_E2E_SERVER_LOG` (y `readSession` ya informa el código HTTP si reaparece).
  2. «Consumo de sesión sin límite»: **refutado** con el código de Better Auth 1.7.28 (`dist/api/rate-limiter/index.mjs`): con `storage: 'database'` el limitador lee `rate_limit` en cada petición (también al rechazar) y escribe en las admitidas, así que nunca acotó el coste de D1; la exención lo reduce. El abuso por volumen corresponde al perímetro (Rate Limiting de Cloudflare, ADR-0010). Comprobaciones del reviewer que sí confirman la corrección: la regla es por igualdad exacta (sin prefijos), `/sign-in/*`, `/two-factor/*` y `/change-password` conservan sus límites, ninguna otra ruta de auth se llama en cada navegación; servidor `auth` 267, E2E filtrada 92, lint y typecheck correctos.
- Integrada: `1aef594`, `a579d2a`, `097bc22`, `c4055c8` (cherry-pick de `0eba4e6`…`4d97393`). ADR-0038 (supuesto) con estos hallazgos y fila en `docs/adr/README.md`. Suite integrada en curso con captura del servidor.

### 2026-12-04 23:37 CST — T37 entregada; D5/D6 → T56; reviewer de T37
- T37 `dc3f4e7`: D3/D4 descartados en reposo (esperando animaciones antes de axe); movimiento reducido en todas las rutas; Escape/foco en los diálogos barridos; tabla de límites explícita en el checkpoint y `evidencia.md`. Nuevos **D5** (Escape en «Tu sesión expiró» deja el foco en `body`) y **D6** (igual en «Hay cambios más recientes»), reproducidos en escritorio y móvil; casos con `test.fixme`.
- Diagnóstico del coordinador: `post-editor.svelte` deshabilita Guardar durante el guardado (`disabled={busy || !valid}`), el foco cae a `body` y `rememberFocus` lo guarda al abrir el diálogo. → **T56** (`fix` S) en los dos diálogos compartidos, sin tocar llamadores; quita los `fixme` de D5/D6.
- T37 es L: reviewer `f004-t37-rev` con `dispatch/T37-reviewer.md` (aserciones que fallan de verdad, limpieza, axe tras animaciones, `evidencia.md` honesta). Implementer detenido. ADR-0038 redactada (sin commit) para integrar con T55.

### 2026-12-04 23:34 CST — T55 lista para revisión
- `f0adfa0`: captura del servidor opcional con `FO_E2E_SERVER_LOG` (sin la variable, comando idéntico al anterior); implementer: `t55-` con y sin variable (ruta con espacios) 2/2; lint y typecheck correctos. Implementer detenido.
- T55 es M y cambia política de seguridad: reviewer `f004-t55-rev` con `dispatch/T55-reviewer.md` (alcance exacto de la exención, abuso de `get-session`, otras rutas de `/api/auth/*` en cada navegación). T55 → `en-revision`.

### 2026-12-04 23:32 CST — T55: corrección aceptada; captura del servidor opcional
- `0eba4e6`: `customRules['/get-session'] = false` en `better-auth.ts` (lectura sin credenciales; `/sign-in/*` y `/two-factor/*` conservan 5 intentos; resto de reglas por defecto); `readSession` incluye el código HTTP en su error; prueba del servidor (110 lecturas desde una IP → 200) y `t55-session.e2e.ts` (150 lecturas concurrentes con IP propia `198.18.55.55`, para no agotar el cupo de la suite). Server `auth` 267, lint, typecheck y `check.sh` correctos.
- Su suite completa **antes** de corregir: 652 pasaron, 4 fallos (las 2 de T55 con 429, más t12 y t15, probablemente por la ráfaga agotando el cupo de 127.0.0.1); los gates de T05 pasaron. Después: filtrada 91 pasaron; `t05` «editor 375» (axe, «navegación destruyó el contexto») falló en conjunto y pasa aislada → lo juzga el coordinador con la suite integrada. Motivo de su «bloqueo».
- Pedido: la captura del servidor en `playwright.config.ts` fija a `/tmp/fo-t55-playwright-server.log` pasa a opcional con `FO_E2E_SERVER_LOG`. Al integrar se registrará la exención en una ADR.

### 2026-12-04 23:29 CST — Tercera cuenta de Codex; T37 y T55 retomadas
- El usuario cambió de cuenta: 5 h al 100 % (renueva 2026-12-05 04:28), semanal 69 %. T37 y T55 retomadas por ID con sus encargos vigentes (`T37-implementer-ronda3.md`, `T55-implementer.md`), con aviso de reanudación.

### 2026-12-04 19:40 CST — Pausa: la segunda cuenta de Codex llegó a su límite
- `f004-t37-impl` y `f004-t55-impl` mostraron «You've hit your usage limit… try again at Dec 5th, 2026 12:05 AM» (pie de Codex: 5 h al 0 %, semanal 23 %). Terminales cerradas.
- T37: `c0a8aa9` + sin commit `t37-dialogs.e2e.ts`, checkpoint y `t37-reduced-routes.e2e.ts` (nuevo). T55: `5659d49` + sin commit `playwright.config.ts`, `read-session.ts`, `read-session.test.ts`, `t55-session.e2e.ts`, checkpoint. Sesiones registradas arriba para `codex resume`.
- **Hallazgo de T55 (19:34):** `t55-` reproduce **HTTP 429** en una ráfaga de 150 lecturas de `get-session` con una sola IP: se confirma la hipótesis del limitador de Better Auth. Falta compararlo con la suite completa y corregir.

### 2026-12-04 19:31 CST — Bloqueo de T37 resuelto; T55 abierta para el 500 del gate
- T37 (`9861f06`…`c0a8aa9`): bloques 6 (auditoría conjunta, P1) y 7 (`evidencia.md`) cerrados; bloque 2 parcial. Bloqueó por **D3** (contraste 4,46:1 en el diálogo de insertar publicación, móvil, 1/5) y **D4** (3,06:1 en «Tu sesión expiró», móvil, 2/15), con `test.fixme`. No reprodujo el fallo del gate (10/10 con 3 workers).
- **Decisión del coordinador:** D3/D4 son medidas a mitad del fundido de `motion-pop` (`Dialog.Content`, opacidad animada; colores intermedios y fallos esporádicos), no defectos de la app: T37 corrige sus pruebas (esperar a que terminen las animaciones antes de axe), quita los `fixme` y repite en móvil ×10; si falla en reposo, se reabre. Cobertura restante acotada: tabla explícita de lo no cubierto, movimiento reducido en todas las rutas y Escape/foco en los diálogos ya barridos; el resto como límite en `evidencia.md`. Overlay de Impeccable sin navegador: límite aceptado. Encargo `dispatch/T37-implementer-ronda3.md`.
- **Diagnóstico del coordinador del 500 del gate:** `admin/(session)/+layout.server.ts` → `readSession` lanza ante cualquier respuesta no OK de `/api/auth/get-session`; Better Auth tiene `rateLimit` con `storage: 'database'` y la regla por defecto aplica a todas las rutas → hipótesis: 429 o contención de D1 bajo la carga de la suite (una sola IP). **T55** (`fix` M) nueva: medir primero (código de estado y salida del servidor), corregir en el origen sin relajar los límites de inicio de sesión ni 2FA. Worktree `004-T55` en `5659d49`.

### 2026-12-04 19:27 CST — T54 hecha; el 500 del gate aparece en 3 de 5 suites
- `suite-t54.log` (HEAD `6f921b0`): lint, typecheck, `pnpm test`, `check.sh`, presupuesto correctos; E2E **653 pasaron, 1 fallo**: el mismo `t05-shell` «gate de editor-temporal» (móvil). T54 → `hecha` (defecto previo, ajeno a T54).
- Frecuencia en suites completas `--workers=3`: t51 ✘, t31 ✓, t21 ✓, t53 ✘, t54 ✘. Aislado siempre pasa. El log de la suite no incluye la salida del servidor (`webServer` de Playwright sin `stdout`), así que la traza del 500 no está disponible: la corrección necesitará capturarla. Se espera el informe de T37 para abrir el `fix`.

### 2026-12-04 19:19 CST — T53 hecha; T54 integrada; el fallo intermitente del gate es un 500
- `suite-t53.log` (HEAD `e226944`): lint, typecheck, `pnpm test`, `check.sh`, presupuesto correctos; E2E **649 pasaron, 1 fallo**: de nuevo `[chromium-mobile] t05-shell` «vista previa respeta gate de editor-temporal». Aislado `--repeat-each=4` → 8/8. T53 solo cambia `cross-spawn` (ESLint): no relacionado. T53 → `hecha`.
- **Hallazgo del coordinador:** el `error-context` muestra «Ocurrió un error» (página de error del panel), no la vista previa esperando: bajo carga, un `load` del servidor de la cadena del gate responde **500** en vez de redirigir. Ya pasaba antes de T21 (registro de 12 workers). Es un defecto de robustez, no de la prueba. T37 lo investiga; con su informe se abre un `fix` en la zona dueña (sesión/gate, T03/T05).
- T54 integrada (`e226944..feat/004-t54-root-layout-state`) hasta `cebba1e`; worktree retirado. T54 → `integrando`; suite en segundo plano.

### 2026-12-04 19:17 CST — T54 verificada (S)
- `9e89d3f`: comentario junto a cada `import.meta.glob` (motivo y equivalencia en build). Implementer: en `.svelte-kit/output/server/entries/pages/` las precargas apuntan a `alfa-slab-one-400.xJbzqDcr.woff2` (portada) y `libre-franklin-variable.CoHnivVc.woff2` (layout); lint y `t54-` 4/4. Implementer detenido. Se integra al terminar la suite de T53.

### 2026-12-04 19:16 CST — T54 entregada; se pide documentar la solución
- `020103a`: la precarga de Alfa Slab One pasa al `<svelte:head>` de la portada; el layout raíz ya no importa `page`. `t54-preload.e2e.ts` (1 precarga en `/`, 0 en `/notas`). Implementer: `t54- t29- t06- t02-` 38 pasaron y 2 omitidas; build, lint, typecheck y presupuesto (S-01/S-02 0 B) correctos.
- Cambió además los `import … ?url` de las fuentes por `import.meta.glob` porque con `?url` vio un `TypeError` en el SSR de `dev` bajo concurrencia tras el error simulado de T29. Solución empírica aceptada; se pide un comentario junto a cada `glob` y comprobar que en el build la precarga apunta al `.woff2` con hash.

### 2026-12-04 19:09 CST — T54 despachada
- Worktree `004-T54` en `e226944` (incluye T53), limpio. T54 → `en-curso`.

### 2026-12-04 19:09 CST — T53 verificada (S) e integrada
- `a7a1386`: override `cross-spawn: 7.1.2` en `pnpm-workspace.yaml`; diff de `pnpm-lock.yaml` limitado a `cross-spawn` (7.0.6 → 7.1.2). Coordinador: `pnpm audit --prod --audit-level high` rc=0 (queda 1 aviso bajo, fuera del umbral).
- Integrada `3309d4b..feat/004-t53-cross-spawn` hasta `1e27d85`; worktree retirado; `pnpm install --frozen-lockfile` en la raíz. T53 → `integrando`; suite completa en segundo plano (cambia dependencias).

### 2026-12-04 19:05 CST — Usuario cambió de cuenta de Codex; T37 retomada y T53 despachada
- Cuenta nueva: 5 h al 100 % (renueva 2026-12-05 00:04), semanal 38 %. Fin de la pausa.
- T37: `004-T37` en `b3d2e9e` con `t37-dialogs.e2e.ts` y checkpoint sin commit; retomada por ID con `dispatch/T37-implementer-reanudar.md`.
- T53: worktree `004-T53` en `3309d4b`, limpio. T37 y T53 → `en-curso` (archivos disjuntos).

### 2026-12-04 18:27 CST — T37 cortada por el límite de uso; defectos convertidos en T53 y T54
- `f004-t37-impl` mostró «You've hit your usage limit… try again at 10:16 PM». Terminal cerrada. Avance (commits `c88e8f4`, `0686e81`, `91881c6`, `b3d2e9e`): bloque 1 (críticos), 3 (52 capturas de 26 vistas), 4 (Lighthouse de 6 rutas, presupuesto, tokens, guía, audit) y 5 (clon limpio: instalación 9 s, migración y semilla 31 s, build 9 s, suite **734 pasaron, 12 omitidas**) cerrados; bloque 2 a medias; 6 y 7 pendientes. Sin commit: `t37-dialogs.e2e.ts` y checkpoint.
- Lighthouse (todas ≥ 90; LCP): `/` 1690, `/notas` 1730, `/notas/<slug>` 1828 (buenas prácticas 92), `/galeria` 1707, **`/galeria/<slug>` 2436** (rendimiento 98; margen 64 ms), `/aviso-de-privacidad` 903; CLS 0.
- Defectos verificados por el coordinador:
  - **D2** reproducido: `pnpm audit --prod --audit-level high` → 1 crítica, 2 altas en `cross-spawn@7.0.6` (vía `eslint` de `packages/config`, `dependencies`); corregido en ≥ 7.1.1 → **T53** (`fix` serial, override exacto `7.1.2`; dependencias solo en `fix` serial según `MEMORY.md`).
  - **D1** (500 por `state_read_outside_render` en `+layout.svelte:10`, arranque en frío de `dev`): coincide con el registro previo → **T54** (mover la precarga de la fuente de titulares a la portada; el layout deja de leer `page`).
  - **P1** (botones del error 500 con igual jerarquía): propuesta de gusto; se decide tras la auditoría conjunta.
- Encargos listos: `T37-implementer-reanudar.md`, `T53-implementer.md`, `T54-implementer.md` (`BASE` al crear worktrees). T37 → `bloqueada (cuota)`; T53 y T54 → `lista`.

### 2026-12-04 17:47 CST — T52 hecha
- `7260716`: `preload-helper` sin mapa se acepta solo con nombre **y** SHA-256 fijado (`e2faa62a…`), como `rolldown-runtime`; aparece en `galeria/[slug]`. Implementer: mutación temporal de un byte → rc=1, restaurado con `git diff --exit-code`; lint y `check.sh` correctos.
- Coordinador: presupuesto rc=0 en el worktree (S-05 **58 720 B**, S-03 1683 B). S-05 creció ~480 B desde T51 (58 242) por la reorganización de chunks compartidos al integrar T31/T21: margen 2,7 KB, vigilar.
- Integrada `d2029ae..feat/004-t52-budget-preload-helper` hasta `6d8a8af`; worktree retirado. Raíz: lint, `check.sh` y presupuesto correctos (solo cambia un script de verificación; sin E2E). T52 → `hecha`.

### 2026-12-04 17:42 CST — T37 y T52 despachadas
- **T52** nueva (`fix` S): `preload-helper` exento por nombre en `bundle-budget.mjs` (hallazgo 1 de la revisión de T33) → nombre + hash o eliminar la excepción; prueba temporal de fallo cerrado.
- **T37** (L): encargo `dispatch/T37-implementer.md` por bloques con commit (E2E críticos §16.2, barridos axe/teclado/movimiento/SEO/HTTP/CSP/INP, capturas, Lighthouse de **todas** las públicas incluida S-05, clon limpio con suite completa una sola vez, auditoría conjunta, `evidencia.md`). No corrige código: `## Defectos para el coordinador`. Incluye comprobar la intermitencia de `t05-shell` (gate `editor-temporal`, móvil).
- Worktrees `004-T52` y `004-T37` en `d2029ae`, limpios. Cuota: 5 h 81 %, semanal 81 %. Ambas → `en-curso` (2 procesos; archivos disjuntos).

### 2026-12-04 17:41 CST — T21 y T36 hechas
- `suite-t21.log` (HEAD `f58fd46`): lint, typecheck, `pnpm test`, `check.sh`, presupuesto y E2E **650 pasaron, 0 fallos**. T21 → `hecha`.
- T36 integrada en serie (`f58fd46..feat/004-t36-admin-guide`) hasta `bc14d81`; worktree retirado. Solo documentación y un script de Node: `check-guide` (11 secciones, 8 imágenes), Prettier, `pnpm lint` y `check.sh` correctos en la raíz; sin E2E (no toca la app). T36 → `hecha`.

### 2026-12-04 17:40 CST — Cambios de T36 verificados
- `851812d`: 2FA con paso **Continuar** propio; álbum: texto alternativo en todas las fotos; nota existente (abrir por título, **Cambiar portada**, guardar actualiza la publicada); álbum: **Mover antes/después**, **Quitar del álbum**, **Retirar de publicación**. `check-guide` y Prettier correctos.
- Coordinador: comprobado en el código (`posts/service.ts` actualiza la nota publicada al guardar; `ui-text/album-editor.ts` `lastPhoto` y `galeria/[id]/+page.svelte`; `ui-text/post-editor.ts` `changeCover`). Correcciones de hecho verificadas: sin segunda ronda de reviewer. Implementer detenido.

### 2026-12-04 17:38 CST — Revisión de T36: cambios; devueltos al implementer
- Veredicto «cambios». Verificados en el código: (1) 2FA: falta tocar **Continuar** entre el QR y el campo del código (`enrollment.svelte`, paso 2→3) → **bloqueante**; (2) álbumes: publicar exige texto alternativo en **todas** las fotos (`albums/service.ts`, `publish`), la guía decía «al menos una» → **bloqueante**. Sugerencias aceptadas por ser tareas habituales: (3) editar nota existente y **Cambiar portada**; (4) reordenar (**Mover antes/después**), **Quitar del álbum** y **Retirar de publicación** en álbumes.
- `T36-review.md` copiado a la raíz; reviewer cerrado. Encargo `dispatch/T36-implementer-cambios.md` (nuevo proceso: la sesión del implementer no quedó registrada). T36 → `en-curso`.

### 2026-12-04 17:37 CST — Reviewer de T36 en marcha (t12p) tras dos pánicos
- t12n repitió el pánico de ratatui (índice en la columna 119 con el panel a 115). Hipótesis: carrera entre el arranque de Codex y `herdr-app do terminal.keep` de `dispatch.sh`, que encoge el panel mientras Codex dibuja. Lanzado con el mismo comando y la misma tarea que `dispatch.sh`, pero colocando el panel 12 s después: arrancó y sigue trabajando (t12p). Registrado en `MEMORY.md`.

### 2026-12-04 17:36 CST — Reviewer de T36 relanzado
- t12m salió con 101 al arrancar (pánico de ratatui «index outside of buffer», 115×30); worktree sin cambios. Relanzado con el mismo encargo (tercer caso: t11n, t128).

### 2026-12-04 17:36 CST — T36 verificada por el coordinador; reviewer despachado
- T36 (`fb497e2`, `2bbef79`): `docs/guia-del-panel.md` (1256 palabras, 11 secciones, roles, «Qué hago si…»), 8 capturas de 375 (176 KB en total, ninguna > 300 KB), `check-guide.mjs` (sin prueba `node --test`). `check-guide` rc=0; Prettier correcto.
- Coordinador: lectura completa de la guía (CA-55): clara, sin jerga salvo la citada y explicada («URL», «SEO»); «5 MiB» es el texto real de `ui-text/upload.ts`. Reglas probadas con cambios temporales restaurados (`git diff --exit-code`): término vetado → rc=1; «multimedia»/«intermedia» → 0; vetado dentro de código → 0; sección faltante → 1; imagen inexistente → 1; imagen sin texto alternativo → 1.
- T36 es M: reviewer `f004-t36-rev` con `dispatch/T36-reviewer.md` (exactitud de cada etiqueta y paso contra `ui-text` y el código del panel; sin E2E ni builds). Implementer detenido. T36 → `en-revision`.

### 2026-12-04 17:31 CST — T36 despachada
- Encargo nuevo `dispatch/T36-implementer.md` (lectores sin perfil técnico, textos reales de `ui-text`, secciones obligatorias, capturas de 375 copiadas con límite de tamaño, `check-guide.mjs` con términos vetados como palabra completa; sin E2E ni builds). Worktree `004-T36` en `f58fd46` (incluye T21), árbol limpio. T36 → `en-curso`.

### 2026-12-04 17:30 CST — T31 hecha; T21 verificada (S) e integrada
- `suite-t31.log` (HEAD `061105b`): lint, typecheck, `pnpm test` (web 79), `check.sh`, presupuesto (S-03 **1683 B**) y E2E **644 pasaron, 0 fallos**. T31 → `hecha`.
- T21 (`f0ecfd4`, `ed6d900`, `7904629`): `+page.server.ts` usa el lector público solo para ajustes y redes, y pasa al cliente exactamente los campos que usa `Footer` (nombre, lema, contacto; redes `id`/`platform`/`url`); la nota se pide con `createApi` a `/api/admin/posts/:id`; franja fija con estado y «Volver al editor»; `noindex`; error con request-id; sesión expirada → login con `redirectTo`. Verificado por el coordinador: `t21- t05-shell` 46/46, `screenshots --check`, tokens; captura `borrador-375` revisada. Implementer detenido.
- Integrada `061105b..feat/004-t21-preview` hasta `92e6fe2`; worktree retirado. T21 → `integrando`; suite en segundo plano.

### 2026-12-04 17:28 CST — Bloqueo de T21 («Probar»): se aceptan las etiquetas existentes
- T21 (`f0ecfd4`, `ed6d900` + cambios sin commit): `t21-` 6, `t05- t07- t31-` 64 + 2 omitidas, Vitest 79, check/lint/tokens/build/typecheck/`check.sh` correctos. Bloqueó porque el encargo pedía la fachada con «Probar» y el HTML del servidor (`render.ts`) trae «Ver video de YouTube», etc.
- **Decisión del coordinador:** «Probar» viene del inventario (P-05, l. 286) como descripción de la acción de cargar el contenido real; CA-7 solo exige «embeds con fachada». La vista previa debe mostrar lo mismo que el público: se aceptan las etiquetas del renderizador sin cambios. El error es del encargo, no de T21. Se pide cerrar (commit pendiente y aviso).

### 2026-12-04 17:19 CST — T21 despachada
- Worktree `004-T21` en `061105b` (incluye T31), árbol limpio; `Commit base` fijado en el encargo. T21 → `en-curso`.

### 2026-12-04 17:19 CST — Revisión de T31 aprobada; T31 integrada
- Reviewer: **aprobado** sin hallazgos. Vitest 79; `t31- t07-` 24 pasaron y 2 omitidas; presupuesto S-03 1683 B; Zod temporal en `post.ts` rechazado (rc=1) y restaurado con `git diff --exit-code`; objetivos táctiles de compartir ≥ 44 px a 375; capturas 375/1280 sin desborde. No comprobó la caché del módulo ni T21.
- Coordinador: el módulo sale en `_app/immutable/workers/post-*.js`, cubierto por la regla `/_app/immutable/*` → `Cache-Control: public, immutable, max-age=31536000` del adaptador de Cloudflare.
- `T31-review.md` copiado a la raíz; reviewer cerrado. Cherry-pick `c2b064c..feat/004-t31-public-post` hasta `386dfd0`; worktree retirado. T31 → `integrando`; suite en segundo plano.

### 2026-12-04 17:16 CST — Cuota renovada; reviewer de T31 despachado
- `account/rateLimits/read`: 5 h al 100 % (renueva 22:16), semanal 84 %. Fin de la pausa.
- Worktree `004-T31` en `9acbec9`, árbol limpio. Reviewer `f004-t31-rev` con `dispatch/T31-reviewer.md`.

### 2026-12-04 14:00 CST — Encargo de T21 actualizado (pausa de cuota)
- `dispatch/T21-implementer.md` (del 2026-12-03) contrastado con el código: marcador existente de la vista previa y pruebas de gate de `t05-shell`, `article-view` con cambios de T31, fachadas con CSR en el panel, ritmo de cuota (sin suite completa ni Lighthouse; `t05- t07- t31-`). `Commit base` sigue como `BASE`: se fija al crear el worktree, **después** de integrar T31.

### 2026-12-04 14:00 CST — T31 con ADR-0037 verificada; reviewer en espera de cuota
- T31 `9acbec9` (`perf(notas): mejorar lectura sin hidratar la página`): `csr = false`; `$lib/enhance/post.ts` (aplica `embedFacade` a `.reading`, copiar con aviso `role="status"`, `navigator.share` si existe) cargado con `?worker&url` en `<svelte:head>`; `share.svelte` estático con botones `hidden`; Vitest `post.test.ts`. Implementer: módulo servido compilado (3889 B, sin imports sin resolver), HTML sin arranque de SvelteKit, Zod temporal rechazado por el verificador, Lighthouse **100/100/92/100, LCP 1878 ms**, CLS 0.
- Coordinador en el worktree: presupuesto **S-03 1683 B**, S-05 58 364 B; `t31- t07-` 24 pasaron y 2 omitidas; Vitest 79. Implementer detenido.
- Cuota Codex: 5 h al **6 %** (renueva 17:53). **Despachos en pausa** (§9). Encargo del reviewer preparado (`dispatch/T31-reviewer.md`). T31 → `en-revision` (reviewer pendiente).

### 2026-12-04 13:55 CST — Decisión del usuario: S-03 sin hidratación (ADR-0037); T31 ampliada
- Usuario eligió «página sin hidratar + script mínimo» frente a ajustar criterios o recortar lo compartido.
- Coordinador: ADR-0037 (aceptada), fila en `docs/adr/README.md`, aclaración en CA-49 de la spec, entrada en `MEMORY.md`, ampliación en la tarjeta T31 y encargo `dispatch/T31-implementer-isla.md` (módulo `$lib/enhance/**` que reutiliza `embedFacade` sin tocarlo; URL compilada por Vite sin cambiar `vite.config.ts`; budget cuenta el módulo; E2E con y sin JS; Lighthouse una vez). T31 → `en-curso`.

### 2026-12-04 13:52 CST — T31 bloqueada: CA-48 y CA-49 en S-03 necesitan decisión
- Recorte (`685eb4d`, solo checkpoint): unificar estado de `share` → 62 013 B (+6); integrar `share` en la página → 62 152 B (+145); ambos descartados. Faltan 567 B; los candidatos restantes (icono de `card-news` 305 B, `format` 778 B) son compartidos. Bloqueo legítimo; terminal cerrada.
- LCP, medido por el coordinador en un worktree temporal de `647a495` (retirado, sin commit), `/notas/actividad-demo-1-actualizada`:
  - tal cual: **LCP 2860 ms** simulado (FCP 1053); **observado 194 ms**. Desglose: TTFB 102, retraso 52, carga 25, render 14 ms. Elemento LCP: portada (PNG de 4,5 KB, `fetchpriority=high`, en el HTML).
  - con `inlineStyleThreshold: 100_000`: 2793 ms → el CSS bloqueante no es la causa.
  - con `csr = false` en la ruta: **LCP 1885 ms**, rendimiento 100.
  - Causa: en la simulación (4G lenta) la portada compite con ~75 KB de JS en `modulepreload` (alta prioridad) y ~90 KB de fuentes (Libre Franklin precargada, Zilla Slab 600 y 700 y Alfa Slab One). La hidratación completa de S-03 cuesta ~1 s de LCP. S-05 (58 KB) probablemente igual (no medido).
- Cuota Codex: 5 h al 20 % (renueva 17:53), semanal 40 %. Se pregunta al usuario.

### 2026-12-04 13:48 CST — T31 tras T51: S-03 62 007 B, LCP 2855 ms; recorte acotado
- T31 rebasada sobre `c2b064c` (commits `8b9e5d8`…`647a495`, sin conflictos): S-05 58 242, **S-03 62 007 B** (+567), sin Zod; Lighthouse 96/100/92/100, CLS 0, **LCP 2855 ms**; `t31- t07-` 20 pasaron; lint/typecheck/`check.sh` correctos. Avisó «bloqueado» sin intentar el recorte.
- Coordinador (desglose de chunks de S-03, gzip): runtime común 26 287 + 16 693; layout público 3084; exclusivos: página+compartir 1493, fachadas 1471, `article-view` 892, `card-news` 826 + icono 305, `format` 778, `content-body` 320.
- Cuota de Codex: ventana de 5 h al **20 %** (renueva 17:53), semanal 40 %. Encargo acotado `dispatch/T31-implementer-recorte.md` (solo presupuesto, sin Lighthouse ni suite). El LCP lo mide el coordinador aparte (sin commit): CSS bloqueante → probar `kit.inlineStyleThreshold`.

### 2026-12-04 13:43 CST — T33, T51, T34 y T49 hechas; T31 retomada
- `suite-t51.log` (HEAD `d521ce8`): lint, typecheck, `pnpm test`, `check.sh` correctos; **presupuesto en verde** (S-05 58 242 B; `/aviso-de-privacidad` 0 B); E2E **627 pasaron, 1 fallo**: `[chromium-mobile] t05-shell` «vista previa respeta gate de editor-temporal» (se quedó en `/admin/notas/1/vista-previa` 30 s).
- Fallo verificado como intermitencia previa: repetido aislado en la raíz `--repeat-each=4` → 8/8; ya había fallado bajo carga (registro de 12 workers, línea «2 fallos en `t05-shell`»). Carga media durante la suite ~5,6. **Para T37:** endurecer esa prueba o la redirección del gate. T33, T51, T34 y T49 → `hecha`.
- T31: worktree en `6661e6e`, árbol limpio. Sesión `01a24244-6d85…` retomada con `dispatch/T31-implementer-cierre2.md` (rebase sobre T51, recorte de S-03 en su alcance, LCP con bloqueo con datos si la causa es CSS compartido). T31 → `en-curso`.

### 2026-12-04 13:35 CST — T51 verificada; T51, T34 y T49 integradas
- T51 (`87250a8`, `00c9b3c`): `router: { resolution: 'server' }` con comentario CA-49; `t51-routing.e2e.ts` navega en cliente del panel a Notas, Galería e Imágenes (marca en `html` que prueba que no recarga) sin violaciones de CSP. Implementer: presupuesto S-05 61 539 → **58 241 B**; `t51- t05- t03- t33-` 78 pasaron; lint, typecheck, `check.sh` y build correctos. Coordinador: `t51-` 2/2. Implementer detenido.
- Integradas en serie: T51 (`1c9541f..`), T34 (`b06cc4f..`), T49 (`1a4c44d..`), sin conflictos, hasta `ecc9fc7`. Worktrees retirados. Una sola suite para las tres (tareas S independientes; si falla, se aísla por commit). T51, T34 y T49 → `integrando`.

### 2026-12-04 13:31 CST — Suite con T33: E2E en verde, presupuesto en rojo
- `suite-t33.log`: lint, typecheck, `pnpm test`, `check.sh` correctos; E2E **608 pasaron, 0 fallos**; presupuesto rc=1 (solo S-05 61 539 B > 61 440). T33 sigue `integrando` hasta que T51 deje el presupuesto en verde.

### 2026-12-04 13:31 CST — T49 verificada (S)
- T49 (`8c2dee6`, `7d9e629`): `fullscreen` en `media-edit`, `conflict-dialog` y `session-expired-dialog`; `media-edit` con cuerpo desplazable y `Dialog.Footer` `shrink-0`. Solo archivos del alcance. Implementer: `t49- t09- t11- t23- t24-` 119 pasaron y 1 omitida (arrastre móvil); check, lint, Vitest 77, tokens, build y `check.sh` correctos.
- Coordinador: `t49-` 12/12, `screenshots --check` correcto; captura `media-375` revisada (ocupa el viewport, pie fijo abajo). Implementer detenido. Se integra tras T51 y T34.
- Suite con T33 en la raíz: lint, typecheck, test y `check.sh` correctos; presupuesto rc=1 (S-05 61 539 B, causa ya registrada → T51); E2E en curso.

### 2026-12-04 13:29 CST — El JS público crece con cada ruta: T51 (`router.resolution: 'server'`)
- T31 (rebase sobre `e1df31a`, commits `54e80f7`…`6661e6e`): S-03 **65 382 B**, S-05 61 618 B (> 61 440), sin Zod; Lighthouse 96/100/92/100, CLS 0, **LCP 2732 ms** (portada con `fetchpriority=high`, eager y descubrible; fases sin simular TTFB 170 / retraso 11 / carga 76 / render 21 ms; CSS bloqueante e hidratación). `t31-` `t07-` 20 pasaron; lint, typecheck y `check.sh` correctos. Se bloqueó por el presupuesto.
- Verificado por el coordinador: **en la raíz sin T31** el presupuesto ya falla: S-05 61 539 B (suite de T33, rc=1). En el worktree de T33 medía 61 436 B. Causa: SvelteKit envía al cliente la lista de todas las rutas en el chunk de entrada; cada ruta integrada (T32, y luego T34, T21…) suma bytes a toda página pública con CSR. El margen de 4 B no era real.
- Medición del coordinador en un worktree temporal (sin commit, ya retirado): con `router: { resolution: 'server' }` S-05 baja a **58 241 B** (−3,3 KB) y deja de depender del número de rutas.
- **Decisión del coordinador (reversible):** nueva tarea **T51** (`fix` serial S) con esa opción en `vite.config.ts`, verificada con E2E de navegación en cliente del panel sin violaciones de CSP. T33 queda `integrando` hasta que T51 deje el presupuesto en verde. T31 espera a T51 (rebase y recorte de ~1 KB en S-03 más el LCP); terminal cerrada, se retoma por ID.

### 2026-12-04 13:23 CST — T31 retomada para cierre
- Worktree `004-T31` en `473137f` (checkpoint y `lighthouse.json` sin commit). Sesión `01a24244-6d85…` retomada con `dispatch/T31-implementer-cierre.md`: rebase sobre `feat/004-frontend-mvp` (ya trae T33), presupuesto S-03, diagnóstico del LCP 3013 ms con el informe de Lighthouse, `t31-` y `t07-`. T31 → `en-curso`. 2 procesos.

### 2026-12-04 13:22 CST — T32 hecha; T33 integrada, suite en curso
- Suite raíz con T32 (`a1e1912` + registros): lint, typecheck, `pnpm test` (web 77), `check.sh`, presupuesto y E2E **600 pasaron, 0 fallos**. T32 → `hecha`.
- T33 integrada en serie (`b437f3d..feat/004-t33-lightbox`, 12 commits) hasta `8c80fb7`; worktree retirado (revisión ya en la raíz). Suite en segundo plano (presupuesto S-05 a vigilar).

### 2026-12-04 13:19 CST — T49 relanzada
- t128 salió con 101: pánico de la interfaz de Codex (ratatui «index outside of buffer», 115×30) antes de trabajar; worktree sin cambios. Relanzada con el mismo encargo (mismo caso que t11n el 2026-12-03).

### 2026-12-04 13:19 CST — T34 verificada (S); T49 despachada
- T34 (`03c0780`, `d108a95`): `/aviso-de-privacidad` con `content-body`, «Última actualización» y vacío; DEV `__t34_empty`/`__t34_text`; JSON-LD `WebPage`; 0 B de JS. Verificado por el coordinador: `check` 0 errores, lint, tokens, `t34-` 6/6, `screenshots --check`; captura `texto-375` revisada. La fecha es `updatedAt` de toda la fila de ajustes (riesgo de la tarjeta, aceptado). Implementer detenido; se integra tras T33.
- T49: worktree `004-T49` en `1a4c44d`, árbol limpio; encargo con base y ritmo nuevo. T49 → `en-curso`.

### 2026-12-04 13:17 CST — Revisión de T33: aceptada
- Reviewer: 76 E2E (`t33- t05- t03-`), Vitest 75, tokens y presupuesto (61 436 B) correctos; reintroducir la reexportación de `mediaUrl` hace fallar el presupuesto (89 154 B, dependencia prohibida). Ruta de `init` cubre `/admin`, `/dev/ui` y descendientes; CSP sin cambios.
- (1) «Bloqueante» `preload-helper` exento por nombre en `bundle-budget.mjs`: **preexistente** (`87e2c38`, T02), fuera del diff de T33; el verificador mide nuestro propio build. **Para T37:** fijar su hash como el del runtime o inspeccionarlo.
- (2) Sugerencia de carrera en navegación con CSR desde S-05 al panel: **descartada**: ninguna página ni componente público enlaza a `/admin`; la entrada al panel es carga completa (la cubre `init`) y los layouts conservan el `import` de respaldo.
- `T33-review.md` copiado a la raíz; reviewer cerrado. T33 → `integrando` (cherry-pick al terminar la suite de T32).

### 2026-12-04 13:14 CST — T35 hecha; T32 integrada, suite en curso
- Suite raíz con T35 (`189e959` + registros): lint, typecheck, `pnpm test` (shared 134, db 56, server 1197 + 1 omitida, web 77), `check.sh`, presupuesto y E2E **592 pasaron, 0 fallos**. T35 → `hecha`.
- T32 integrada en serie (`189e959..feat/004-t32-public-albums`) como `a1e1912`; worktree retirado. T32 → `integrando`; suite en segundo plano.

### 2026-12-04 13:14 CST — T34 despachada
- Worktree `004-T34` (`feat/004-t34-privacy`) en `b06cc4f`, árbol limpio, `tasks.md` presente. Encargo con `content-body` (decisión 23:05), ritmo nuevo y lecciones de T30. Sin archivos en común con T33. T34 → `en-curso`. 2 procesos.

### 2026-12-04 13:13 CST — T32 verificada (S); T33 a revisión
- T32 (`90ee9b7`): listado `/galeria` con `card-album` y `pagination` de T06, 404 de S-29, `csr = false` (0 B), parámetros DEV `__t32_pages`/`__t32_empty`. Verificado por el coordinador sin reviewer (S, ritmo nuevo): `check` 0 errores, lint, tokens, `t32-` 8/8, `screenshots --check`; captura `pagina-1-1280` revisada; sin `rounded-full` ni puertos fijos. Se integra al terminar la E2E de la suite de T35. Implementer detenido.
- T33 cerró en `aff28b1`. Implementer detenido. Reviewer despachado con `dispatch/T33-reviewer.md` (seguridad de `jitless` y del verificador, contrato S-05, sin suite completa).
- Cuota a las 13:12: 5 h con 61 % restante, semanal 47 %.

### 2026-12-04 13:12 CST — T33: presupuesto aceptado con 4 B de margen
- `286a61b` (`csr` en el `+page.server.ts`, manejadores de gestos consolidados): S-05 **61 436/61 440 B**, sin Zod; rutas de 0 B siguen en 0; `t33-` 8/8; `t05-` ×2 80/80; lint y typecheck correctos. No llega al margen de 300 B que pedí.
- **Decisión del coordinador:** se acepta (cumple CA-49); el margen era preferencia mía y recortar más gasta cuota sin cambiar el criterio. **Riesgo para T37:** cualquier byte nuevo en el runtime compartido de las páginas con CSR (hook `init`, `+layout`) rompe S-05; T31 (S-03) mide aparte. Se pide a T33 cerrar.

### 2026-12-04 13:06 CST — T35 integrada; suite en curso; T32 despachada
- T35 ronda 1 (`285f3af`, `6d86d3c`, `59eddca`): `escapeXml` quita los caracteres fuera del rango de XML 1.0 (por punto de código, sustitutos sueltos incluidos) con prueba unitaria; `blocksAllRobots` → `matchesRobotsPolicy`. Verificado por el coordinador (diff); sin segunda revisión (cambio pequeño).
- Integrada en serie (`58c69d0..feat/004-t35-feeds`) como `eb3e0d9..189e959`. En la raíz: Vitest web 77/77, `test:deploy` 119/119, `t35-` 4/4. Worktree retirado (revisión ya en la raíz). T35 → `integrando`; suite completa en segundo plano.
- T32: worktree `004-T32` en `189e959`, árbol limpio, `tasks.md` presente; encargo con base fijada, ritmo nuevo y lecciones de T30 (origen real en URLs, `rounded-md`). Sin archivos en común con T33. T32 → `en-curso`. 2 procesos.

### 2026-12-04 13:04 CST — T33: carrera corregida; presupuesto 68 B por encima
- `083521f` (hook `init` con importación dinámica de `$lib/zod-jitless` en `/admin` y `/dev/ui`) y `b063ca3` (`ClientInit` de `@sveltejs/kit/hooks`). `t05-` ×4 con 3 workers: **160/160**; `t03- t15- t17- t33-`: 61 pasaron, 1 omitida; lint y typecheck correctos.
- Bloqueo: S-05 61 508 B > 61 440 (la importación dinámica suma al arranque). T33 se limitó a los archivos de la ampliación porque mi encargo de cambios decía «alcance: los mismos archivos de la segunda ampliación». Aclarado: su alcance original (visor, ruta, `public-album.ts`) sigue vigente; recortar ahí con margen ≥ 300 B sin quitar accesibilidad. Enviado a la sesión viva.
- Nota: `hc send --if` solo admite `idle`/`working`; con el agente en `done` se envía sin `--if` tras leer la pantalla.

### 2026-12-04 13:02 CST — Revisión de T35: cambios
- (1) Bloqueante confirmado: `escapeXml` deja pasar caracteres de control prohibidos en XML 1.0; el reviewer publicó una nota con U+0001 y el RSS salió inválido; el esquema de `title` solo limita longitud. Corrección: quitar los caracteres fuera del rango de XML 1.0 dentro de `escapeXml`, con prueba unitaria.
- (2) BOM aceptado por el smoke: **descartado**. El encargo del reviewer era ambiguo (pedía rechazar comentarios y BOM y aceptar comentarios); un BOM no abre nada (como mucho el primer grupo cae en `*`) y `Response.text()` lo quita antes del smoke.
- Reviewer: smoke rechaza bots extra, aperturas de `/admin`/`/api`, `Allow` en `*`, falta de `Disallow: /`, cambios de mayúsculas y orden; exige `noindex`. `test:deploy` 119, smoke/http 69, `t35-` 4.
- `T35-review.md` copiado a la raíz; reviewer cerrado. Se retoma la sesión del implementer con `dispatch/T35-implementer-cambios.md` (incluye renombrar `blocksAllRobots`).

### 2026-12-04 12:59 CST — T35 entregada, a revisión
- T35 (`2f0d636`, `a7e7f71`): diff dentro del alcance (sitemap, RSS, `xml.ts`, `robots.txt` con S-33, `deploy-smoke` exige la política exacta línea a línea, pruebas). Según su checkpoint: `test:deploy` 119, smoke/http 69, `t35-` 4, build, lint, typecheck, `check.sh`.
- Leído por el coordinador: política exacta (falla cerrada); puntos para el reviewer: caracteres de control de XML 1.0 sin filtrar en `escapeXml` y el nombre `blocksAllRobots`. Implementer detenido; reviewer despachado con `dispatch/T35-reviewer.md` (acotado, sin suite completa). T35 → `en-revision`.

### 2026-12-04 12:58 CST — T33 entregada; carrera de `jitless` encontrada antes de revisar
- T33 cerró en `1cc2a41` (`t33-` 8/8; build, lint, typecheck, `check.sh`; presupuesto S-05 61 429 B). Avisó de violaciones CSP `script-src` intermitentes en `t05` (3 en su suite completa, 1 en 40 al repetir).
- Reproducido por el coordinador en su worktree: `t05-` ×2 → 79 pasaron, 1 falló (`t05-shell.e2e.ts:8`, móvil, `script-src`). En la integración sin T33 `t05-` pasó entero. Causa (deducida del código): `0388860` movió `jitless` de `hooks.client.ts` a `routes/admin/+layout.ts`; SvelteKit importa en paralelo los módulos de cada nodo de la ruta, así que Zod puede validar con JIT antes de que se configure. Carrera.
- Decisión: `hooks.client.ts` vuelve con el hook `init` (`ClientInit`, Kit 3), que importa dinámicamente `$lib/zod-jitless` en `/admin` y `/dev/ui` antes de arrancar el router; sin importación estática de Zod en lo público. Se conservan las importaciones en los layouts (navegación en cliente). Encargo `dispatch/T33-implementer-cambios.md`; verificación `t05-` ×4 sin fallos y presupuesto. T33 → `cambios`; revisión después.

### 2026-12-04 12:55 CST — T35 despachada
- Worktree `004-T35` (`feat/004-t35-feeds`) en `58c69d0`, árbol limpio, `tasks.md` presente. Encargo ajustado al ritmo nuevo (sin suite completa, sin lecturas de diseño, sin `ui-text`). Sin archivos en común con T33. 2 procesos. T35 → `en-curso`. Al entregar, revisión por reviewer (regla de seguridad del despliegue) cuando haya hueco.

### 2026-12-04 12:55 CST — T30 hecha
- Ronda 2 (`4ab4452`): la aserción `@seo` arma el canonical con `new URL('/notas?pagina=2', response.url())`. Integrada como `cbeb265`. `t30-posts` en la raíz (5200): 8/8. El resto de la suite integrada en `4ce16b8` ya estaba en verde (586 pasaron) y este cambio solo toca la prueba.
- T30 → `hecha`. Worktree `004-T30` retirado (la revisión sin commit ya estaba en la raíz, idéntica); rama conservada. Terminal cerrada.

### 2026-12-04 12:53 CST — T30 ronda 2 y cierre de T33 despachados
- T30: sesión `01a24244-d36e…` retomada con `dispatch/T30-implementer-ronda2.md` (solo la aserción del puerto). Worktree en `d9fbabc`; la revisión sin commit se conserva.
- T33: worktree `004-T33` en `e5178e7`, árbol limpio. Sesión `01a24244-d77c…` retomada con `dispatch/T33-implementer-cierre.md` (sin suite completa ni Lighthouse, por el ritmo nuevo). T33 → `en-curso`. 2 procesos.

### 2026-12-04 12:53 CST — Reanudación con otra cuenta; ritmo económico
- El usuario cambió la cuenta de Codex y pidió no gastar tan rápido la cuota. Lectura: cuenta `ea0fefbd…`, 5 h 0 %, semanal 47 %.
- Nuevas reglas (en `MEMORY.md`): tope de 2 procesos; los workers no corren la suite E2E completa (solo el coordinador al integrar); salidas filtradas; S sin reviewer; Lighthouse solo en `/` y `/notas/[slug]`.
- Orden: T30 ronda 2 (S) y T33 (retomar por ID) en paralelo; T31 después de integrar T33.

### 2026-12-04 12:52 CST — Suite integrada con T30: un defecto de la prueba de T30
- Suite raíz en `4ce16b8`: lint, typecheck, `pnpm test` (shared 134, db 56, server 1197 + 1 omitida, web 75), `check.sh` y presupuesto correctos. E2E (`--workers=3`): **586 pasaron, 12 omitidas, 2 fallaron**, ambas `t30-posts.e2e.ts:59` (`@seo`): la aserción fija `http://127.0.0.1:5230` (puerto del worktree) y la raíz sirve en 5200. HTML correcto; defecto de la prueba. Verificado en el código (línea 66).
- El `t03-session` que vio el reviewer no falló aquí. T30 → `cambios` (ronda 2 en `dispatch/T30-implementer-cambios.md`), pendiente de cuota. No se revierte la integración: es solo la prueba.

### 2026-12-04 12:50 CST — Pausa por cuota de Codex (se restablece 17:15)
- T31 y T33 cayeron en `error` con «You've hit your usage limit … try again at 5:15 PM» y el diálogo de cambio de modelo (gpt-6-luna). No se eligió ninguna opción; terminales cerradas. T31 y T33 → `bloqueada` (cuota). La ventana completa se gastó en ~30 min con 3 procesos.
- Sesiones para retomar por ID:
  - **T33** `01a24244-d77c-7f82-90b8-547df1781d0d` (worktree `004-T33` @ `e5178e7`, árbol limpio): `b1f435c` visor, `5434983` pruebas/evidencia, `7b0e30d` sin reexportación de Zod en `$lib/media`, `2a64be4` verificador acepta solo el `rolldown-runtime` con SHA-256 fijo, `0388860` `jitless` en `$lib/zod-jitless.ts` (layouts de `/admin` y `/dev/ui`; `hooks.client.ts` eliminado), `e5178e7` menos JS en el visor (fecha formateada en servidor). Ya pasó: E2E de CSP/formularios (110, un timeout de T04 móvil que aislado pasa), presupuesto S-05 **61 429 B** gzip (límite 61 440: 11 B de margen, sin Zod; resto público 0 B), `t33-` 8/8. Falta: suite completa aislada, build/lint/typecheck/check.sh, Lighthouse y cierre con `## Skills`.
  - **T31** `01a24244-6d85-75d2-a4b3-ce81f3a9c1b8` (worktree `004-T31` @ `473137f`): `507cf08` `article-view`, `ddb9dc1` página y compartir, `473137f` títulos largos. Sin commit: checkpoint y `evidence/T31/lighthouse.json`. Ya pasó: `t31-` 12/12 (título y JSON-LD hostiles), lint, typecheck, build, `check.sh`. Lighthouse: 94/100/92/100, CLS 0, **LCP 3013 ms** (> 2500, falla CA-47/48): investigar. Dos corridas de la suite completa terminaron con 143 desde fuera (máquina compartida). Falta: suite completa, Lighthouse, presupuesto tras integrar T33 (rebase).
- Observaciones para el reviewer: margen de 11 B en S-05 (frágil); el hash fijo del runtime falla cerrado al actualizar rolldown.

### 2026-12-04 12:43 CST — T30 integrada (cambios verificados); suite en curso
- T30 ronda 1 (`5bd7b28`, `bc16cd8`, `d9fbabc`): chips en `rounded-md`; E2E con `pagina=01`, `categoria` repetida y canonical filtrado; prueba renombrada. Diff verificado por el coordinador; `t30-` 8/8 en su worktree. Sin segunda revisión completa (cambio pequeño, criterio de `MEMORY.md` 2026-12-02).
- Implementer detenido. Integrada en serie (`b437f3d..feat/004-t30-public-posts`) como `21e0027..6aa3ec2`. Suite raíz en curso (`--workers=3`, con T31 y T33 activas).

### 2026-12-04 12:40 CST — Ritmo de cuota
- Pantalla de T30 al retomar: «5h 27% left · weekly 89% left». La ventana bajó ~73 % en ~25 min con 3 procesos (más rápido que el 3 % por minuto anotado el 2026-12-02). No se abren tareas nuevas; se cierran las tres en curso.

### 2026-12-04 12:39 CST — Revisión de T30: cambios
- Veredicto: cambios. (1) Bloqueante confirmado: chips con `rounded-full` (`+page.svelte:24`, `:35`) contra `DESIGN.md` §Shapes (botones públicos en `md`, `full` solo en badges y avatares). (2) Sugerencia aceptada en parte: E2E `@estado-http` para `pagina=01` y `categoria` repetida; la conservación del filtro al paginar no se prueba con 13 notas nuevas (lo cubre la paginación de T06), basta con comprobar `categoria` en enlaces y canonical.
- El reviewer reprodujo con `curl` todos los 404 de S-29 y el 200 de la página 1; presupuesto `/notas` 0 B; `t30-` `t06-` `t03-` 45 pasaron, 1 falló: `t03-session.e2e.ts:15` en escritorio («Verificación lista.» en `/dev/ui#t03`), ajeno a T30. Vigilar en la suite integrada.
- `T30-review.md` copiado a la raíz. Terminal del reviewer cerrada. Se retoma la sesión del implementer (`01a24244…`) con `dispatch/T30-implementer-cambios.md`.

### 2026-12-04 12:34 CST — T30 a revisión
- Capturas `pagina-1-375` y `categoria-vacia-1280` revisadas por el coordinador; `check-tokens` y `screenshots.sh T30 --check` correctos en su worktree. Implementer detenido (`hc kill`/`rm`), árbol limpio en `3002e3b`. Reviewer despachado con `dispatch/T30-reviewer.md`. T30 → `en-revision`.

### 2026-12-04 12:33 CST — T33: segunda fuente de Zod; segunda ampliación. T30 entregada
- T33: `7b0e30d` quita la reexportación de `$lib/media` (test 75/75); `2a64be4` hace que `bundle-budget.mjs` acepte sin mapa solo el `rolldown-runtime` con su SHA-256 exacto (falla cerrado ante cualquier cambio; al reviewer). El presupuesto ya mide y halla otra fuente: `hooks.client.ts` importa Zod para `z.config({ jitless: true })` en todo el cliente (ADR-0036). S-05: 66 394 B gzip > 61 440. Verificado.
- Decisión: `jitless` pasa a `$lib/zod-jitless.ts`, importado primero por `routes/admin/+layout.ts` y `routes/dev/ui/+layout.ts` (únicas superficies con Zod en el navegador); `hooks.client.ts` queda sin Zod. CSP sin cambios. Lo hace T33 (segunda ampliación en `dispatch/T33-implementer-ampliacion.md`), verificado con `t03- t04- t15- t16- t17- t20-` y el presupuesto. ADR-0036 se actualiza al integrar.
- T30 entregó (`e192917`, `ff1dafa`, `3002e3b`): diff dentro del alcance (17 archivos). Verificado por el coordinador en su worktree: `check` 0 errores, lint, `t30-` 8/8. Según su checkpoint: capturas 10 con `--check`, build, typecheck, `check.sh`, presupuesto (`/notas` 0 B) y suite 587 pasaron / 1 fallo de T28 (timeout de sesión, aislado 1/1).

### 2026-12-04 12:30 CST — T31: mismo bloqueo de Zod; sigue sin el presupuesto
- T31 lleva `507cf08` (`article-view` ampliado, `t07-` en verde al repetir) y la página sin commit (`t31-` 4/4, capturas 16 con `--check`). Se bloqueó por el mismo Zod de `$lib/media.ts` en S-03.
- Decisión: la corrección es de T33 (ampliación de 12:30). T31 sigue con todo menos `bundle-budget.mjs`; al integrarse T33, T31 hará rebase sobre `feat/004-frontend-mvp` y repetirá el presupuesto. Orden de integración: T33 antes que T31.

### 2026-12-04 12:30 CST — Bloqueo de T33 (presupuesto JS) verificado: se amplía su alcance
- T33 lleva `b1f435c` (álbum y visor), `5434983` (pruebas y evidencia) y `abd97b0` (bloqueo). Según su checkpoint: `check`, lint, test, tokens, `t33-` 8/8, capturas 12/12, build, typecheck y `check.sh` correctos.
- Bloqueo: `bundle-budget.mjs` detecta Zod en S-05 y luego `ENOENT` en un `.map`. Verificado: `$lib/media.ts` reexporta `mediaUrl` de `@fo/shared/media`, que crea un esquema Zod al cargar; solo `media.test.ts` lo usa desde ahí. Antes no se veía porque ninguna página pública enviaba JS. T31 (que hidrata por compartir) también lo necesita.
- Decisión: T33 amplía su alcance a `$lib/media.ts` y `media.test.ts` (commit `fix` propio) y, solo si el `ENOENT` persiste y la causa está en el verificador, a `bundle-budget.mjs` sin relajar reglas. Encargo `dispatch/T33-implementer-ampliacion.md`. T31 hereda la corrección al integrarse T33 (se integrará antes que T31).

### 2026-12-04 12:25 CST — Segundo aviso de T31: intermitente, no bloqueo
- Nota: las entradas de 12:30 y 12:34 llevan la hora estimada adelantada; ocurrieron hacia 12:18–12:20 (el reloj de `now.sh` marca 12:21 al verificar).
- T31 aplicó la ampliación sin commit (`article-view`: categoría como enlace con `min-h-touch-target`, portada con `ResponsiveImage priority` dentro de un contenedor con `aspect-ratio`) y se bloqueó porque `t07-` dio 2 fallos con 500 SSR `state_read_outside_render` en `+layout.svelte:10` (`page.url.pathname` en `<svelte:head>`).
- Verificado por el coordinador: en la raíz `t07-` 8/8; en el worktree de T31 una corrida dio 2 fallos (500 en `/dev/ui`, `@axe`), y en frío con `--repeat-each=2` 16/16; con el servidor caliente, 15 peticiones concurrentes a `/`, `/dev/ui` y `/dev/contenido` → 200. Intermitente del servidor de desarrollo al arrancar (ya visto el 2026-12-03 23:36), ajeno al diff. CSP: `style-src-attr 'unsafe-inline'` admite el `aspect-ratio` en línea.
- Se pide a T31 que continúe. **Candidato a `fix` (T37 o serial):** `state_read_outside_render` en `+layout.svelte` en frío.

### 2026-12-04 12:34 CST — Bloqueo de T33 verificado: CA-51 aclarado
- T33 se bloqueó (12:16) sin commits: el encargo pedía «slug viejo → 301» (regla general de las páginas públicas), pero `getAlbumBySlug` devuelve `PublicAlbum | null` y solo existe `post_slug_redirect`; el inventario (P-07) dice que cambiar el slug de un álbum rompe los enlaces. Verificado.
- Decisión: CA-51 se aclara en `spec.md` (el 301 es solo de notas; slug viejo de álbum → 404) y el encargo de T33 lo dice en su contrato. Se envía a la sesión viva. T31 sigue con la ampliación (enviada 12:31). Encargo de T49 redactado (`dispatch/T49-implementer.md`, base por fijar).

### 2026-12-04 12:30 CST — Bloqueo de T31 verificado: se amplía su alcance
- T31 se bloqueó (12:15) sin commits: `article-view.svelte` (T07) pinta la categoría como `<p>` sin enlace y la portada con un `<img>` propio; el encargo pide categoría enlazada a `/notas?categoria=` y portada con `responsive-image`. Verificado en el código.
- Decisión: ampliar T31 a `article-view.svelte` (commit propio, verificado con `t07-`), en lugar de duplicar la cabecera en `public/post/**`, para que T21 (vista previa, CA-7) muestre lo mismo que el público. Encargo `dispatch/T31-implementer-ampliacion.md`; se envía a la sesión viva.

### 2026-12-04 12:24 CST — T30 y T33 despachadas
- T31 arrancó (t11v, `working`). Worktrees `004-T30` (`feat/004-t30-public-posts`) y `004-T33` (`feat/004-t33-lightbox`) en `b437f3d`, árboles limpios, `tasks.md` presente. Alcances disjuntos entre sí y con T31 (`notas/+page.*` / `notas/[slug]/**` / `galeria/[slug]/**`, módulos `ui-text` propios). 3 procesos Codex (tope). T30 y T33 → `en-curso`.

### 2026-12-04 12:20 CST — Reanudación: cuota restablecida; T31 despachada
- `/sdd-resume` a petición del usuario («ya se restableció la cuota de Codex»). Cuota (`account/rateLimits/read`): cuenta `5b40985e…` (sin cambio), 5 h 0 %, semanal 0 %. Sin terminales Codex vivas ni worktrees de la 004; rama de integración limpia en `830e1c8`.
- Herdr ahora es `hc` 0.1.23 (antes 0.1.22): `run` y `send` conservan las opciones que usa `dispatch.sh`.
- T21, T30, T32–T35 y T49 → `lista` (dependencias `hecha`). T31 (camino crítico público, M) → `en-curso`: worktree `004-T31` en `830e1c8`, árbol limpio, `tasks.md` presente; encargo `dispatch/T31-implementer.md` con la base fijada.

### 2026-12-04 00:33 CST — T50 hecha; pausa por cuota semanal
- T50 (`53830fe`, `ce4f833`): el arrastre de `t23-editor` espera la marca de destino de svelte-dnd-action (acotada a `#album-photos`) antes de soltar; `t24-media:5` usa el medio fijo `demo-foto-01.png` de la semilla. Worker: arrastre ×10 con carga, `t24-media:5` ×10 junto a `t23-` (40/40), `t23-` y `t24-` completos. `fix` S verificado por el coordinador e integrado.
- Suite raíz con T50: lint, typecheck, `pnpm test`, `check.sh`, presupuesto y E2E **580 pasaron, 12 omitidas, 0 fallos**. T50 → `hecha`; worktree retirado.
- Cuota: 5 h al 78 %, semanal al 75 % (se restablece el 2026-12-10). La ventana 23:25–00:33 gastó ~12 % de la semanal con 2–3 procesos. Quedan ~2 ventanas completas esta semana para T30–T37, T21 y T49: se pausan los despachos y se informa al usuario.

### 2026-12-04 00:16 CST — T26 y T29 hechas; T50 ampliada y despachada
- Suite raíz con T26 (`2c49103`): lint, typecheck (0 errores), `pnpm test`, `check.sh`, presupuesto y E2E **564 pasaron, 12 omitidas, 0 fallos**. T26 → `hecha`; worktree retirado.
- **T29 ronda 2** (`6b05aa9`, `12f6dc3`): protección del hero en una capa `absolute inset-0` a todo el ancho; recientes con 5 en 2 + 3 (misma altura de imagen por fila) y prueba geométrica. Verificado: `check`, lint, tokens, `t29-` 16/16, `screenshots --check`; captura `cinco-recientes-1280` revisada; Lighthouse del worker 100/100/100/100 (LCP 1692 ms, CLS 0). Integrada (`06fb76a..12f6dc3`) hasta `4b5de8c`.
- Suite raíz en `4b5de8c`: todo verde salvo E2E 578 pasaron, 12 omitidas, **2 fallaron**: `t23-editor:519` (arrastre, intermitente conocido de T50) y `t24-media:5` editor (el detalle esperaba `t23.webp`, la imagen más reciente que una prueba de T23 crea y borra en paralelo; aislada ×3 en los dos proyectos: 12/12). Ninguno toca T29. T29 → `hecha`; worktree retirado.
- **T50 ampliada** a `t24-media.e2e.ts` (usar un medio estable) y despachada en `004-T50` (base `4b5de8c`) con `dispatch/T50-implementer.md`.

### 2026-12-03 23:55 CST — T48 hecha; T26 integrada; T29 a ronda 2
- Suite raíz con T48 (`c84398d`): lint, typecheck (0 errores), `pnpm test`, `check.sh`, presupuesto y E2E **534 pasaron, 12 omitidas, 0 fallos**. T48 → `hecha`; worktree retirado.
- **T26 ronda 1** (`a8e6521`, `edc3592`, `3f17855`): formulario `inert` + «Guardando…» durante el `PUT`; `load()` con secuencia y sin pisar ediciones; secuencia de edición por fila en categorías; errores por fila; icono `CircleAlert`; request-id en carga, guardado, conflicto y filas; `ConfirmDialog` con `fullscreen`; reserva del aviso reducida a `min-h-touch-target`. Verificado: `check` 0 errores, lint, tokens, `t26-` 30/30, `screenshots --check`, captura `portada-375` sin la barra encima de campos. Integrada sin segunda revisión completa (criterio de T23–T25) hasta `9906c8c`. **Nota menor para T37:** el espacio entre la descripción y el selector sigue en ~80 px (línea reservada de 44 px + separaciones).
- **T29 ronda 1** (`1816114`, `ba3175f`): primera reciente a 2 columnas con 5; degradado `from-ink/80 to-ink/60` en el contenedor del texto; enlaces de redes con `max-w-full` y `break-all`; separador en `ui-text`; parámetro DEV `__t29_long_social`. Verificado: `check`, lint, tokens, `t29-`/`t07-`/`t06-`/`t03-` 62/62, `screenshots --check`, presupuesto 0 B. En `cinco-recientes-1280`: el degradado no cubre todo el ancho (franjas claras a los lados) y la tarjeta derecha deja un vacío grande junto a la ancha → ronda 2 (`dispatch/T29-implementer-cambios.md`, sección «Ronda 2»).

### 2026-12-03 23:46 CST — Revisión de T29: cambios
- Veredicto: cambios, 3 bloqueantes, verificados: (1) 5 recientes en rejilla de 3 dejan una celda vacía (CA-16/S-32 piden «sin huecos»; `DESIGN.md` §Landing prevé 6); (2) la capa `ink` al 55 % de `DESIGN.md` §Hero da ~4.06:1 al subtítulo `body-lg` sobre una foto blanca; (3) enlaces de redes sin límite de ancho ni partición de palabras (label/handle de hasta 200). Sugerencia aceptada: separador «Nombre · @cuenta» legible.
- Puntos del coordinador: el hero sí cubre con `object-fit: cover` (el «Foto» es la imagen de prueba) y los enlaces miden 44 px de alto: descartados.
- **Decisión del coordinador (reversible):** se mantiene la capa al 55 % de `DESIGN.md` y se añade un degradado de protección con el token `ink` solo bajo el bloque de texto del hero, hasta ≥ 4.5:1 con fotos claras. Propuesta para `DESIGN.md` pendiente del usuario.
- `T29-review.md` copiado a la raíz. Se retoma la sesión del implementer con `dispatch/T29-implementer-cambios.md`.

### 2026-12-03 23:46 CST — Revisión de T26: cambios
- Veredicto: cambios, 7 bloqueantes, verificados en el código: (1) el `PUT` deja el formulario editable y `apply()`/`discard()` pisan lo editado después (reproducido por el reviewer); (2) respuestas tardías de una categoría llaman a `cancel()` y cierran la edición de otra fila; (3) `min-h-3xl` reserva ~100 px vacíos bajo el encabezado; (4) capturas móviles de página completa con la barra fija encima de campos y diálogos partidos (solo encuadre: en navegador la barra no tapa); (5) errores sin icono; (6) `ConfirmDialog` de salida sin `fullscreen`; (7) request-id solo en `NOT_FOUND` y no en categorías. Más: `load()` sin secuencia.
- Compartidos (no de T26): `conflict-dialog` y `session-expired-dialog` (T09) sin `fullscreen` → se amplía **T49**.
- `T26-review.md` copiado a la raíz. Se retoma la sesión del implementer con `dispatch/T26-implementer-cambios.md`. Terminal del reviewer t11m cerrada; reviewer de T29 terminó (t11p cerrada).

### 2026-12-03 23:42 CST — Reviewer de T29 relanzado
- El primer reviewer (t11n) salió con 101: pánico de la interfaz de Codex (ratatui «index outside of buffer», panel de 55 columnas) antes de crear sesión. Sin cambios en el worktree. Relanzado como t11p con el mismo encargo.

### 2026-12-03 23:41 CST — T26 y T29 entregadas, a revisión
- **T26** (`517e0d2`, 7 commits): declaró bloqueo por `t22-albums` (lo corrige T47; su base `314276e` no la tiene) y un timeout de `t05` (pasó aislado). Diagnóstico enviado; cerró en hecho. Verificado por el coordinador: diff dentro del alcance; `check` 0 errores, lint, tokens, `t26-` 22/22, `screenshots --check` (24) y `## Skills`. Capturas `portada-375` y `categorias-1280` revisadas: hueco vacío grande bajo el encabezado y barra fija encima del campo de imagen en 375 → al reviewer.
- **T29** (`b1b546e`): declaró bloqueo por `t23-editor › arrastre envía el orden completo`, que en la raíz (sin T29) también falla 1 de 3 con `--repeat-each=3`: intermitente de la prueba de arrastre con ratón de T23 bajo carga (como T42 en T13). Cerró en hecho. Verificado: `check`, lint, tokens, `t29-` + `t07-` 18/18, `screenshots --check`; aserciones de `t03`/`t06` solo excluyen JSON-LD. En `completa-1280`: 5 recientes dejan un hueco en la rejilla de 3 (CA-16 pide «sin huecos»), imagen del hero sin cubrir y enlaces de redes pequeños → al reviewer.
- Reviewers despachados: `dispatch/T26-reviewer.md` y `dispatch/T29-reviewer.md`. Terminales t11j y t11h cerradas.

### 2026-12-03 23:36 CST — T48 verificada e integrada; sin despachos nuevos por ritmo de cuota
- T48 (`c539afe`, `ed73159`): `expectNoAxeViolations` espera las animaciones en curso (excepto las infinitas) antes de `analyze()`. Solo el fixture. Worker: `t20-editor:4` ×10 → 20/20; `@axe` 80/80 (una primera corrida tuvo 2 fallos ajenos: `t06` «script inesperado» y un timeout de `t08`, con un error SSR `state_read_outside_render` en el servidor; al repetir, 12/12). `fix` S verificado por el coordinador; integrada (`126d651`, `29b5869`); queda `integrando` hasta la suite. Terminal t11k cerrada.
- Cuota: 35 % de 5 h en 11 min con 3 procesos. Se reserva el resto para cerrar T29 y T26 (implementación y revisión); no se abre T30/T49 en esta ventana.
- Vigilar en la suite: `t06` «script inesperado» y `state_read_outside_render` (posible intermitente del servidor de desarrollo).

### 2026-12-03 23:26 CST — Reanudación con otra cuenta de Codex
- Cuota (`account/rateLimits/read`): cuenta `5b40985e…` (cambió respecto de `ea0fefbd…`), 5 h al 0 %, semanal 63 %. Sin terminales Codex vivas. Worktrees `004-T29` (`48734b8`) y `004-T26` (`c6ddef1`) en el estado registrado en la pausa.
- Se retoman T29 (`01a23f6f…`) y T26 (`01a23e7b…`) por ID; T48 despachada en `004-T48` (base `a627616`, árbol limpio) con `dispatch/T48-implementer.md`. 3 procesos (tope). T26, T29 y T48 → `en-curso`.

### 2026-12-03 23:25 CST — Suite con T25: un intermitente conocido; T25 hecha; se abren T48 y T49
- Suite raíz en `b98490a`: lint, lint web, typecheck (0 errores), `pnpm test` (shared 134, db 56, server 1197 + 1 omitida, web 75, build y despliegue), `check.sh` y presupuesto correctos. E2E: 533 pasaron, 12 omitidas, **1 falló**: `t20-editor.e2e.ts:4` en móvil, axe `color-contrast` 4.46 sobre `dialog-content` (`motion-pop`) y overlay (`motion-fade`) en plena animación. Repetida aislada ×5 en los dos proyectos: 10/10. Es el intermitente que ya vieron T25 y T29, ajeno a T25 (que no toca T20 ni los diálogos compartidos).
- T25 → `hecha`. Worktree `004-T25` retirado (revisión ya copiada a la raíz); rama conservada.
- Se abren **T48** (`fix` S: el fixture de axe espera el fin de las animaciones) y **T49** (`fix` S: `MediaEdit` con `fullscreen`, el pendiente de las 18:31), ambas `pendiente`.

### 2026-12-03 23:23 CST — Pausa por cuota de Codex (se restablece 03:43)
- La ventana de 5 h pasó del 0 % (22:42) al 100 % hacia las 23:20, con 3 procesos (~2,6 % por minuto). Codex mostró el diálogo de cambio de modelo en T26 y T29: no se eligió ninguna opción; terminales cerradas. T26 y T29 pasan a `bloqueada` (cuota).
- Sesiones para retomar por ID:
  - T29 `01a23f6f-9b4d-7551-bc81-344a65f66011` (worktree `004-T29` @ `48734b8`: `36d608e` refactor `content-body`, `83324e6` landing, `7c9892a` + `48734b8` aserciones JSON-LD). Sin commit: checkpoint y `evidence/T29/lighthouse.json`. Ya pasó: E2E t29- 10, Vitest, capturas 12 + `--check`, lint, typecheck, check.sh, build, presupuesto (inicio 0 B) y Lighthouse 100/100/100/100 (LCP 1697 ms, CLS 0). Falta: la suite completa (dos intentos cortados por el proceso) y la autorrevisión con `## Skills`.
  - T26 `01a23e7b-7658-7481-bf9d-b9984d95d2d9` (worktree `004-T26` @ `c6ddef1`, 5 commits: categorías, datos del sitio, pruebas, estados y evidencia, formularios compartidos). Sin commit: 8 capturas regeneradas en `evidence/T26/`; estaba revisando el montaje de las capturas de 375.
- Intermitente recurrente: axe de `t20-editor` en móvil falla por contraste transitorio (4.46) durante la animación de apertura de un diálogo (visto por T25 y T29 en suites con carga; aislada pasa). Candidata a `fix` S: esperar el fin de la animación antes de axe.

### 2026-12-03 23:14 CST — T25 integrada (cambios verificados); suite en curso
- T25 ronda 1 (`ae0c142`): secuencia en `load`; `toggle` aplica solo `visible`/`updatedAt` si la fila no cambió y descarta cargas anteriores; ocupado por id (`SvelteSet`); interruptor con `bind:checked` de función (muestra siempre el valor confirmado); icono `CircleAlert` en errores de campo y del formulario; 4 E2E nuevas. Verificado por el coordinador: `check` 0 errores, lint, tokens, `t25-` 18/18, `screenshots --check`; captura `crear-errores-375` revisada. Sin segunda revisión completa (mismo criterio que T23/T24 ronda 1).
- Nota menor: un PATCH confirmado invalida también una carga en vuelo posterior (p. ej. la recarga tras crear); poco probable porque el diálogo es modal.
- Integrada en serie (`88a0cac..ae0c142`) hasta `5bae580`. Terminal t11g cerrada. Corrección: las entradas de 23:02 a 23:12 llevaban horas estimadas por delante del reloj; se corrigieron con la hora de sus commits.

### 2026-12-03 23:12 CST — Segundo bloqueo de T29 (JSON-LD contra «0 scripts»)
- T29 lleva `36d608e` (refactor `content-body`) y `83324e6` (landing). La suite completa falló en `t03-csp.e2e.ts:61` y `t06-public.e2e.ts:18`: exigen 0 `script` en `/`, pero el JSON-LD de CA-50 es un `script type="application/ld+json"`. Verificado en el código.
- Decisión: alcance de T29 ampliado a esas dos aserciones (`script:not([type="application/ld+json"])`), en un commit `test` propio (`dispatch/T29-implementer-ampliacion.md`, sección 2).

### 2026-12-03 23:09 CST — Revisión de T25: cambios
- Veredicto del reviewer: cambios, 3 bloqueantes. Verificados en el código y en las capturas: (1) `load` sin secuencia y `toggle` reemplaza la fila completa con la respuesta (respuestas tardías pisan el estado); (2) `busyId` único: con un PATCH en curso, los interruptores de otras filas siguen activos y su acción se descarta en silencio; (3) errores del formulario sin icono (`crear-errores-375.jpg`).
- `T25-review.md` copiado a la raíz. Se retoma la sesión del implementer con `dispatch/T25-implementer-cambios.md`. Cuota: 5 h ~55 % usada en ~25 min con 3 procesos.

### 2026-12-03 23:07 CST — T25 entregada (d5a5cfd), a revisión
- T25 se declaró bloqueada (23:05) por fallos de la suite completa ajenos a su diff: `t22-albums:211` (lo corrige T47, ya integrada; la base `88a0cac` de T25 no la tiene) y axe de `t20-editor` en móvil (la suite integrada en `75574fe` pasó con 0 fallos: intermitente por carga). No es bloqueo; cerró su checkpoint en `d5a5cfd`.
- Verificado por el coordinador en su worktree: diff dentro del alcance (19 archivos: ruta `redes`, `ui-text/social.ts`, E2E, capturas y checkpoint); `check` 0 errores, lint, tokens, `t25-` 14/14 y `screenshots.sh T25 --check` correctos; capturas `datos` 375/1280 revisadas. Terminal t11b cerrada.
- Reviewer despachado en `004-T25` con `dispatch/T25-reviewer.md` (base `88a0cac`, HEAD `d5a5cfd`).

### 2026-12-03 23:05 CST — Bloqueo de T29 verificado: se amplía su alcance
- T29 se bloqueó (23:04): `article-view.svelte` (T07) exige un `PublicPost | PostDetail` y siempre pinta `h1`, categoría y fecha; no sirve para `aboutContentHtml`. Verificado en el código. T34 (aviso de privacidad, `contentHtml` sin nota) tiene el mismo problema.
- Decisión: en lugar de abrir un `fix` aparte (sería un cuarto proceso Codex), T29 extrae primero `lib/content/content-body.svelte` (el `div.reading` con `{#key}`, `embedFacade` y estilos) y `article-view` lo usa sin cambio visual, en un commit `refactor` propio verificado con `t07-`. Encargo `dispatch/T29-implementer-ampliacion.md`. T34 pasa a depender de T29.

### 2026-12-03 23:03 CST — T29 despachada
- Worktree `004-T29` (`feat/004-t29-home`) en `06fb76a`, árbol limpio, `tasks.md` presente. Encargo `dispatch/T29-implementer.md` con base `06fb76a`. Sin archivos en común con T25 (redes) ni T26 (sitio y categorías). 3 procesos Codex (tope).

### 2026-12-03 23:02 CST — Suite verde en 75574fe; T23, T24, T45 y T47 hechas
- `pnpm lint`, lint web, typecheck (0 errores), `pnpm test` (shared 134, db 56, server 1197 + 1 omitida, web 75, build y despliegue), `check.sh`, presupuesto y E2E `FO_TASK=T00 --workers=3`: **516 pasaron, 12 omitidas, 0 fallos** (exit 0), con T25 y T26 activas.
- T23, T24, T45 y T47 → `hecha`. Worktrees `004-T23`, `004-T45` y `004-T47` retirados; ramas conservadas.
- Pendiente del cierre (de 18:31): `fix` que propague `fullscreen` a `MediaEdit` y sus diálogos anidados.

### 2026-12-03 22:53 CST — T26 cortó su turno sin causa
- T26 avisó «interrumpido» tras preparar el entorno (`dev-env.sh T26` correcto), sin commits ni bloqueo (mismo patrón que T11). Se le pide continuar por bloques con commit y aviso solo al final (`hc send`).

### 2026-12-03 22:50 CST — T47 verificada e integrada; suite en curso
- T47 entregó `7ad0e3b` (prueba de T22 espera el panel «Antes de publicar» del editor con el enlace «Agrega al menos una foto» y comprueba que la clave se consumió). t22-albums ×5 (150) y t23- (31, 1 omitida) pasaron en su worktree. Es un `fix` S como T46: lo verifica el coordinador sin reviewer aparte.
- Integrada (`75574fe`); terminal t119 cerrada. `T23-review.md` copiado del worktree. Suite raíz completa en curso (`--workers=3`, con T25 y T26 activas).

### 2026-12-03 22:44 CST — Reanudación tras el restablecimiento de la cuota
- Cuota leída por `account/rateLimits/read`: 5 h al 0 %, semanal 31 % (cuenta `ea0fefbd…`). Sin terminales Codex vivas.
- Estado en disco: T47 con cambio sin commit en `t22-albums.e2e.ts` (su E2E ×5 ya pasó, 150) y checkpoint sin commit; T25 en `8c043fc` (3 commits) con checkpoint sin commit; T26 en `314276e` sin cambios.
- Se retoman las tres por ID con `codex resume` (3 procesos, el tope). T25, T26 y T47 pasan a `en-curso`.

### 2026-12-03 18:50 CST — Suite integrada en 74404d8 (T23, T45, T24)
- Lint, typecheck, test, build, check.sh, tokens, cabeceras y presupuesto correctos. E2E: 514 pasaron, 12 omitidas, 2 fallaron: solo `t22-albums.e2e.ts:166` (desktop y móvil), el caso conocido que corrige T47. Sin otras regresiones de T23, T45 ni T24.

### 2026-12-03 18:37 CST — Pausa por cuota de Codex (reinicia 22:52)
- Ventana de 5 h al 100 % (reinicia 22:52); semanal 63 %. Codex mostró el diálogo de cambio de modelo en T47, T26 y T25: no se eligió; terminales cerradas. T25, T26 y T47 pasan a `bloqueada` (cuota).
- Sesiones para retomar por ID:
  - T47 `01a23e74-d91b-7b41-90af-c1adb7285d89` (worktree `004-T47` @ `c5ea0c8`; cambio sin commit en `t22-albums.e2e.ts` y checkpoint).
  - T26 `01a23e7b-7658-7481-bf9d-b9984d95d2d9` (worktree `004-T26` @ `314276e`; recién iniciada, sin cambios).
  - T25 `01a23e65-fecb-7da3-9477-2072eef571f7` (worktree `004-T25` @ `8c043fc`, rebasada sobre `88a0cac`; 3 commits; checkpoint sin commit; corría su E2E).
- Mientras tanto, el coordinador corre la suite integrada en `74404d8` (se esperan solo los 2 fallos conocidos de T22 que corrige T47).

### 2026-12-03 18:36 CST — T24 integrada (cambios verificados); T26 despachada
- T24 ronda 1 (`7c9ce36`, `6161e7c`, rebasada sobre `88a0cac`): hoja `!w-full` en móvil; eliminar ligado a id/secuencia capturados (consultas y DELETE tardíos ignorados); aviso 404 tras la paginación; `detalle-acciones` en ambas anchuras; `fullscreen` en subida y destructivo. t24- 30 pasaron. Verificado por el coordinador (diff y capturas). Nota menor: un DELETE correcto que llega tras cambiar de detalle no refresca la rejilla.
- Integrada en serie (`88a0cac..6161e7c`) hasta `314276e`; `T24-review.md` copiado; worktree retirado. Queda `en-revision` hasta la suite conjunta (T23, T45, T24, T47).
- T26 despachada en `004-T26` con base `314276e`.

### 2026-12-03 18:31 CST — T24: excepción para MediaEdit (fullscreen)
- T24 rebasó sobre `88a0cac` y activó `fullscreen` en subida y destructivo. Se bloqueó porque `admin/media/media-edit.svelte` (T11, compartido con T23) crea su propio `Dialog.Content` sin la opción. Decisión: excepción; T24 no lo toca. **Pendiente para el cierre:** tarea `fix` que propague `fullscreen` en `MediaEdit` y sus diálogos anidados (conflicto, sesión).

### 2026-12-03 18:29 CST — T45 verificada por el coordinador e integrada
- T45 es `fix` S: la verifica el coordinador sin reviewer aparte. Opción `fullscreen` (por defecto `false`) en `ui/dialog` y `ui/alert-dialog`, propagada por `confirm-dialog`/`destructive-dialog`; bajo `md` ocupa el viewport (`dvh`, sin radio, `safe-area`, pie fijo); activada solo en los diálogos de usuarios. Capturas 375 revisadas (crear y bloquear). Nota menor: regla global `[data-fullscreen] form > button[type=submit]` algo amplia, acotada a diálogos fullscreen en móvil.
- Integrada (`fdcef77`, `0ba8d36`). Queda `en-revision` hasta la suite conjunta con T47.

### 2026-12-03 18:29 CST — T45 entregada (0ba8d36); T47 despachada
- T45: árbol limpio; `fdcef77` + checkpoint. t45- 6 pasaron; suite en su worktree 455 pasaron, 11 omitidas; build, typecheck, check.sh correctos (lint raíz solo con la advertencia de t19 ya corregida en integración). Espera hueco para el reviewer.
- T47 despachada en `004-T47` con base `c5ea0c8` (prioridad: desbloquea T23).

### 2026-12-03 18:27 CST — Suite tras T23: 2 fallos de T22; se abre T47
- Suite raíz en `f3ce5c2`+: 478 pasaron, 12 omitidas, 2 fallaron: `t22-albums.e2e.ts:166` «publicación incompleta entrega requisitos al editor» (desktop y móvil) recibe `null` porque el editor de T23 consume la clave con `takePublishMissing`. Comportamiento correcto; prueba vieja (mismo caso que T46).
- Se abre **T47** (`fix`, S, solo `t22-albums.e2e.ts`) con encargo `dispatch/T47-implementer.md`. T23 sigue `en-revision` hasta que la suite quede verde con T47. Se despacha T47 en cuanto haya un hueco (3 procesos ocupados).

### 2026-12-03 18:24 CST — Revisión de T24: cambios
- Verificados los cuatro hallazgos: hoja de detalle al 75 % en móvil (`data-[side=right]:w-3/4` gana a `w-full`); `prepareDelete`/`remove` no validan que el detalle siga vigente tras el await; el aviso 404 desplaza el buscador; `detalle-1280` cortado antes de acciones y usos.
- Se retoma la sesión del implementer con `dispatch/T24-implementer-cambios.md`.

### 2026-12-03 18:21 CST — T24 entregada (37a7c29), a revisión
- Árbol limpio; t24- 20 pasaron; suite completa en su worktree 439 pasaron, 11 omitidas; build, lint, typecheck, check.sh, tokens y capturas correctos.
- Se despacha el reviewer en `004-T24` con `dispatch/T24-reviewer.md` (HEAD `37a7c29`).

### 2026-12-03 18:15 CST — T25 interrumpida al preparar el entorno
- El `dev-env.sh T25` terminó con 143 durante la semilla (coincidió con la suite raíz del coordinador). Sin commits; solo el checkpoint inicial. Se le pide repetir el entorno y continuar; vuelve a trabajar. Cuota: 5 h al 44 %, semanal 54 %.

### 2026-12-03 18:13 CST — T23 integrada (cambios verificados); T25 despachada
- T23 ronda 1 (`b6b0d7a`, `ef89aad`): request-id por respuesta y mensaje propio del conflicto pasado a `ConflictDialog`; recargas descartadas por secuencia y revisión del álbum; capturas móviles sin la barra fija encima más `fotos-barra`; `reordenando` muestra «Guardando orden…»; icono en el error inicial. Verificado por el coordinador (diff y capturas). t23- 31 pasaron, 1 omitida.
- Integrada en serie (`6976ea9..ef89aad`, 14 commits) hasta `f3ce5c2`; suite raíz en curso. T23 queda en `en-revision` hasta que la suite esté verde.
- T25 despachada en `004-T25` con base `f3ce5c2`.

### 2026-12-03 18:12 CST — T46 hecha
- Suite raíz en `1353de6` verde: lint, typecheck, test, build, check.sh, tokens, cabeceras, presupuesto y E2E 449 pasaron, 11 omitidas, 0 fallos (la primera corrida falló solo por Prettier en `t19-posts.e2e.ts`, corregido en `1353de6`).
- Worktree `004-T46` retirado; se conserva la rama.

### 2026-12-03 18:05 CST — Falso bloqueo de T45 (formato de t19)
- T45 se declaró bloqueada porque `pnpm lint` falla por formato de `t19-posts.e2e.ts` (introducido por T46). Ya corregido en integración (`1353de6`, `prettier --write` en la rama T46). Se aclara a T45 que ignore esa advertencia y continúe; sigue `en-curso`.

### 2026-12-03 17:58 CST — T46 integrada; T45 despachada
- T46 entregó `63b580c` (+ checkpoint): la prueba de T19 espera el panel de requisitos del editor y comprueba que la clave se consumió. t19-posts ×5 (110) y t20- (30) pasaron. Verificada por el coordinador (S, una prueba) e integrada como `030e71c` y `c41ba0e`; suite raíz en curso.
- T45 despachada en `004-T45` con base `c41ba0e`; sin archivos en común con T23 (galería) ni T24 (medios).

### 2026-12-03 17:57 CST — Revisión de T23: cambios
- Veredicto del reviewer: cambios. Verificados los tres hallazgos: request-id de conflicto borrado por `load(false)` y no pasado a `ConflictDialog`; recargas de `MediaEdit` fuera de `serial` (respuesta vieja puede pisar el álbum); capturas de 375 con la barra fija tapando controles y `reordenando` sin estado de reordenación. Más un menor: icono en el error inicial.
- Se retoma la sesión del implementer con `dispatch/T23-implementer-cambios.md`.

### 2026-12-03 17:54 CST — T23 entregada (ae38694), a revisión
- Árbol limpio; t23- 29 pasaron y 1 omitida; check, lint, test, tokens y capturas pasaron. La suite completa la corre el coordinador al integrar.
- Propuesta del implementer: trasladar el request-id de errores de subida por foto al uploader compartido en una tarea propia (se valora al cierre).
- Se despacha el reviewer en `004-T23` con HEAD `ae38694`.

### 2026-12-03 17:52 CST — Cuota restablecida: se retoman T46, T23 y T24
- Cuota de Codex al 0 % de la ventana de 5 h (semanal 47 %). T23, T24 y T46 vuelven a `en-curso`.
- Se retoman por ID las sesiones registradas en la pausa, con un mensaje de continuación.

### 2026-12-03 13:23 CST — T20 y T27 hechas

- Suite raíz en 3bcc71a (T20 + T27): `pnpm lint`, lint web, typecheck, `pnpm test`, build, `check.sh`, tokens, cabeceras, `bundle-budget` y E2E `--workers=3`: **449 ok, 11 omitidas, 0 fallos** (exit 0).
- El fallo de `t19-posts.e2e.ts:197` de la corrida anterior no se repitió: es una carrera entre la lectura de la prueba y `takePublishMissing` del editor. T46 la corrige (pendiente por cuota).
- T20 y T27 → `hecha`. `T20-review.md` copiado a la raíz. Worktrees `004-T20` y `004-T27` eliminados; ramas conservadas.

### 2026-12-03 13:15 CST — Pausa por cuota de Codex (reinicia 17:51)

- Cuota de 5 h agotada (100 %; semanal 47 %). Los tres workers mostraron el diálogo de cambio de modelo; no se eligió. Terminales t10t, t10w y t10x cerradas. Tablero: T23, T24 y T46 → bloqueada.
- Sesiones para retomar:
  - T23 `01a23c45-4353-7853-9272-a6600dbfa30c`: HEAD 7a348cb; ya recibió la aclaración del request-id (ver encargo); pendiente cerrar `t23-`, checks y entregar.
  - T24 `01a23d45-0cf5-7fc1-aa56-303037b13b96`: commits a03c7e7 y 2cc704a; cambios sin commit en `medios/+page.svelte`, `t24-media.e2e.ts`, capturas y checkpoint.
  - T46 `01a23d50-cc68-7f93-afac-5f215332243a`: cambio sin commit en `t19-posts.e2e.ts` (espera el panel «Antes de publicar» con «Agrega un título» y la clave borrada); falta correr las pruebas y hacer commit.
- Suite raíz con T27 (3bcc71a) en curso.

### 2026-12-03 13:10 CST — Suite tras T20: 418 ok, 1 fallo (T19 vs T20); T27 integrada; T46 abierta

- Suite raíz tras T20 (6a8f43f): todo verde salvo `t19-posts.e2e.ts:197` (chromium-desktop): espera `sessionStorage['fo:publish-missing:{id}']` en el editor y llega `null` porque T20 la consume con `takePublishMissing` (contrato de T19). Defecto de la prueba, no del código. Se abre **T46** (`fix`, solo la prueba); T20 queda en validación integrada hasta que T46 entre y la suite esté verde.
- T27 ronda 1 (`f004-t27-impl`, 640c83d + 4e7dbd0): diálogo no se cierra ni edita durante la petición, operación con token y copias de modo/fila/contraseña; elemento explicativo en el menú de la fila propia; capturas `datos` con la semilla real y la fila propia. Worker: t27- 30/30, suite 419 ok. Verificado por el coordinador leyendo el diff; nota menor: el `return` por operación obsoleta omite `busy = false`, inalcanzable con las guardas de cierre. Sin segunda revisión. Cherry-pick 154df52..4e7dbd0 → a08ec2c. `T27-review.md` copiado a la raíz.
- Codex: 9 % de la cuota de 5 h (reinicia 17:51). T23 desbloqueada (request-id del uploader aceptado; suite la corre el coordinador). Despacho de T46 desde a08ec2c.

### 2026-12-03 13:00 CST — T24: falso bloqueo resuelto

- `f004-t24-impl` se declaró bloqueado: el request-id de errores de subida y de alt no llega desde `uploader.svelte`/`media-edit.svelte` (T11/T12). Decisión: el request-id se exige solo en las peticiones propias de T24; los errores de esos componentes se aceptan como están. Aclaración añadida al encargo y enviada por `hc send`; el worker sigue.

### 2026-12-03 12:57 CST — T24 despachada

- Worktree `004-T24`, rama `feat/004-t24-media-library` desde 1ed2e0a (incluye T20). Encargo `dispatch/T24-implementer.md` con la base fijada. Tres procesos: T23, T27, T24.

### 2026-12-03 12:57 CST — T20 ronda 2 entregada, verificada e integrada (suite en curso)

- `f004-t20-impl` entregó 961aabd: `save({ silent })` desde `transition` (un solo aviso), dos E2E nuevos en `t20-review.e2e.ts` (aviso único al archivar con cambios; fallo de transición tras guardado, con nueva edición sin `EDIT_CONFLICT`). Reporta t20- 30/30, check, lint y tokens correctos.
- Verificación del coordinador: diff leído (14 líneas en `post-editor.svelte` y pruebas acotadas); cumple el encargo. Sin tercera revisión (cambio pequeño tras la segunda ronda).
- Integración: cherry-pick cceb9e0..961aabd (11 commits) → HEAD 6a8f43f. Suite raíz en curso (`--workers=3`). Terminal t10s cerrada.

### 2026-12-03 12:55 CST — T27 revisión: cambios (3 de 5 hallazgos aceptados)

- `f004-t27-rev` (sesión 01a23d3f-83f2-7253-bd3f-12dadb9e3a2e) entregó `T27-review.md` (sin commit en el worktree): veredicto cambios; reporta E2E t27- 28/28 y capturas --check correctas.
- Verificación del coordinador:
  - H1 (respuesta tardía en crear/restablecer): **confirmado** en `usuarios/+page.svelte` (`bind:open` sin guardia durante `busy`; `saved` y `mode` se aplican tras cerrar). Se pide.
  - H4 (capturas de datos solo simuladas, sin fila propia) y H5 (menú «⋯» vacío en la fila propia): se piden; H5 con un elemento explicativo dentro del alcance de T27, sin tocar T08.
  - H2 (diálogo móvil no es de pantalla completa, inventario P-11): válido pero compartido (`ui/dialog`, T09; también P-08 y P-09). Se abre **T45** (`fix`, opción `fullscreen`), tras integrar T27.
  - H3 (Superforms + Formsnap): ninguna pantalla integrada (T15–T22, T28) los usa; desviación de toda la feature respecto de `apps/web/AGENTS.md` §2 y `plan.md`. No se pide a T27. **Decisión pendiente** para el informe final: documentar la excepción o abrir migración.
- Encargo: `dispatch/T27-implementer-cambios.md`; se retoma la sesión 01a23ce2-62ad-7ce3-bb9d-54e0b864a08c. Encargos de T25 y T26 escritos (9fe654b), base al crear sus worktrees.

### 2026-12-03 12:51 CST — Cuota restablecida: despacho de T27 reviewer, T20 (ronda 2) y T23

- Cuenta que reinicia 12:50 con 0 % primario (semanal 31 %). Worktrees verificados: T20 `feat/004-t20-post-editor` @ 230cc55, T23 `feat/004-t23-album-editor` @ 426a7b2 (`t23-editor.e2e.ts` modificado sin commit), T27 `feat/004-t27-users` @ 6ae67ee limpio.
- Despacho: `f004-t27-rev` con `dispatch/T27-reviewer.md`; `f004-t20-impl` retoma la sesión 01a23b22-f70b-7201-9bde-39a8ba3d0296 con `dispatch/T20-implementer-cambios-2.md`; `f004-t23-impl` retoma la sesión 01a23c45-4353-7853-9272-a6600dbfa30c para cerrar validación y entregar. Tres procesos.

### 2026-12-03 11:37 CST — T27 verificada en estático por el coordinador
- En `004-T27` @ `6ae67ee`: `check`, lint web y raíz, typecheck, Vitest, tokens, build, `check.sh` y `screenshots.sh T27 --check` correctos. t27- 28/28 según el worker. Capturas revisadas. No se retoma el implementer: pasa directo a revisión con `dispatch/T27-reviewer.md` (suite completa al integrar).

### 2026-12-03 11:32 CST — Cuota de la segunda cuenta agotada; pausa
- 100 % (esta cuenta se restablece 16:07; la primera cuenta, a las 12:50). Terminales cerradas sin elegir modelo.
- T20 `230cc55` (sesión `01a23b22-f70b-7201-9bde-39a8ba3d0296`): no llegó a empezar `dispatch/T20-implementer-cambios-2.md`.
- T23 `426a7b2` + `t23-editor.e2e.ts` sin commit (sesión `01a23c45-4353-7853-9272-a6600dbfa30c`): implementación avanzada; suite completa y controles pendientes.
- T27 `6ae67ee` (sesión `01a23ce2-62ad-7ce3-bb9d-54e0b864a08c`): implementación y `## Skills` hechos; falta su aviso de cierre.

### 2026-12-03 11:31 CST — T20 ronda 2: un cambio pequeño
- Revisor (ronda 2): cambios. Verificado: con cambios, `transition` llama a `save()` y salen dos toasts («Cambios guardados.» y el de la transición). Resto de cambios de la ronda 1 confirmados. Encargo `dispatch/T20-implementer-cambios-2.md` (guardado silencioso y E2E de toast único y de transición fallida tras guardar). Al volver, verificación del coordinador sin tercera revisión (MEMORY).

### 2026-12-03 11:27 CST — T20 cambios entregados; ronda 2 de revisión
- `230cc55` (sobre `f1bc254`): transiciones guardan antes, portada inexistente visible, mapa de foco, hoja sin repetición, `ui/select`, detalles sobre superficie. Worker: t20- 26/26, capturas 28/28, build/lint/typecheck/check/presupuesto correctos. Capturas borrador 375 y 1280 revisadas por el coordinador. Revisor: `dispatch/T20-reviewer-2.md`.

### 2026-12-03 11:21 CST — T20: revisión con cambios
- Revisor: 5 bloqueantes, verificados en el código por el coordinador: (1) archivar, despublicar y restaurar descartan cambios locales (solo publicar guarda antes); (2) portada inexistente solo con `aria-invalid`; (3) foco de `categoryId` busca `post-categoryId`; (4) «Detalles» repetido tres veces en la hoja; (5) captura móvil sin esperar la portada. Aceptadas como cambios: `ui/select` en categoría y columna de detalles sobre superficie. Encargo `dispatch/T20-implementer-cambios.md`; se retoma `01a23b22-f70b-7201-9bde-39a8ba3d0296`.

### 2026-12-03 11:20 CST — T22 `hecha`
- Suite raíz con T22 integrada (`154df52`): db 56, server 1197, web 75, build, `check.sh`, tokens, cabeceras, presupuesto y E2E 389 passed, 11 skipped, sin fallos. `T22-review.md` copiado; worktree `004-T22` retirado; rama conservada.

### 2026-12-03 11:19 CST — T20 entregada por el implementer; a revisión
- `f1bc254` (sobre `cceb9e0`): editor de nota completo; suite por particiones con 2 workers, todo T20 en verde; fallos solo en `t13-reorder` (arrastre) y `t18-dashboard` (ruta), que el worker marcó «bloqueado» por estar fuera de alcance: no es bloqueo, su base es anterior a T42 (`8ebcd93`), que los corrigió en la integración. Build, lint, typecheck, `check.sh`, tokens, presupuesto y capturas `--check` correctos. Chunk Tiptap 121 KB gzip.
- Capturas revisadas por el coordinador: observaciones a–e en `dispatch/T20-reviewer.md`. Sesiones: T20 `01a23b22-f70b-7201-9bde-39a8ba3d0296`; T27 `01a23ce2-62ad-7ce3-bb9d-54e0b864a08c`.

### 2026-12-03 11:12 CST — T27 «bloqueado» por el encargo; corregido
- El encargo pedía ocultar la paginación con `total === 0` o error (regla pensada para rejillas propias como T22 y T24), pero T27 debe reutilizar `data-table` sin modificarla. Error del coordinador: se corrigió el encargo (paginación de T08 tal cual) y se indicó continuar por `hc send`. Pendiente de decidir más adelante si `data-table` oculta la paginación en vacío y error, para igualarla con T22.

### 2026-12-03 11:09 CST — T27 despachada
- Worktree `004-T27` en `154df52` (rama `feat/004-t27-users`); encargo `dispatch/T27-implementer.md`. Ocupa el hueco del revisor de T22.

### 2026-12-03 11:09 CST — T22 aprobada en ronda 2; integrando
- Revisor (ronda 2): aprobado. Hallazgo menor solo de evidencia (`paginacion-375.jpg` captura antes de decodificar portadas y simula total 40 con 16 elementos); se acepta sin otra ronda: la pantalla no falla (capturas propias del revisor con imágenes decodificadas y rango coherente). Cherry-pick de `04a4385`, `d06830f`, `e8104ea`, `7e03067`, `e4122d2` y suite raíz.

### 2026-12-03 11:07 CST — Nueva cuenta Codex; reanudar
- El usuario cambió de cuenta (cuota 0 %, semanal 16 %). Se despacha `dispatch/T22-reviewer-2.md` (HEAD `e4122d2`) y se retoman T20 (`01a23b22-f70b-7201-9bde-39a8ba3d0296`) y T23 (`01a23c45-4353-7853-9272-a6600dbfa30c`).

### 2026-12-03 08:27 CST — Encargos de T24 y T27 listos
- `dispatch/T24-implementer.md` (rejilla de medios, detalle con usos, `?media={id}`, eliminar admin) y `dispatch/T27-implementer.md` (data-table de T08, contraseña temporal con `crypto`, fila propia, `LAST_ADMIN`). Base `BASE` a fijar al crear cada worktree. Suite completa del worker con `--workers=2` para no saturar la máquina (T20 vio señal 143 con carga).

### 2026-12-03 08:26 CST — T44 `hecha`
- Suite raíz con T44 integrada (`6976ea9`): server 1197, web 75, build, `check.sh`, tokens, cabeceras, presupuesto y E2E 359 passed, 11 skipped, sin fallos (incluido `t13-reorder`). Worktree `004-T44` retirado; rama conservada.

### 2026-12-03 08:20 CST — Cuota Codex agotada; pausa de despachos
- 100 % de la ventana (se restablece 12:50; semanal 31 %). Terminales cerradas sin elegir modelo.
- T20 `351219d` (sesión `01a23b22-f70b-7201-9bde-39a8ba3d0296`): suite completa en particiones, 1/4 correcta; con carga alta la suite entera terminó por señal 143 y `t13-reorder` «arrastrar con ratón» volvió a fallar (vigilar en la suite raíz).
- T22 `e4122d2` (sesión `01a23c2b-3768-7232-ad69-0a695713031e`): cambios aplicados (recarga conserva tarjetas, paginación agrupada, `## Skills` actualizado); falta su aviso y la segunda revisión.
- T23 sin commits (sesión `01a23c45-4353-7853-9272-a6600dbfa30c`): solo checkpoint inicial.
- T44 integrada; suite raíz en curso.

### 2026-12-03 08:18 CST — T23 despachada
- Worktree `004-T23` en `6976ea9` (rama `feat/004-t23-album-editor`); encargo `dispatch/T23-implementer.md` (composición con uploader y picker de T11, reorder de T13, editorial de T14, handoff de T19; cola de operaciones de fotos; S-36 y S-37). Ocupa el hueco de T44 (suite raíz en curso).

### 2026-12-03 08:16 CST — T44 hecho por el implementer; integrando
- Verificado `783a934`: espera `document.fonts.ready` y dos `requestAnimationFrame` estables antes de medir; tolerancia < 1 px en x e y; localizador acotado a `#fields`. 360/360 con `--repeat-each=20`. Fix S: se integra sin revisor; cherry-pick de `783a934` y `703c72a` y suite raíz.

### 2026-12-03 08:14 CST — T22: revisión con cambios
- Revisor: veredicto cambios. Verificados por el coordinador: (1) la carga pinta siempre 3 esqueletos y la paginación salta al cambiar de página; (2) a 375 «Siguiente» queda sola en otra fila (`vacio-375.jpg`). Aceptadas como cambios: separar tarjeta y diálogo en `albums-list/` y compactar metadatos. Encargo `dispatch/T22-implementer-cambios.md`; se retoma la sesión `01a23c2b-3768-7232-ad69-0a695713031e`.

### 2026-12-03 08:11 CST — T22 hecho por el implementer; a revisión
- `e8104ea` (3 commits sobre `84549b2`): rejilla en `galeria/+page.svelte`, `ui-text/albums-list.ts`, E2E t22 (26/26), 16 capturas; suite completa del worker 375 passed, 11 skipped. Capturas de datos 375 y 1280 revisadas. Sesión Codex del implementer: `01a23c2b-3768-7232-ad69-0a695713031e`. Revisor: `dispatch/T22-reviewer.md` (incluye estructura: todo en una página de ~580 líneas).

### 2026-12-03 08:04 CST — T43 `hecha`
- Suite raíz con T43 integrada (`25c7e68`): instalación, lint, typecheck, unitarias (75), build, `check.sh`, tokens, cabeceras, presupuesto y E2E 359 passed, 11 skipped. Worktree `004-T43` retirado; rama conservada.

### 2026-12-03 07:54 CST — T44 despachada
- Worktree `004-T44` en `25c7e68` (rama `feat/004-t44-catalog-select-test`); encargo `dispatch/T44-implementer.md`. Ocupa el hueco que dejó T43 (en integración, suite raíz en curso).

### 2026-12-03 07:53 CST — T43 hecho por el implementer; integrando
- Verificado: `4b97467` agrupa la paginación en escritorio (rango a la izquierda con `md:mr-auto`, controles a la derecha) y añade prueba geométrica a 1280; capturas 1280 y 375 revisadas. Fix S: se integra sin revisor. Cherry-pick de `83ec907`, `0fb5a10`, `4b97467` y suite raíz.

### 2026-12-03 07:52 CST — T22 se detuvo sin bloqueo
- El worker avisó «interrumpido» tras preparar el entorno (sin código ni bloqueo). Se le indicó continuar por `hc send t109`.

### 2026-12-03 07:49 CST — Cuota restablecida; reanudar T20 y T43, despachar T22
- Cuota Codex 0 % (ventana hasta 12:49; semanal 16 %). Se retoma T20 (`01a23b22-f70b-7201-9bde-39a8ba3d0296`) y T43 (`01a23b27-d320-72e1-8f27-9d7640bcafe9`) con sus encargos; worktree `004-T22` creado en `84549b2` (rama `feat/004-t22-albums-list`), base fijada en el encargo. Tres procesos Codex.

### 2026-12-03 03:29 CST (America/Mexico_City) — T12, T19, T28 y T42 `hecha`
- Suite de raíz con T19, T12, T28 y T42, en verde: E2E 353 aprobadas, 11 omitidas, sin fallos; servidor 1197, shared 134, db 56, web 75; arquitectura, SDD, tokens, `dev-headers` y `bundle-budget` OK.
- `T12-review.md`, `T19-review.md` y `T28-review.md` copiadas a la raíz. Worktrees 004-T12, 004-T19, 004-T28 y 004-T42 quitados (las ramas se conservan).
- Camino crítico: T12 cerrada; sigue T20 (en curso, cortada por cuota).

### 2026-12-03 03:20 CST (America/Mexico_City) — Suite con T19, T12 y T28; T42 integrada; cuota agotada
- Suite de raíz con T19, T12 y T28: estáticos, unitarias (web 75), build y comprobaciones en verde. E2E: 352 aprobadas, 11 omitidas y 1 fallo: `t04-catalog.e2e.ts:212` (desplazamiento de 0.3125 px del selector).
- Con `--repeat-each=10`, ese fallo aparece en 2/20 corridas en la rama integrada y en 4/20 en el worktree de T42 (sin T12). Es un intermitente previo, no causado por estas tareas. Se abre el `fix` T44.
- T42 integrada (cherry-pick `8ebcd93`, `1c13850`, `16df504`). Corre la suite de raíz con todo.
- Cuota: 5 h al 100 % a las ~03:19 (desde las 02:47). Cerré las terminales de T20 y T43 sin elegir modelo.
  - **T20** @ `38218a3`, 5 commits: carga y guardado, transiciones y requisitos, portada y alt, respaldo y conflictos, móvil y vista previa. Sin commit: un ajuste en `post-editor.svelte`, la E2E, las capturas y la evidencia. Faltan la verificación visual, la E2E y el cierre. Su checkpoint ya está limpio, sin registros del servidor.
  - **T43** @ `0fb5a10`, con el ajuste de paginación en escritorio a medias (sin commit en `data-table.svelte`, `t08-table.e2e.ts` y su checkpoint).

### 2026-12-03 03:15 CST (America/Mexico_City) — T43 entregada con una regresión en escritorio; ajuste
- T43 @ `0fb5a10` (`83ec907` más el checkpoint).
  - Móvil corregido: el borde del contenedor solo existe desde `md` o en los estados de carga, error y vacío; tarjetas sueltas; paginación en dos filas. Visto `datos-375`: correcto.
  - Regresión en escritorio (`vacio-filtrado-1280`): con `md:contents` y `justify-between`, «Resultados por página» queda en el centro, separado de la paginación.
- Encargo `dispatch/T43-implementer-cambios.md`. Se retoma la sesión `01a23b27-d320-72e1-8f27-9d7640bcafe9`. Es un `fix` S: lo verifico yo e integro sin reviewer.
- Cuota: 89 %.

### 2026-12-03 03:12 CST (America/Mexico_City) — T42 entregada; espera su turno de integración
- T42 @ `11b42b4` (`dc89579` más 2 commits de checkpoint). Solo toca `t18-dashboard.e2e.ts` y `t13-reorder.e2e.ts`. Verificado en el diff:
  - T18: `waitForResponse` de las dos peticiones antes de medir, y `unrouteAll({ behavior: 'ignoreErrors' })` antes de cada `close`;
  - T13: espera la sombra de destino antes de soltar y el `data-saved-ids` de la demo después; tolerancia subpíxel en la posición.
- Informe: `t18-` + `t13-` con `--repeat-each=10` y carga simultánea: 510 aprobadas y 50 omitidas.
- Como `fix` S, se integra sin reviewer (precedente T39–T41), después de la suite en curso (T19, T12 y T28).

### 2026-12-03 03:10 CST (America/Mexico_City) — Suite con T19 y T12: solo el fallo conocido de T18; se suma T28
- Suite de raíz con T19 y T12: estáticos, unitarias (servidor 1197, shared 134, db 56, web 75), build, `bundle-budget` y comprobaciones en verde. E2E: 330 aprobadas, 11 omitidas y 1 fallo: `t18-dashboard.e2e.ts:258` en móvil (`route.fetch: Request context disposed`), la carrera que corrige T42 (en curso).
- Cherry-pick de T28 (5 commits, `f4d7803`…`cf8d8ee`). Corre una sola suite para T19, T12 y T28. Si sale limpia, las tres pasan a `hecha`; si solo falla lo que cubre T42, se repite tras integrar T42.

### 2026-12-03 03:06 CST (America/Mexico_City) — T28 aprobada; T43 despachada
- T28, reviewer 2: **aprobado**, sin hallazgos. Corrió Vitest 68, `t28-` 22/22 con foco, axe y el 400 tras datos, y tokens. Espera su turno de integración, después de la suite de T19 y T12.
- T43 se despacha con `dispatch/T43-implementer.md` (worktree 004-T43 @ `a492c9e`), que cubre la tarjeta anidada y la paginación móvil de `data-table`.

### 2026-12-03 03:04 CST (America/Mexico_City) — T20 «interrumpido» sin bloqueo; se le pide continuar
- T20 avisó «interrumpido» a los ~3 min: solo había creado su checkpoint y preparado el entorno, sin implementar nada y sin bloqueo real. Su sesión es `01a23b22-f70b-7201-9bde-39a8ba3d0296`.
- Su checkpoint quedó con la salida de pnpm y wrangler y ~90 líneas de registros del servidor (un heredoc sin comillas). No hay secretos: solo IDs de petición y de usuario de prueba, más la línea "Using secrets defined in .dev.vars" sin valores.
- Le envié a su sesión abierta que limpie esa sección y siga por bloques con commit hasta terminar.

### 2026-12-03 03:02 CST (America/Mexico_City) — T28 cambios entregados; a segunda revisión
- T28 @ `c6d0eb1` (`e3eca81`, `c6d0eb1`). Informe:
  - detalle en diálogo, foco restaurado y axe;
  - el 400 vacía los datos; `t28-` 22/22;
  - suite E2E 314 aprobadas y 10 omitidas; globales en verde.
- Visto `detalle-1280`: el diálogo se ve correcto y «Ver detalle» ya tiene aspecto de botón.
- Encargo `dispatch/T28-reviewer-2.md`.

### 2026-12-03 03:01 CST (America/Mexico_City) — T20 despachada (camino crítico)
- T20 depende de T09, T11, T12 y T14. T12 ya está en la rama de integración (su suite de raíz sigue en curso, junto con T19).
- La despacho ya desde `cceb9e0` para no perder la ventana. Si la suite revela un defecto de T12, el arreglo entra en serie y T20 lo recibe con un rebase acordado.
- Encargo `dispatch/T20-implementer.md`: pantalla de composición que reutiliza sin modificar T09, T11, T12, T14 y T19 (`publish-handoff`). Incluye anotar el tamaño real del chunk de Tiptap.

### 2026-12-03 03:00 CST (America/Mexico_City) — T12 ronda 3 verificada e integrándose junto con T19
- Suite con T19 (02:56): todo en verde salvo 1 fallo intermitente en E2E, el arrastre de `t13-` (313 aprobadas y 10 omitidas). Tiene su `fix` T42, en curso.
- T12 @ `2e43c4b` (`e8d2381`, `2e43c4b`). Verificado en el diff:
  - la etiqueta `text-label-md` queda fuera de `.editor-frame`, y el borde envuelve solo la barra y el área editable;
  - la reserva móvil pasa a `padding-bottom` de `.tiptap`;
  - sin márgenes exteriores en el primer y último bloque.
  - Visto `vacio-1280` y `barra-movil-375`: correcto.
  - Informe: `t12-` + `t04-` 35 aprobadas y 1 omitida, 26 capturas; suite 255 aprobadas y 1 fallo, el de T13.
  - Se integra sin tercera revisión (`MEMORY.md`).
- Cherry-pick de T12 (8 commits, `8fdfa30`…`106dfb3`).
- Corté la repetición del E2E de T19, porque el cherry-pick cambió el árbol durante la corrida. Corre una sola suite de raíz para T19 y T12 juntas.

### 2026-12-03 02:50 CST (America/Mexico_City) — T28 revisión: cambios; T43 amplía su alcance
- Reviewer (`T28-review.md`): veredicto **cambios**. El contrato está bien: URL, UTC, `metadata` sin HTML, enlaces acordados, 403 y request-id.
- Bloqueantes verificados por el coordinador:
  1. el detalle se abre dentro de la celda (`+page.svelte:201`);
  2. «Ver detalle» en variante fantasma, sin aspecto de botón;
  3. un 400 `VALIDATION_ERROR` deja `rows` y `total` de la consulta anterior (`:110`, visto en el código);
  4. la E2E de 44 px falla por subpíxel (43.99997).
- Decisión: el detalle pasa a un diálogo (`ui/dialog`), que el inventario contempla. Así no hace falta extender la tabla de T08.
- Sugerencias aceptadas: el correo sin `break-all` y los filtros de usuario alineados.
- Hallazgo de T08: la paginación móvil se parte en tres líneas. Se añade al alcance de T43 (tarjeta y encargo).
- Encargo `dispatch/T28-implementer-cambios.md`. Se retoma la sesión del implementer `01a23af8-28ca-7cd2-974c-bea7b7cb33f9`.

### 2026-12-03 02:49 CST (America/Mexico_City) — T19 aprobada e integrándose; T42 despachada
- T19, reviewer 2 (`T19-review.md`, ronda 2): **aprobado**, sin hallazgos. Corrió Vitest 70 y `t19-` 22/22. Midió el enlace del título: 44 px de alto y foco de 2 px sólido.
- Cherry-pick de T19 (6 commits, `675fa04`…`2f51b8c`) sin conflictos; suite de raíz en curso.
- T42 se despacha con `dispatch/T42-implementer.md` (worktree 004-T42 @ `2f51b8c`; solo toca las pruebas `t18-` y `t13-`).

### 2026-12-03 02:47 CST (America/Mexico_City) — Otra cuenta de Codex; se retoman T12 y T19 y se revisa T28
- El usuario cambió de cuenta. Cuota: 5 h al 0 % (hasta 07:47), semanal 0 %. Se detiene el temporizador de las 07:10.
- Despachos (3): T12 ronda 3, retomando `01a238b8-0d0b-7300-8af6-ec4a80f516e6` con `dispatch/T12-implementer-cambios-2.md`; T19 reviewer 2, retomando `01a23b0a-ee21-7fa2-9a7e-c313724dec66` con `dispatch/T19-reviewer-2.md`; T28 reviewer con `dispatch/T28-reviewer.md` (004-T28 @ `80203a2`).

### 2026-12-03 02:37 CST (America/Mexico_City) — Cuota agotada; T12 y T19 cortadas
- Cuota: 5 h al 100 % a las ~02:36 (unos 27 min desde las 02:09), semanal 16 %. Se restablece a las 07:09. T12 y T19 mostraron el diálogo de cambio de modelo; no elegí nada y cerré las terminales.
- **T12** @ `7a07512`, ronda 3 sin commit: etiqueta fuera del marco y reserva móvil dentro de ProseMirror, con 2 E2E nuevas aprobadas; capturas a medio generar. Faltan la inspección visual y las suites. Sesión `01a238b8-0d0b-7300-8af6-ec4a80f516e6`.
- **T19 reviewer 2** a medias: diff revisado, Vitest 70 y tokens en verde. Faltaban la E2E, la medición del enlace y el foco, y el veredicto. Sesión `01a23b0a-ee21-7fa2-9a7e-c313724dec66`.
- **T28:** entregada; su revisión no se despachó.

### 2026-12-03 02:36 CST (America/Mexico_City) — T28 entregada; su revisión espera cuota
- T28 @ `80203a2` (3 commits), árbol limpio. Informe:
  - `t28-` 20/20; suite E2E 312 aprobadas y 10 omitidas; 16 capturas;
  - globales en verde.
- Vi `detalle-1280` y `datos-375`:
  - el detalle se abre dentro de la celda y las demás celdas quedan centradas;
  - el correo se parte;
  - el buscador de usuario y el selector descuadran los filtros;
  - en móvil, la paginación se parte en tres líneas (posible T08) y hay tarjeta dentro de tarjeta (T43).
- Encargo `dispatch/T28-reviewer.md` listo. **No se despacha:** la cuota está al 98 %.

### 2026-12-03 02:35 CST (America/Mexico_City) — T19 cambios entregados; a segunda revisión
- T19 @ `6f92a56` (`6ed3fbd`, `6f92a56`). Verificado en el diff:
  - título `text-ink` `text-label-md` con `line-clamp-2`, `title` y subrayado al pasar o con foco, más un `ChevronRight`;
  - marcador con `ImageIcon` y borde `rule`;
  - `items-start`; categoría como texto `text-muted`; autor `md:whitespace-nowrap`.
- Visto `admin-1280`: correcto.
- Informe: suite E2E 269 aprobadas y 9 omitidas; globales en verde.
- Encargo `dispatch/T19-reviewer-2.md`. Cuota: 89 %.

### 2026-12-03 02:34 CST (America/Mexico_City) — T12 revisión 2: un bloqueante pequeño; ronda 3
- Reviewer 2: los 5 bloqueantes y las sugerencias de la ronda 1 están resueltos. Comprobó fachadas con contraste correcto y nombres distintos, barra de escritorio `sticky` sin corte, estado activo con borde y reintento.
  - Lo de la barra a media página en `completo-1280` es la posición `sticky` durante la captura de un elemento largo, no un defecto.
- Queda un bloqueante: la etiqueta está dentro del borde de `.editor-shell`, y en móvil el `padding-bottom` de 64 px va fuera de `.tiptap` y parece área de escritura. Corrió Vitest 64 y `t12-` + `t04-` 33 aprobadas.
- Encargo `dispatch/T12-implementer-cambios-2.md`. Es un cambio pequeño: lo verifico yo e integro sin tercera revisión (`MEMORY.md`). Se retoma la sesión `01a238b8-0d0b-7300-8af6-ec4a80f516e6`.

### 2026-12-03 02:30 CST (America/Mexico_City) — T12 cambios entregados; a segunda revisión
- T12 @ `7a07512` (`aa62a60`, `a25c170`, `7a07512`). Informe:
  - suite E2E 254 aprobadas y 10 omitidas; `t12-` + `t04-` + `t13-` 52 aprobadas y 6 omitidas;
  - Vitest 64; 22 capturas; globales en verde.
  - El arrastre de T13 también falló intermitente sin T12 en el DOM, lo que confirma T42.
- Vi `completo-1280` y `barra-movil-375`. Las fachadas ya siguen a T07. Dudas para el reviewer:
  - en escritorio la barra aparece a media página tapando un embed;
  - hay ~60 px vacíos bajo la etiqueta, que además queda dentro del borde;
  - en móvil queda una franja vacía dentro del borde.
- Encargo `dispatch/T12-reviewer-2.md`.

### 2026-12-03 02:26 CST (America/Mexico_City) — T41 `hecha`
- Repetición del E2E completo con T41: 292 aprobadas, 10 omitidas, sin fallos. Lo demás de la suite de raíz ya estaba en verde.
- Worktree 004-T41 quitado (la rama se conserva). Sin `T41-review.md`: es un `fix` S verificado por el coordinador.

### 2026-12-03 02:24 CST (America/Mexico_City) — T19 revisión: cambios; se abre T43
- Reviewer: veredicto **cambios**. Corrió Vitest 70, `t19-` 20 con axe, tokens y capturas. El contrato (filtros, roles, confirmaciones, errores, toasts y `publish-handoff.ts`) concuerda.
- Bloqueantes, verificados por el coordinador en el código:
  1. título en `text-primary underline` sin límite de líneas (`notas/+page.svelte:260`);
  2. marcador sin portada que se confunde con el fondo (`:251`);
  3. tarjeta dentro de tarjeta en móvil y miniatura centrada.
- La anidación del punto 3 viene de `data-table.svelte` de T08, que pone un contenedor con borde alrededor de la lista móvil cuyas `<li>` ya tienen borde, y afecta a todos los consumidores. Se abre el `fix` T43 en la zona de T08. T19 corrige lo suyo: título, marcador, `items-start`, ancho de autor y badge de categoría.
- Encargo `dispatch/T19-implementer-cambios.md`. Se retoma la sesión `01a239e9-e89d-7702-a8bb-400c480c57eb`.

### 2026-12-03 02:23 CST (America/Mexico_City) — Suite con T41: un fallo intermitente de una prueba de T18; se abre T42
- Suite de raíz con T41: estáticos, unitarias y build en verde. E2E: 291 aprobadas, 10 omitidas y 1 fallo.
- El fallo es `t18-dashboard.e2e.ts:258` (`route.fetch: Request context disposed`). Es una carrera en la propia prueba de T18: el contexto se cierra con una petición interceptada todavía en vuelo. No tiene relación con T41, que solo toca `cuenta/` y `two-factor/`.
- Repito el E2E completo antes de marcar T41.
- Se abre T42 (`fix` S, solo pruebas) para esta carrera y para el arrastre intermitente de `t13-` (21:31 del 2026-12-02).

### 2026-12-03 02:20 CST (America/Mexico_City) — T19 entregada; a revisión
- T19 @ `41ac795` (4 commits), árbol limpio. Informe:
  - `t19-` 20 aprobadas, más 6 de axe en diálogos;
  - suite E2E 267 aprobadas y 9 omitidas; 20 capturas;
  - globales en verde.
- Vi `admin-1280` y `editor-375`: títulos subrayados sin límite de líneas, fila sin portada sin marcador, tarjeta dentro de tarjeta en móvil, autor en dos líneas. Van como dudas al reviewer: `dispatch/T19-reviewer.md`.

### 2026-12-03 02:17 CST (America/Mexico_City) — T28 «bloqueado» por los destinos de «Ver elemento»; resuelto por el coordinador
- T28 avisó «bloqueado»: los destinos de «Ver elemento» (medios, álbum, usuarios) son páginas provisionales fuera de su alcance, y el inventario no fija el parámetro de `/admin/medios?…`.
- No es un bloqueo real. T28 solo enlaza; las pantallas destino y su 404 son de T20 (nota), T23 (álbum), T24 (medios) y T27 (usuarios).
- Decisión del contrato:
  - post → `/admin/notas/{entityId}`;
  - album → `/admin/galeria/{entityId}`;
  - media → `/admin/medios?media={entityId}`, que se anota en la tarjeta T24;
  - user → `/admin/usuarios`;
  - otros tipos, sin enlace.
- La E2E de T28 comprueba el `href`, no la pantalla destino. Se lo envío a su sesión abierta.

### 2026-12-03 02:14 CST (America/Mexico_City) — T41 entregada e integrada; T28 despachada
- T41 @ `a427199`: un commit con 3 líneas de código (`error = ''` o `disableError = ''` al iniciar el alta, la verificación y la desactivación) y una E2E de error seguido de 429 en los dos casos. Informe: `t17-` 13 aprobadas y 1 omitida por diseño; check y lint en verde.
- Lo verifiqué con el diff. Como `fix` S, se integra sin reviewer, igual que T39 y T40. Cherry-pick en la rama de integración (`da78ec0`); suite de raíz en curso.
- T28 se despacha con `dispatch/T28-implementer.md` (worktree 004-T28 @ `da78ec0`).

### 2026-12-03 02:09 CST (America/Mexico_City) — Cuota restablecida; se retoman T12 y T19 y se despacha T41
- Cuota leída: 5 h al 0 % (hasta 07:09), semanal 0 % (se renueva 10-12), plus.
- Despachos (3 procesos):
  - T12: retoma `01a238b8-0d0b-7300-8af6-ec4a80f516e6` con `dispatch/T12-implementer-cambios.md` (004-T12 @ `aa62a60`, con cambios sin commit);
  - T19: retoma `01a239e9-e89d-7702-a8bb-400c480c57eb` con `dispatch/T19-implementer.md` (004-T19 @ `6a2df4c`, con cambios sin commit);
  - T41: implementer nuevo con `dispatch/T41-implementer.md` (worktree 004-T41 @ `1ed781e`).

### 2026-12-02 21:43 CST (America/Mexico_City) — T17 `hecha`; se abre el `fix` T41
- Suite de raíz con T17 en verde: E2E 292 aprobadas y 10 omitidas (el alta real de 2FA corrió y limpió `editor-2fa`); servidor 1197, shared 134, db 56, web 68; arquitectura, SDD, tokens, `dev-headers` y `bundle-budget` OK.
- `T17-review.md` copiada a la raíz; worktree 004-T17 quitado (la rama se conserva).
- Nueva tarjeta T41 (`fix` serial, S) en la zona de T17: el error anterior sigue visible tras un 429. Queda `pendiente` hasta que haya cuota.

### 2026-12-02 21:35 CST (America/Mexico_City) — Cuota de la cuenta nueva agotada; T12 y T19 cortadas
- La cuenta nueva llegó al 100 % a las ~21:34: unos 26 min desde las 21:08, al mismo ritmo de antes. Se restablece a las 02:09. T12 y T19 mostraron el diálogo de cambio de modelo; no elegí nada y cerré las terminales.
- **T12** @ `aa62a60` (barra y fachada), con trabajo sin commit en `editor.svelte`, la demo, E2E, `editor.ts` y capturas regeneradas. Último avance (21:28):
  - barra con iconos y grupos; etiqueta visible; borde en el estado activo; barra móvil y reserva;
  - demo montada desde el inicio; imágenes repetidas numeradas; reintento de errores;
  - pendientes: E2E y capturas.
  - Sesión `01a238b8-0d0b-7300-8af6-ec4a80f516e6`.
- **T19** @ `6a2df4c` (`c31ead3` la entrega de requisitos y `6a2df4c` el listado), con cambios sin commit en la página, `posts-list.ts`, E2E, capturas y checkpoint. Su `## Skills` ya está escrito. Sesión `01a239e9-e89d-7702-a8bb-400c480c57eb`.
- **T17:** cherry-pick hecho (`e510542`, `6fbaab5`, `327fde0`, `129c0ad`). Antes de la suite, `dev-env.sh T00` sembró `editor-2fa` en la raíz: la semilla es idempotente y ahora hay 6 cuentas. Suite de raíz en curso.

### 2026-12-02 21:34 CST (America/Mexico_City) — T18 `hecha`; T17 a integración
- Repetición del E2E completo en la rama integrada: 279 aprobadas, 9 omitidas, sin fallos. El fallo de `t13-` era intermitente. Lo demás de la suite de raíz ya estaba en verde (21:31).
- `T18-review.md` copiada a la raíz; worktree 004-T18 quitado (la rama se conserva).
- Cherry-pick de T17 (`fbd5fa9`, `3c7d1ca`, `60edf17`, `f314b45`) y suite de raíz.

### 2026-12-02 21:31 CST (America/Mexico_City) — Suite con T18: un fallo intermitente de T13
- Suite de raíz con T18 integrada: estáticos, unitarias (servidor 1197, shared 134, db 56, web 68), build y comprobaciones en verde.
- E2E: 278 aprobadas, 9 omitidas y 1 fallo, `t13-reorder.e2e.ts:60` («arrastrar con ratón», escritorio). El elemento no llegó al final tras `mouse.up`.
- T18 no toca `/dev/ui` ni T13. Al repetir `t13-` 5 veces en la rama integrada (`--repeat-each=5`): 95/95 aprobadas. Es intermitente con carga alta (load ~9-10 con dos workers Codex corriendo pruebas). T12 había visto lo mismo.
- Repito el E2E completo antes de marcar T18. Si vuelve a fallar, abro un `fix` de la prueba de T13 (esperar a que termine la animación o el reordenamiento antes de soltar).

### 2026-12-02 21:26 CST (America/Mexico_City) — T12 revisión: cambios; vuelve al implementer
- Reviewer: veredicto **cambios**. Corrió Vitest 63, `t12-` + `t04-` + `t13-` 47 aprobadas y 5 omitidas, tokens y `bundle-budget`. Estimación aislada de `engine.ts`: 603 541 B minificados y 164 241 B gzip (sin consumidor real todavía).
- Cinco bloqueantes, verificados por el coordinador en el código y en las capturas:
  1. enlace del embed a 1.80:1 (`.tiptap a` gana a `embed.css`), con fachada propia y dos acciones con el mismo nombre;
  2. barra de escritorio cortada y sin aspecto de botón;
  3. franja vacía y solapes de la barra móvil (`.toolbar-slot`);
  4. sin etiqueta visible;
  5. estado activo solo por fondo (~1.2:1).
- Sugerencias aceptadas: id de imagen repetida, reintento de errores que no son 404 y reserva de alto en la demo.
- Encargo `dispatch/T12-implementer-cambios.md`. Se retoma la sesión del implementer `01a238b8-0d0b-7300-8af6-ec4a80f516e6`.
- Cuota: 67 %.

### 2026-12-02 21:24 CST (America/Mexico_City) — T17 aprobada en segunda revisión; espera la integración
- Reviewer 2: **aprobado**. Corrió Vitest 59, `t17-` 13 aprobadas y 1 omitida, alta real con limpieza y tokens.
- Observación menor, verificada por lectura: tras un `INVALID_PASSWORD`/`INVALID_CODE`, un 429 posterior deja el error anterior y el campo marcado inválido (`enrollment.svelte:62`, `cuenta/+page.svelte:112`). No bloquea. T37 no corrige código ajeno (su ficha), así que tras integrar T17 se abre un `fix` serial (T41) en su zona: limpiar el error al iniciar cada intento.
- Integración después de la suite de T18, en serie.
- Cuota de la cuenta nueva: 65 % a los 14 min. No despacho tareas nuevas en esta ventana; quedan el T12 reviewer y T19.

### 2026-12-02 21:23 CST (America/Mexico_City) — T17 cambios entregados; a segunda revisión
- T17 @ `f314b45` (`60edf17`, `f314b45`). Verificado en el diff:
  - `aria-invalid`, `aria-describedby` e icono en desactivar y en los pasos 1 y 3, con foco al campo;
  - sin `mx-auto`;
  - enlace `otpauth` con `buttonVariants` outline, antes de «Copiar», en una fila con `gap-sm`.
- Informe: E2E `t17-` 13 aprobadas y 1 omitida; suite 212 aprobadas y 10 omitidas; globales en verde.
- Es la primera ronda de cambios, así que pasa a segunda revisión acotada: `dispatch/T17-reviewer-2.md`.

### 2026-12-02 21:21 CST (America/Mexico_City) — T12 entregada y a revisión; T18 ronda 3 verificada; T19 despachada
- **T12** @ `3102d74` (3 commits), árbol limpio. Informe:
  - E2E `t12-` 10/10; suite E2E 249 aprobadas y 9 omitidas;
  - Vitest 63; build, `bundle-budget`, lint, typecheck y check SDD en verde;
  - chunk de Tiptap sin medir: no hay consumidor de producción hasta T20/T26.
- Vi `completo-1280` y `barra-movil-375`: la barra parece texto suelto y se corta; el enlace del embed tiene poco contraste; queda una franja vacía en móvil. Van como dudas al reviewer (`dispatch/T12-reviewer.md`).
- **T18** @ `f327c57` (`9a4a75b`, `f327c57`). Verificado en el diff:
  - `min-h-4xl`, metadatos con `flex-wrap` y `min-w-0`;
  - toast con `closeButton` y `onDismiss` que devuelve el foco;
  - etiquetas de carga por tarjeta;
  - E2E a 320 y 375 px, normal y al 200 %, con cierre por teclado.
  - Informe: suite E2E 231 aprobadas y 9 omitidas.
  - Se integra sin tercera revisión (`MEMORY.md`).
- **T19** se despacha con `dispatch/T19-implementer.md` (004-T19 @ `78a3763`).

### 2026-12-02 21:14 CST (America/Mexico_City) — T17 revisión: cambios
- Reviewer (`T17-review.md`): veredicto **cambios**. Corrió Vitest 59 y E2E `t17-` + `t16-` + `t05-` 63 (1 omitida en móvil a propósito); el alta real y su limpieza aprobadas.
  - Seguridad sin hallazgos: QR local en SVG, limpieza del estado, impresión solo de códigos y `revokeObjectURL`.
  - Bloqueante: los errores del diálogo de desactivar y del alta no se asocian al campo (`aria-describedby`/`aria-invalid`), y el del diálogo no tiene icono. Verificado con `grep`: el formulario de contraseña sí lo hace.
- Hallazgos del coordinador en las capturas:
  - `mx-auto` desplaza la columna (x≈424 frente a 264-272 en otras pantallas);
  - «Copiar» y «Abrir en la app autenticadora» quedan pegados en el paso 2.
  - El panel lateral que aparece a media página en `codigos-1280` es por la captura de página completa con barra fija de T05; no es de T17.
- Encargo `dispatch/T17-implementer-cambios.md`. Se retoma la sesión `01a238b0-acd8-7b51-a347-ad3180392cc6`.

### 2026-12-02 21:09 CST (America/Mexico_City) — Cuenta nueva de Codex; se retoman T18, T12 y la revisión de T17
- El usuario cambió la cuenta de Codex. Cuota leída: 5 h al 0 % (ventana hasta 02:08), semanal 16 %, plus. Se detiene el temporizador de las 01:16.
- Despachos (3 procesos):
  - T18, ronda 3: retoma su sesión con `dispatch/T18-implementer-cambios-2.md` (004-T18 @ `dd39c08`, con cambios sin commit);
  - T12: retoma su sesión (004-T12 @ `1302889`, con trabajo sin commit);
  - T17: reviewer nuevo con `dispatch/T17-reviewer.md` (004-T17 @ `3c7d1ca`).
- Las sesiones viven en `~/.codex/sessions` local; se retoman por ID con la cuenta nueva.

### 2026-12-02 20:43 CST (America/Mexico_City) — T17 entregada; cuota agotada; T12 y T18 cortadas
- **T17** @ `3c7d1ca` (`fbd5fa9` y `3c7d1ca`), árbol limpio. Informe:
  - E2E `t17-` 13 aprobadas y 1 omitida: el alta real corre solo en `chromium-desktop` con `test.setTimeout(120_000)`, y la limpieza va en `finally` con su propio contexto;
  - suite E2E: 212 aprobadas y 10 omitidas; 14 capturas;
  - check, lint, test y globales en verde, con la advertencia previa de `password-form`.
- Lo que comprobé yo:
  - `seed-demo.ts` solo añade `editor-2fa`;
  - la prueba no imprime el secreto (sin `console`), y el `otpauth` de la demo es el ejemplo público `JBSWY3DPEHPK3PXP`;
  - `+page.server.ts` expone `TURNSTILE_SITE_KEY` para el cambio de contraseña de P-14, que el encargo pide con Turnstile.
  - Falta la revisión independiente.
- **Cuota:** 5 h al 100 % (se restablece 01:15), semanal 76 %. T12 y T18 mostraron el diálogo de cambio de modelo; no elegí nada y cerré las terminales.
- **T12** @ `1302889` (esquema cerrado), con trabajo sin commit en `editor/` (`editor.svelte`, `engine.ts`, `normalize.ts`, `node-views.ts`, `limits.ts`, `embed-preview.svelte`, pruebas), la sección `/dev/ui`, E2E, capturas y checkpoint. Último avance anotado (20:38): 6 E2E y 2 de axe/CSP aprobadas, 18 capturas y Vitest 62. Faltaban revisar capturas, pegado, bundle y la suite completa. Sesión `01a238b8-0d0b-7300-8af6-ec4a80f516e6`.
- **T18** @ `dd39c08`, ronda 3 sin commit: columnas y metadatos que envuelven, toast cerrable y etiquetas de carga por tarjeta en `+page.svelte` y `dashboard.ts`. Le faltaban las pruebas de reflujo, aumento de texto y teclado. Sesión `01a238b0-a8ba-7363-aa85-a1e5524bd161`.
- Corrección: la entrada del 98 % tenía una hora escrita a mano (20:44); la real es ~20:42 según `now.sh`.

### 2026-12-02 20:42 CST (America/Mexico_City) — Cuota al 98 %; pausa de despachos nuevos
- De 0 % (20:15) a 98 % (~20:42) en ~27 min con 3 procesos, el mismo ritmo de antes (~3 %/min).
- Siguen trabajando T12, T17 y T18 (ronda 3). T19 queda `lista` sin despachar.

### 2026-12-02 20:43 CST (America/Mexico_City) — T18 revisión 2: cambios; ronda 3
- Reviewer 2: los bloqueantes de la ronda 1 están resueltos. Encontró dos nuevos:
  - con una categoría larga la fila mide 422 px a 320 y 375 px (`nowrap` y `overflow-hidden` con alto fijo `h-4xl`), y con texto al 200 % se solapa;
  - el toast de error con `duration: Infinity` no tiene botón de cierre.
- Verificado por el coordinador en el código. `ui/sonner` ya trae `closeButtonAriaLabel` en español: basta `closeButton: true` en el toast.
- Encargo `dispatch/T18-implementer-cambios-2.md`. Son cambios pequeños: si los verifico con diff y pruebas, se integran sin tercera revisión (`MEMORY.md`).

### 2026-12-02 20:40 CST (America/Mexico_City) — T18 ronda 2 entregada; a segunda revisión
- T18 @ `dd39c08` (`b455778`, `dd39c08`). Cambios:
  - una sola captura de `x-request-id` para listado y álbum;
  - error de álbum en toast, con el foco devuelto al botón;
  - esqueleto propio de cinco filas (`dashboard/list-skeleton.svelte`), superpuesto en la misma celda de la cuadrícula;
  - filas de `h-4xl` con título a dos líneas; `items-start` en escritorio; `Reintentar` de `t03-` acotados.
- Informe del implementer: T18 y T03 50/50, suite E2E 221 aprobadas y 9 omitidas, globales en verde.
- Vista `datos-375`: la tarjeta inferior conserva su sitio. Dudas para el reviewer: recorte de metadatos con `nowrap` y `overflow-hidden` a 320 px y con zoom, anuncio del esqueleto oculto, toast persistente. Encargo `dispatch/T18-reviewer-2.md`.

### 2026-12-02 20:29 CST (America/Mexico_City) — T08 `hecha`
- Suite de raíz con el arreglo (`3301da2`) en verde: E2E 247 aprobadas y 9 omitidas; servidor 1197, shared 134, db 56, web 68; arquitectura, SDD, tokens, `dev-headers` y `bundle-budget` OK.
- `T08-review.md` copiada a la raíz; worktree 004-T08 quitado (la rama se conserva). Se levanta la restricción de worktrees nuevos desde la rama de integración.

### 2026-12-02 20:27 CST (America/Mexico_City) — T18 revisión: cambios; vuelve al implementer
- Reviewer (sesión `01a239b4-e07a-7163-a003-17ac5cbbbf03`): veredicto **cambios**. Corrió Vitest 59/59 y E2E `t18-` + `t03-` 42/42, con tokens y capturas aprobados.
- Verificado por el coordinador en `+page.svelte`: (1) `createAlbum` no captura `x-request-id`, el listado sí; (2) el error de álbum se inserta sobre las tarjetas, y la reserva `min-h-sidebar` (token de ancho, 248 px) es menor que cinco filas, así que la tarjeta inferior baja en móvil. Ambos bloqueantes se aceptan. Se aceptan también tres sugerencias: `items-start`, límite de dos líneas y acotar los `Reintentar` de `t03-`.
- Encargo `dispatch/T18-implementer-cambios.md`: el error de álbum pasa a toast; esqueleto de cinco filas propio y título a dos líneas. Se retoma la sesión del implementer `01a238b0-a8ba-7363-aa85-a1e5524bd161`.

### 2026-12-02 20:22 CST (America/Mexico_City) — Arreglo de T08 recibido y en integración; T18 entregada; despacho de T18 reviewer y T17
- T08 @ `cf3b5af`: solo `t08-table.e2e.ts` y su checkpoint. Opciones acotadas a `listbox`, hoja a `dialog` «Filtros», menú a `menu` y región de bitácora a `#t08`; sin `.first()` nuevo. El worker lo probó 8/8 sin T14 y 8/8 contra un servidor con T14 (archivo temporal retirado). Árbol limpio. Cherry-pick en la rama de integración (`3301da2`); suite de raíz en curso.
- T18 @ `df0201a` (2 commits): dentro de alcance (incluida la adaptación permitida de `t03-session.e2e.ts`). Informe: T18 14/14, T03 28/28, suite 213 aprobadas y 9 omitidas, capturas comprobadas. Vistas `datos-1280` y `error-375`: dos dudas de diseño pasan al reviewer. Encargo `dispatch/T18-reviewer.md`.
- T17 se retoma por su sesión (hay hueco: T08 y T18 implementer cerrados). Procesos: T12, T18 reviewer, T17.

### 2026-12-02 20:16 CST (America/Mexico_City) — Cuota restablecida; se retoman T08 (arreglo), T12 y T18
- Cuota leída: 5 h al 0 %, semanal 60 %, cuenta plus.
- Despachos (3 procesos): arreglo de T08 con `dispatch/T08-fix-integracion.md` (worktree 004-T08 @ `74564a7`, rama `feat/004-t08-data-table`); T12 retomando su sesión (004-T12 @ `39efee7`); T18 retomando su sesión (004-T18 @ `148464b` con cambios sin commit). El mensaje de T12 y T18 pide acotar los localizadores E2E a `#tNN` o al diálogo/listbox abierto.
- T17 queda en espera del primer hueco.

### 2026-12-02 15:53 CST (America/Mexico_City) — Integración de T08: la suite falla en `t08-`
- Cherry-pick de T08 (7 commits, `3988e98`…`74564a7`) sin conflictos. La suite de raíz falla: E2E 245 aprobadas y 2 fallidas, las dos en `t08-table.e2e.ts:65` (escritorio y móvil). Lo demás en verde, web 68.
- Causa verificada: *strict mode violation*. `page.getByRole('option', { name: 'Borrador' })` encuentra la opción del `ui/select` de T08 y el `<option>` nativo de la demo de T14 (`t14-editorial.svelte:55`), que comparte la página `/dev/ui`. En la rama de T08 no pasa porque no tiene T14. Es un defecto de la prueba de T08 (localizador a nivel `page`), no del componente.
- Decisión: T08 queda `bloqueada` sin `hecha`. Los commits se quedan en la rama local de integración, sin reescribir la historia, y el arreglo entra como un commit más. Encargo `dispatch/T08-fix-integracion.md`, que se despacha cuando haya cuota (rol 3: no implemento tareas del tablero).

### 2026-12-02 15:47 CST (America/Mexico_City) — Cuota de 5 h agotada otra vez; pausa de despachos
- Los tres workers (T18, T17, T12) se cortaron en el diálogo de cambio de modelo. No elegí nada y cerré las terminales. Cuota: 5 h al 100 % (se restablece 20:14), semanal 60 %. Gasto: de 0 % (15:13) a 100 % (~15:45) en ~32 min con 3 procesos, unos 3 % por minuto.
- Estado en disco:
  - T18 @ `148464b` (commit de inicio y accesos rápidos), con cambios sin commit en `t03-session.e2e.ts`, `+page.svelte`, E2E, capturas y checkpoint. Sesión `01a238b0-a8ba-7363-aa85-a1e5524bd161`.
  - T17 @ `01f29ef`, sin commits; trabajo sin commit en `seed-demo.ts`, la página, `two-factor/`, `account.ts` y E2E. Incidencia anotada: el alta real agotó 30 s en la verificación y el navegador cerró antes del `finally`; corrió `dev-env.sh T17 --reset` (solo su worktree). Sesión `01a238b0-acd8-7b51-a347-ad3180392cc6`.
  - T12 @ `39efee7`, solo su checkpoint inicial. Sesión `01a238b8-0d0b-7300-8af6-ec4a80f516e6`.
- T08 sigue en integración (suite de raíz en curso; no usa Codex).

### 2026-12-02 15:45 CST (America/Mexico_City) — T14 y T11 integradas (`hecha`); T08 a integración; T12 despachada
- Cherry-pick en serie: T14 (7 commits, `29bbb52`…`a4fb197`) y T11 (9 commits, `af9c4c3`…`b4ed09a`). Sin conflictos; autor el usuario; sin `Co-authored-by`.
- Suite de raíz (install, lint, lint web, typecheck, test, build, check SDD, tokens, `dev-headers`, `bundle-budget`, E2E con `--workers=4`): verde. E2E 239 aprobadas y 9 omitidas; servidor 1197, shared 134, db 56, web 59.
- `T11-review.md` y `T14-review.md` copiadas a la raíz; worktrees 004-T11 y 004-T14 quitados (las ramas se conservan).
- T08 @ `74564a7`: la ronda 2 agrupa cada `dt`/`dd` en su propio `div` y añade Vitest de `normalizePagination`. Corrido: web 68/68, `t08-` 8/8 y tokens en verde. Pasa a integración.
- T12 (camino crítico) se despacha desde la base nueva con `dispatch/T12-implementer.md`.

### 2026-12-02 15:37 CST (America/Mexico_City) — T14 y T11 aprobadas por el coordinador; T18 y T17 despachadas
- T14 @ `c62ee8c` (`f590bf5`): el contenedor del campo marca `aria-invalid` con borde de error y anillo `var(--color-focus)`; el input interno no tiene contorno propio. Corrido: Vitest 59/59, `t14-` 12/12 (axe), lint y tokens en verde. Detalles menores, no bloqueantes: `aria-invalid` en un `div` sin rol (sería mejor `data-invalid`) y el anillo con `focus-within` también al hacer clic. Sin tercera revisión: el cambio es pequeño y lo verifiqué.
- T11 @ `c3eecec`: el nombre de respaldo es «Imagen sin nombre n de total (subida el …)», con la posición absoluta según la página. Corrido: Vitest 59/59, `t11-` 28/28 en verde.
- T18 y T17 desde `01f29ef`: no comparten archivos con T08, T11 ni T14. Encargos `dispatch/T18-implementer.md` y `dispatch/T17-implementer.md`.

### 2026-12-02 15:31 CST (America/Mexico_City) — T11 ronda 2 entregada; ajuste del nombre de respaldo
- T11 @ `47b5bf7` (`dce41f9` corrección). Diff en el alcance. La intermitencia no se reprodujo: 60/60 en dos rondas en frío. La prueba ahora espera `data-role-ready` y navega una sola vez. «de» ya está en `ui-text`. Según su checkpoint, la suite completa dio 227 aprobadas y 0 fallos.
- Mi revisión del diff: el nombre de respaldo incluye el UUID completo del medio (`t.unnamed(fecha, item.id)`), y un lector de pantalla lo deletrea. Pedí en la misma sesión (`t8v`) usar la posición en el listado («Imagen sin nombre 3 de 12 (subida el …)»), que ya proponía el encargo.

### 2026-12-02 15:29 CST (America/Mexico_City) — Segundas revisiones de T08 y T14: cambios menores
- T08 (`a303f40`): veredicto cambios, 2 bloqueantes y 1 sugerencia. Verificados en el código:
  - la tarjeta móvil pinta `<dd>` sin `<dt>` en las dos primeras columnas;
  - la demo de bitácora manda `from=YYYY-MM-DD`, pero `docs/api/audit.md` exige ISO UTC con milisegundos.
  Sumo los textos escritos en la demo y acepto la sugerencia de Vitest para `normalizePagination`. Encargo: `dispatch/T08-implementer-cambios-2.md`.
- T14 (`52bb036`): veredicto cambios, 1 bloqueante; lo demás resuelto. Verificado: el `Input` con `border-0` oculta `aria-invalid`, y el contenedor usa `outline-primary` en vez del anillo `focus` (`#1F4FD1`, `DESIGN.md`). Encargo: `dispatch/T14-implementer-cambios-2.md`.
- Retomo las sesiones de los implementers. Terminales de los reviewers cerradas.
- Corregidas las horas de las cuatro entradas anteriores: las había escrito a mano sin `now.sh` (15:57/15:50/15:40/15:27/15:16 → 15:25/15:24/15:20/15:17/15:14, según los commits).

### 2026-12-02 15:25 CST (America/Mexico_City) — T14: cambios entregados; segunda revisión
- T14 @ `52bb036` (`7f1ba4f` corrección, `613a296` pruebas, `52bb036` cierre). Diff en el alcance. Según su checkpoint: suite completa 207 aprobadas, build, lint, typecheck y check SDD en verde.
- Verifiqué en el diff: `onrequirements(missing)` y `[]` al publicar con éxito; panel con `warning` y `role=status`; foco al encabezado al aparecer; prefijo dentro del contenedor del campo. Dudas para la revisión: el `Input` con `border-0` puede ocultar `aria-invalid`, y el foco automático en el editor.
- Corrido por el coordinador: Vitest 59/59, `t14-` 8/8 y tokens en verde. Terminal cerrada. Segunda revisión: `dispatch/T14-reviewer-2.md`.

### 2026-12-02 15:24 CST (America/Mexico_City) — T08: cambios entregados; segunda revisión
- T08 @ `a303f40` (`d9559b3` corrección, `a303f40` pruebas y evidencia). Diff `820343a..a303f40` en el alcance. Según su checkpoint: suite completa 205 aprobadas, build, lint, typecheck y check SDD en verde.
- Corrido por el coordinador: Vitest 59/59, `t08-` 6/6 (2 workers) y tokens en verde. `pagination.ts` no tiene prueba unitaria; queda en la revisión. Terminal cerrada.
- Segunda revisión con `dispatch/T08-reviewer-2.md`.

### 2026-12-02 15:20 CST (America/Mexico_City) — Segunda revisión de T11: cambios (1 bloqueante); T17 con encargo
- Revisión 2 sobre `43e1773`: 6 de 7 bloqueantes resueltos; cada uno comprobado con una prueba que falla sin la corrección. Sigue abierto el 7.º: `itemName` (`media-picker.svelte:103`) da el mismo nombre a dos medios sin nombre ni alt del mismo día. Lo verifiqué; además el `aria-label` de edición lleva «de» escrito en el componente.
- La prueba intermitente no tiene causa demostrada. Hipótesis del reviewer: el rol se fija en `onMount` sin señal de espera, más una doble navegación. Va en `dispatch/T11-implementer-cambios-2.md` con la orden de reproducir en frío con traza.
- Retomo la sesión del implementer de T11 (contexto completo); terminal del reviewer cerrada.
- Escribí `dispatch/T17-implementer.md`. El alcance de T17 suma `apps/web/scripts/seed-demo.ts`, solo para la cuenta `editor-2fa`: CA-3 pide un alta real de 2FA, y las cuentas sembradas se comparten y no se reinician. La prueba desactiva en `finally`, porque `global-setup` fallaría si la cuenta queda con 2FA. Ninguna tarea abierta toca `seed-demo.ts`.

### 2026-12-02 15:17 CST (America/Mexico_City) — T11 cerrada por el implementer; revisión de T14: cambios
- T11 @ `43e1773` (solo checkpoint sobre `fec60a1`). Build, lint, typecheck y check SDD en verde. La suite completa (4 workers) dio 224 aprobadas y 1 fallida: `t06-public.e2e.ts:101` en móvil. Avisó «bloqueado» por esa falla. Comprobé que la rama no tiene el arreglo T40 (`1cdc7b8` no es ancestro); no es de T11. Terminal cerrada. Segunda revisión con `dispatch/T11-reviewer-2.md` (incluye la prueba intermitente y esta nota).
- Revisión de T14 (`checkpoints/T14-review.md`): veredicto cambios, 4 bloqueantes y 1 sugerencia. Verifiqué en el código:
  - demo con `missing` fijo que mezcla nota y álbum, con un solo destino;
  - panel con `role=alert` y `bg-error-soft`, y un `<p>` vacío de 44 px reservado bajo las acciones;
  - input de la demo solo con `aria-label`;
  - prefijo de la dirección en un `<span>` aparte del input.
  Añadí la observación de contrato del reviewer: `transition` solo devuelve `{ code, message }`, así que `details.missing` no llega al consumidor. Encargo: `dispatch/T14-implementer-cambios.md`.

### 2026-12-02 15:14 CST (America/Mexico_City) — Cuota restablecida; tres despachos
- 15:13: 5 h al 0 % (reinicio 20:13), semanal 44 %.
- Verificados rama y HEAD: 004-T11 `feat/004-t11-media-picker` @ `fec60a1` (sin commit solo su checkpoint y `T11-review.md`), 004-T14 `feat/004-t14-editorial` @ `9bd1b53`, 004-T08 `feat/004-t08-data-table` @ `820343a`.
- T11: se retoma su sesión solo para cerrar (suite, build, lint, typecheck, checkpoint). T14: revisión con `dispatch/T14-reviewer.md`. T08: Codex nuevo con `dispatch/T08-implementer-cambios.md`.

### 2026-12-02 12:19 CST (America/Mexico_City) — Cuenta de Codex cambiada: la cuota se restablece a las 15:12
- 12:19: el usuario indica que la cuota se renueva a las 3. La lectura lo confirma: la ventana de 5 h está en 91 % con reinicio a las 15:12 y la semanal en 44 % (es la cuenta de la mañana, otra que la de las 11:10). Temporizador cambiado a las 15:13.

### 2026-12-02 11:55 CST (America/Mexico_City) — Pruebas de T11 corridas por el coordinador durante la pausa
- En 004-T11 @ `fec60a1`: `check` (0 errores, 1 advertencia previa), `lint`, Vitest 59 y tokens en verde.
- `t11-` con 4 workers:
  - primera corrida, servidor en frío: 24 aprobadas y 2 fallidas en «editor ve aviso para solicitar actualización del sitio» (escritorio en 1,1 s, móvil por tiempo);
  - aislada: 2/2;
  - repetida con 4 workers: 26/26;
  - con `--repeat-each=3`: 78/78.
  Intermitente sin causa aislada; la segunda revisión de T11 debe revisarla.

### 2026-12-02 11:50 CST (America/Mexico_City) — Cuota de 5 h agotada; T11 interrumpida casi al final
- 11:5x: la ventana de 5 h llegó al 100 % (se restablece a las 16:11). T11 se cortó en el diálogo de cambio de modelo; no elegí nada y cerré la terminal.
- T11 @ `fec60a1`: commits `c17b671` (correcciones de los 7 bloqueantes) y `fec60a1` (regresiones y capturas). Queda sin commit solo una entrada de su checkpoint. Faltaban la suite completa, build, lint, typecheck y el cierre del checkpoint. Sesión: `01a237bd-450c-7d50-826b-3c444cedfdef`.
- Sin procesos Codex abiertos. T14 (revisión) y T08 (cambios) tienen encargo listo, en espera.

### 2026-12-02 11:45 CST (America/Mexico_City) — T14 hecho por el implementer; revisión preparada, en espera de cuota
- T14 @ `9bd1b53`: el diff `d9649be..9bd1b53` cae dentro del alcance (`editorial/**`, `ui-text/editorial.ts`, E2E, capturas y sección de `/dev/ui`). Según su checkpoint: `t14-` 4/4, capturas 16, build, lint y typecheck en verde. La suite completa tuvo 3 fallos por tiempo en T05 y T15 que pasaron con 2 workers.
- Error mío en el encargo de T14: pedía avisar de que cambiar la dirección rompe enlaces. Para notas publicadas es falso: `docs/api/posts.md` crea `post_slug_redirect`. El implementer lo hizo bien («El enlace anterior de una nota publicada seguirá funcionando»), y lo aclaro en `dispatch/T14-reviewer.md`.
- Miré las capturas; mis observaciones van en el encargo del reviewer:
  - panel de requisitos con una nota publicada y requisitos mezclados de álbum;
  - bloque rojo con mucho espacio y hueco de ~70 px;
  - campo vacío sin etiqueta;
  - prefijo suelto y badge pequeño.
- T14 pasa a `en-revision`. La revisión se despacha cuando haya cuota.

### 2026-12-02 11:45 CST (America/Mexico_City) — Revisión de T08: cambios; cuota al 91 %
- Revisión de T08 (`T08-review.md`, sin seguimiento): veredicto cambios, con 5 bloqueantes y 3 sugerencias. Verifiqué los de contrato:
  - `Filter` solo admite opciones estáticas y la búsqueda `q` es obligatoria, pero `docs/api/audit.md` (P-13) usa `userId`, `action`, `entityType`, `from` y `to`, y no tiene `q`;
  - `page` y `pageSize` no se normalizan.
- Los bloqueantes de diseño coinciden con mis observaciones de las capturas. Acepto las tres sugerencias (encabezado de tarjeta móvil, «Página n de m» y cancelar la búsqueda pendiente).
- Encargo `dispatch/T08-implementer-cambios.md` escrito. **No se despacha:** la cuota de 5 h está en 91 % (se restablece a las 16:11). T08 pasa a `cambios`.

### 2026-12-02 11:42 CST (America/Mexico_City) — T08 hecho por el implementer; revisión despachada
- T08 @ `820343a`: el diff `a23c748..820343a` cae dentro del alcance (`data-table/**`, `ui-text/data-table.ts`, E2E, capturas y sección de `/dev/ui`). Según su checkpoint, `t08-` da 4/4 y la suite completa falla solo en el arrastre de T13, que pasó aislado.
- Miré las capturas; mis observaciones van en `dispatch/T08-reviewer.md`: estado sin badge, `<select>` nativos (existe `ui/select`), columna de acciones sin encabezado y tarjetas móviles con etiquetas repetidas. Pasa a `en-revision`.

### 2026-12-02 11:39 CST (America/Mexico_City) — Revisión de T11: cambios
- Revisión de T11 (`T11-review.md`, sin seguimiento): veredicto cambios, con 7 bloqueantes. Verifiqué en el código los de contrato:
  - `stale = content` y `stale = []` al cerrar pierden avisos;
  - `result` no se reinicia y una tanda fallida se informa como terminada;
  - la rejilla vieja sigue activa durante la carga o el error;
  - el nombre accesible queda vacío sin `originalName` ni alt.
- Los bloqueantes de diseño (pestañas, jerarquía, huecos, paginación) coinciden con lo que vi en las capturas.
- Encargo `dispatch/T11-implementer-cambios.md`. Retomo la sesión del implementer (`01a237bd-450c-7d50-826b-3c444cedfdef`) con `codex resume`. T11 pasa a `cambios`.

### 2026-12-02 11:36 CST (America/Mexico_City) — T16, T39 y T40 hechas
- Suite de la raíz con T39 integrada:
  - La corrida con 12 workers dio 11 fallos de primera navegación (5 s) con carga media de 34. Había 3 procesos Codex compilando y probando en paralelo.
  - Esos mismos archivos (`t03-session`, `t07-content`, `t15-login`, `t13-reorder`) pasaron aislados: 63/63.
  - E2E completa con 4 workers: 199 aprobadas, 9 omitidas y **0** «No se pudo leer la sesión».
  - Las etapas estáticas (install, lint, typecheck, test, build, `check.sh`, tokens y `dev-headers`) ya estaban en verde en la primera corrida.
- **T16, T39 y T40 hechas.** Worktree 004-T39 eliminado. T17 (depende de T05, T09 y T16) queda desbloqueada.
- Pendiente de anotar en MEMORY.md: con procesos Codex activos, la suite de la raíz se valida con `--workers=4`; los 5 s por defecto en la primera navegación no aguantan carga.

### 2026-12-02 11:36 CST (America/Mexico_City) — T11 hecho por el implementer; revisión despachada
- T11 @ `09d2050`: el diff `fd6e555..09d2050` cae dentro del alcance (`media-picker/**`, `ui-text/media.ts`, E2E, capturas y sección de `/dev/ui`). Según su checkpoint: Vitest 59, `t11-` 10/10, build, lint, typecheck, tokens y capturas 16/16. La suite completa con 12 workers tuvo 9 fallos por carga, que pasaron al repetirse con 2 workers. Volveré a correr sus pruebas antes de integrar.
- Miré las capturas; mis observaciones van en `dispatch/T11-reviewer.md`: diálogo estrecho, selección poco visible, botón de edición pesado, pestañas que no son `tabs` y huecos vacíos. Pasa a `en-revision`.

### 2026-12-02 11:27 CST (America/Mexico_City) — T08 bloqueado por un error del encargo; corregido
- T08 se bloqueó con razón. Mi encargo pedía orden en la URL, pero las API (`posts`, `users`, `audit`, `media`) tienen orden fijo y rechazan parámetros desconocidos, y CA-35 y C-11 no piden orden.
- Corrijo el encargo: la tabla usa el orden fijo de cada endpoint y no tiene encabezados ordenables ni ordena en el cliente. La tarjeta («orden de la API») ya era coherente con esto. T08 sigue en la misma sesión.

### 2026-12-02 11:25 CST (America/Mexico_City) — T39 integrada (suite en curso); despachar T08
- T39 avisó «bloqueado», pero no es un bloqueo de T39.
  - Su arreglo (`handleFetch` en `hooks.server.ts` @ `d0455eb`) elimina los «No se pudo leer la sesión»: 0 en tres corridas E2E completas.
  - Las fallas que quedan son el arrastre con ratón de `t13-reorder` bajo carga (riesgo conocido) y la alineación de T06, ya resuelta por T40 (no estaba en su base).
  - Leí el diff: solo copia `cf-connecting-ip` a peticiones del mismo origen bajo `/api/`, sin sobrescribir. La prueba en `dev-headers.test.mjs` cubre 5 casos.
  - Integrada con cherry-pick; suite completa de la raíz en curso. T39 pasa a `integrando`.
- Cuota a las 11:25: ventana de 5 h en 31 %, semanal en 5 %. Despacho T08 en 004-T08 @ `a23c748` (rama verificada). Pasa a `en-curso`.

### 2026-12-02 11:22 CST (America/Mexico_City) — T40 integrada; despachar T14
- T40 @ `19b4782`: solo cambia `t06-public.e2e.ts`. Espera fila común, fuentes e imágenes completas y mide los dos títulos en una sola evaluación; la UI no cambia. Diff leído. Verificado en el worktree: `t06-public --repeat-each=10 --workers=4`, 100 aprobadas. Sin segunda revisión (cambio solo de prueba). Integrada con cherry-pick y worktree eliminado; queda en `integrando` hasta la suite completa con T39.
- Despacho T14 en 004-T14 @ `d9649be` (rama verificada). Pasa a `en-curso`.

### 2026-12-02 11:14 CST (America/Mexico_City) — T11 cortó su turno sin causa; se le pide continuar
- T11 avisó «interrumpido» a las 11:13 tras leer documentos y preparar el entorno, sin código ni commit. En su sesión (`01a237bd-450c-…`) no hay más mensaje de usuario que el encargo: cortó el turno por su cuenta. Se lo dije con `hc send` y debe continuar con todo el encargo; la sesión sigue abierta.

### 2026-12-02 11:11 CST (America/Mexico_City) — Cuota restablecida; despachar T39, T40 y T11
- El usuario restableció la cuota. Lectura a las 11:10: ventana de 5 h en 0 % (siguiente reinicio a las 16:10) y semanal en 0 %. Temporizador anterior detenido.
- Worktrees creados sobre `fd6e555`: 004-T39, 004-T40 y 004-T11. Ramas verificadas y base fijada en los encargos. Las tres tareas pasan a `en-curso`.

### 2026-12-02 11:07 CST (America/Mexico_City) — T16 integrada con fallos ajenos; T39 y T40 abiertas
- T16 integrada (cherry-pick sin conflictos; `T16-review.md` copiado). La suite de la raíz falla, pero no por T16. Las pruebas `t16-` pasan.
  - Con 12 workers: 2 fallos en `t05-shell` (migas de Editar álbum; gate de `editor-temporal`), 197 aprobadas.
  - Con 4 workers: 2 fallos, `t15-login` («límite y cuenta bloqueada») y `t06-public` (alineación de tarjetas en `chromium-mobile`), 197 aprobadas.
- **Defecto de T03 → T39.** El `fetch` del servidor de SvelteKit no reenvía `cf-connecting-ip`. Better Auth usa entonces un cubo compartido (`NO_TRUSTED_IP_KEY`, 100 cada 10 s) para todas las lecturas de sesión del SSR (`admin/(session)/+layout.server.ts` y `admin/login/+page.server.ts`).
  - Experimento: 130 peticiones a `/admin/cuenta/__data.json`, cada una con un `cf-connecting-ip` distinto, dieron 60 «No se pudo leer la sesión» en el log del servidor.
  - Explica los fallos de `t05-shell` y de `t15-login`. Afecta también a producción.
  - Tarea T39 añadida al tablero y encargo `dispatch/T39-implementer.md`.
- **Prueba intermitente de T06 → T40.** «tarjetas reservan imagen» falla 2 de cada 5 veces en `chromium-mobile` (diferencia de 52,2 px), aislada y sin carga. Tarea T40 añadida al tablero y encargo `dispatch/T40-implementer.md`.
- Decisión: T16 se queda en `integrando` hasta que T39 y T40 estén integradas y la suite completa pase en verde. T17 (depende de T16) espera.

### 2026-12-02 10:53 CST (America/Mexico_City) — T15 hecha; integrar T16
- T15 integrada (cherry-pick sin conflictos). Suite de la raíz en verde: Vitest web 59, E2E 189 aprobadas. `T15-review.md` copiado a la raíz y worktree 004-T15 eliminado. **T15 hecha.**

### 2026-12-02 10:48 CST (America/Mexico_City) — T06 hecha; integrar T15
- T06 integrada (cherry-pick sin conflictos). Suite de la raíz en verde: `dev-headers.test.mjs`, E2E 177 aprobadas y 9 omitidas, y `bundle-budget.mjs` con 0 bytes en `/`, `t06-error`, `t06-seo` y `[...path]`. `T06-review.md` copiado a la raíz y worktree 004-T06 eliminado. **T06 hecha.**
- Riesgo abierto: CPU de SSR medida solo en local (18.5 ms por petición con D1); contrastar en staging (T37).

### 2026-12-02 10:42 CST (America/Mexico_City) — T07 hecha; integrar T06
- T07 integrada (cherry-pick `42aa850..1fb82b7`, sin conflictos). Suite de la raíz en verde: E2E 167 aprobadas, 9 omitidas. `T07-review.md` copiado a la raíz y worktree 004-T07 eliminado (las capturas propias del reviewer no se integran). **T07 hecha.**
- T06 @ `4c5dfef`: los cambios resuelven los 4 bloqueantes. Lo comprobé en el diff y en las capturas: menú `popover` con fondo y icono, tarjetas sin imagen con reserva 16:9, pie en grupos y 404 con icono lucide. Sin segunda revisión. Pasa a `integrando`.
- T15 @ `c3c786d` y T16 @ `ff15344`: diffs leídos; resuelven lo pedido. Sin segunda revisión.
  - Nota de T15: el aviso de límite no lleva icono.
  - Nota de T16: advertencia preexistente de Svelte por la referencia al widget.

### 2026-12-02 10:39 CST (America/Mexico_City) — T06, T15 y T16 hechos; cuota de 5 h al 91 %: pausa de despachos
- Avisaron «hecho»: T06 @ `4c5dfef` (cambios), T15 y T16 (cambios). Terminales cerradas. Pasan a `en-revision` (verifica el coordinador).
- T09 hecha, así que T11 (depende de T09 y T10) y T14 (depende de T09) pasan a `lista`.
- Cuota a las 10:39: ventana de 5 h en 91 % (se restablece a las 15:12), semanal en 44 %. No despacho procesos nuevos: se cortarían al empezar. Mientras tanto hago el trabajo que no gasta cuota (verificar, integrar y escribir encargos).

### 2026-12-02 10:37 CST (America/Mexico_City) — T09 hecha; integrar T07
- T09 integrada (cherry-pick `21be297..14e19c5`). Suite de la raíz en verde: install, lint, typecheck, test, build, `check.sh`, tokens y E2E (157 aprobadas, 7 omitidas). `T09-review.md` copiado a la raíz y worktree 004-T09 eliminado. **T09 hecha.**
- T07 ronda 2 @ `0868142`: verifiqué el diff (fachada `ink` según `DESIGN.md`, ancho máximo vertical y de publicación, miniatura neutra, figura de 1200×800 y caso negativo en `t04`) y las capturas. En el worktree: `check`, Vitest, tokens y `t07- t04-` (26 aprobadas, 2 omitidas).
- Decisión: sin tercera revisión. Los cambios son de CSS y ejemplos, verificados visualmente, y la prueba nueva cubre el hueco señalado. Riesgo menor: `--embed-*-max` se deriva de tokens ajenos (`calendar-max`, `dialog-max`). T07 pasa a `integrando`.

### 2026-12-02 10:31 CST (America/Mexico_City) — T09 cambios verificados; T07 hecho; despachar T15 y T16
- T09 @ `586f845`: el diff `b2eacf8..586f845` resuelve los tres bloqueantes; lo leí completo. Verificado en el worktree: Vitest 48 y `FO_TASK=T09 … t09-` 18 aprobadas.
- Decisión: sin segunda revisión. Los cambios son puntuales y verificables, el mismo criterio que con T05. T09 pasa a `integrando`.
- T07 avisó «hecho» de la ronda 2; pendiente de verificar. Pasa a `en-revision` (verifica el coordinador).
- Despacho `dispatch/T15-implementer-cambios.md` (004-T15 @ `955d4d8`) y `dispatch/T16-implementer-cambios.md` (004-T16 @ `5b165a3`). Las dos pasan a `en-curso`.

### 2026-12-02 10:27 CST (America/Mexico_City) — Revisión de T06: cambios
- Revisión de T06 (`T06-review.md`, sin seguimiento): veredicto cambios, con 4 bloqueantes. Coinciden con lo que vi en las capturas y los confirmé:
  - el menú `<details>` no cierra con Escape (no puede hacerlo sin JS) y no es una hoja;
  - las tarjetas sin imagen desalinean la rejilla;
  - el pie es desproporcionado;
  - el 404 tiene demasiado espacio y un «!» como icono.
- Decisión para el menú: usar la API nativa de popover. Cierra con Escape, se cierra al tocar fuera y devuelve el foco sin JS, así que se mantienen los 0 KB de CA-49.
- Encargo `dispatch/T06-implementer-cambios.md`. Retomo la sesión del implementer con `codex resume`. T06 pasa a `cambios`.

### 2026-12-02 10:24 CST (America/Mexico_City) — Revisión de T09: cambios
- Revisión de T09 (`T09-review.md`, sin seguimiento): veredicto cambios. Verifiqué en el código los tres bloqueantes:
  - `conflict-dialog.svelte` no recibe el `message` del servidor;
  - `saveDraft` acepta `unknown` sin contrato de exclusión;
  - `session-expired-dialog.svelte` solo vuelve a comprobar la sesión con el foco: no tiene botón para reintentar y no distingue nula, otro usuario y error de red.
- Acepto la sugerencia de nombrar el elemento en el título del destructivo de la demostración.
- Encargo `dispatch/T09-implementer-cambios.md`. Retomo la sesión del implementer con `codex resume`. T09 pasa a `cambios`.

### 2026-12-02 10:24 CST (America/Mexico_City) — T06 verificado; revisión despachada
- T06 @ `f86b535`: el diff `2e76da0..f86b535` cae dentro del alcance más la ampliación a `bundle-budget.mjs`. Verificado en el worktree: `check`, `lint`, Vitest 46, tokens, `dev-headers.test.mjs` y `FO_TASK=T06 … t06- t03-` (36 aprobadas). Miré las capturas; mis observaciones (pie, menú móvil, rejilla de tarjetas y 404) van como «ya visto» en `dispatch/T06-reviewer.md`. Pasa a `en-revision`.
- Cuota de 5 h: 35 % en ~25 min con 3 procesos.

### 2026-12-02 10:21 CST (America/Mexico_City) — T09 verificado; revisión despachada. T06 hecho
- T09 @ `b2eacf8`: el diff `29d2f2c..b2eacf8` cae dentro del alcance. Verificado en el worktree: `check`, `lint`, Vitest, tokens y `FO_TASK=T09 … t09-` (10 aprobadas). Mis observaciones de las capturas van como «ya visto» en `dispatch/T09-reviewer.md`. Pasa a `en-revision`.
- T06 avisó «hecho» @ `f86b535`; el cambio en `bundle-budget.mjs` se limita a lo autorizado. Salida: las 4 rutas públicas con 0 bytes; 404 aceptado solo en `[...path]` y en `t06-*`.

### 2026-12-02 10:21 CST (America/Mexico_City) — Segunda revisión de T07: cambios
- Revisión 2 de T07 (`T07-review.md`, sección «Segunda revisión»), veredicto cambios. Verifiqué los hallazgos:
  - Bloqueante 1, tamaño de las fachadas: confirmado con mis capturas.
  - Bloqueante 2, la excepción de `t04` deja pasar `a[role=button]` en línea: confirmado leyendo el diff.
  - Sugerencias aceptadas como cambio: sustituir la miniatura comercial `demo-youtube.jpg` y usar una figura de tamaño realista.
  - ADR-0026 ya incluye `m.facebook.com` en la raíz; el worktree parte de una base anterior. Hallazgo resuelto.
- Error mío: el punto 7(a) de `T07-implementer-cambios.md` pedía una tarjeta clara y contradecía `DESIGN.md` (`embed-facade`: fondo `ink`, texto `paper`). Lo corrijo en `T07-implementer-cambios-2.md`.
- T07 pasa a `cambios`. Retomo la sesión del implementer con `codex resume`.

### 2026-12-02 10:19 CST (America/Mexico_City) — T06 bloqueado por el verificador de presupuesto; alcance ampliado. T09 hecho
- T06 @ `e81d1f2`: suite E2E completa 119/7 omitidas y build en verde según el checkpoint. Bloqueo: `scripts/frontend/bundle-budget.mjs` (CA-49) rechaza `/(public)/[...path]` (404 con el marco público) y las rutas provisionales `t06-error`/`t06-seo`, que responden 404 en producción.
- Decisión: amplío el alcance de T06 a `scripts/frontend/bundle-budget.mjs` solo para (1) medir las rutas con parámetro de resto (`[...x]`) con una ruta de ejemplo inexistente y aceptar 404 en ellas; (2) aceptar 404 solo en las rutas provisionales `/(public)/tNN-*`; el resto sigue exigiendo 2xx. El límite (0 KB, 60 KB en `[slug]`) y las dependencias prohibidas se miden igual en todas, también en las 404; la línea de salida muestra el estado HTTP.
- T09 avisó «hecho»; pendiente de verificar.

### 2026-12-02 10:18 CST (America/Mexico_City) — T07 hecho por el implementer; segunda revisión
- T07 @ `ad35aea`: la excepción de `t04-catalog.e2e.ts` se limita a `a[href]` en línea dentro de texto (diff revisado). Alcance del diff `fb1a573..ad35aea` dentro de lo autorizado (incluye `dev/contenido`, `vite.config.ts` y `t03-csp.e2e.ts`).
- Verificado por el coordinador en el worktree: `check`, `lint`, Vitest 47, `check-tokens`, `FO_TASK=T07 … t07- t04-` 24 aprobadas, 2 omitidas.
- Capturas mías: a 1280 las fachadas verticales ocupan toda la columna (TikTok ≈ 650×1150); `demo-youtube.jpg` es una miniatura real de un videoclip comercial; figura del cuerpo muy pequeña. Van al reviewer como «ya visto».
- Despacho `dispatch/T07-reviewer-2.md` como `f004-t07-rev`. T07 pasa a `en-revision`.

### 2026-12-02 10:14 CST (America/Mexico_City) — T07 bloqueado por la prueba de objetivos de T04; alcance ampliado
- T07 @ `5dcc607`: bloques 1–3 con commit. Bloqueo: `t04-catalog.e2e.ts` (`expectTargets`) mide como objetivo táctil los enlaces del cuerpo del artículo (105×21) y falla en la suite completa.
- Decisión: WCAG 2.5.8 exceptúa los enlaces dentro de una frase. Amplío el alcance de T07 a `apps/web/e2e/t04-catalog.e2e.ts` solo para excluir `a[href]` con `display: inline` dentro de `p`, `li`, `blockquote` o `figcaption`. El resto de la medición queda igual.

### 2026-12-02 10:11 CST (America/Mexico_City) — Cuota restablecida; retomar T09, T07 y T06
- Cuota leída a las 10:11: ventana de 5 h en 0 % (se restablece 15:11), semanal en 30 %; cuenta ChatGPT Plus, sin créditos.
- Worktrees intactos: 004-T06 @ `cb7013d` (+20 archivos sin commit), 004-T07 @ `d2a9efa` (+13), 004-T09 @ `18da268` (+9).
- Retomo las tres sesiones con `codex resume` (IDs registrados en la entrada anterior), mismo encargo y misma rama. T06, T07 y T09 pasan a `en-curso`.

### 2026-12-02 05:52 CST (America/Mexico_City) — T10 hecha; cuota de 5 h agotada: T06, T07 y T09 interrumpidas
- **T10 hecha.** Rango integrado `cherry-pick 673a93b..feat/004-t10-uploader` → 8 commits hasta `0d7eeb0`.
  - Suite raíz 05:41 CST: instalación, lint, `@fo/web lint`, typecheck, shared 134, db 56, server 1197 + 1 omitida, web 43, deploy 117, build, `check.sh` y tokens en verde. E2E: 138 correctas y 1 fallo (`t13-reorder` «arrastrar con ratón», con carga 14–20).
  - Repetida a las 05:51 CST sin workers: E2E completo 139 correctas + 7 omitidas, y `t13-` ×3 con 57 correctas. El arrastre con ratón de T13 falla solo con la máquina saturada: riesgo anotado para T37.
  - CA-37: E2E `t10-` (una imagen y lote, compresión, 401, 413/415, lote de 30, sin confirmación). CA-56: `## Skills` en `T10.md` y en las dos pasadas de `T10-review.md`. CA-57: `evidence/T10`.
  - `T10-review.md` copiado a la raíz; las capturas del reviewer (`evidence/T10/review/`) no se integran. Worktree retirado, rama conservada.
- **Diagnóstico del 403 de `global-setup`:** con un patrón como `t13-`, `playwright.config.ts` deduce `FO_TASK=T13` y arranca la raíz en el 5213. El `.dev.vars` de la raíz confía en el 5200 y Better Auth rechaza el origen con 403. En la raíz, las corridas filtradas llevan `FO_TASK=T00`. El «403 transitorio» de T13 (00:38) era lo mismo. Nota en MEMORY.md.
- **Cuota agotada:** 5 h al **100 %** a las 05:49 CST (62 % a las 05:47). Se restablece a las 10:09; la semanal va en 30 %. Los implementers de T07, T06 y T09 quedaron en el diálogo de cambio de modelo. No elegí nada en el diálogo y cerré las terminales. Las tres tareas quedan `bloqueada` (motivo: cuota), con su trabajo en el worktree:
  - T07: `5178eeb` (ruta SSR), `d2a9efa` (proveedores) y, sin commit, `article-view.svelte`, E2E, capturas y `demo-youtube.jpg`. Sesión Codex `01a2367c-80c5-7c21-a5e5-bebc0096e6ad`.
  - T06: `daf77ff`, `e572c93`, `9788b71`, `cb7013d` y, sin commit, marco, SEO, rutas de prueba `t06-*`, E2E y capturas. Sesión `01a23685-4322-7f12-88d7-9780ad1963bc`.
  - T09: `18da268` (borradores) y, sin commit, diálogos, `unsaved-guard.ts`, E2E y capturas. Sesión `01a2368c-56bd-7000-bfa3-ad8e3006923b`.
- Lección: seis procesos Codex a la vez gastaron el 38 % de la ventana en unos 15 minutos. Al reanudar, como mucho 3 procesos en total.

### 2026-12-02 05:38 CST (America/Mexico_City) — Revisiones de T15 y T16: cambios; T09 despachada
- **T15** (`T15-review.md`): 2 bloqueantes, confirmados en `login-form.svelte`. (1) No se mueve el foco al cambiar de fase: no hay `tick()` ni `focus()`. (2) Con 1–5 dígitos, «Verificar» está activo (solo depende de `!code`) y `submitCode()` vuelve sin decir nada. El spinner pasa de sugerencia a bloqueante: P-01 pide «botón con spinner». Encargo `dispatch/T15-implementer-cambios.md`, con mis a–d (botón de icono para mostrar la contraseña, huecos, contraste y anuncio del 429).
- **T16** (`T16-review.md`): 4 bloqueantes, confirmados en `password-form.svelte` y la ficha P-15.
  1. `session-expired` cae en el mensaje genérico.
  2. Si falla la relectura de la sesión tras el cambio, se reactiva «Guardar».
  3. Faltan el nombre y el correo, que P-15 pide en «Datos que se muestran».
  4. Los errores locales no se anuncian ni mueven el foco.
  - Encargo `dispatch/T16-implementer-cambios.md`, con medidor, ritmo, el mismo botón de icono que T15 y ancho de formulario.
- Terminales de revisión `t7x` y `t7y` cerradas.
- **T08, T09 y T18 → `lista`** (dependen de T05). Encargos de T08 y T09 escritos con `brief3.py` y base `29d2f2c`. El de T09 sigue plan §Sesión y gates para A-07 (login en una pestaña nueva y relectura al volver el foco). T18 todavía sin encargo: su alcance debe incluir `(gated)/+page.svelte` y `t03-session.e2e.ts` («Probar acceso» y el enlace «Cuenta»).
- Hueco de implementer: T09 va primero porque está en el camino crítico (prioridad del prompt maestro). Worktree `004-T09` en `feat/004-t09-dialogs` @ `29d2f2c`, verificado.

### 2026-12-02 05:36 CST (America/Mexico_City) — T05 hecha; T07 desbloqueada (CSP de Facebook); T06 retomada
- **T05 hecha.** Suite raíz 05:49 CST con `2e76da0`: instalación, lint, `@fo/web lint`, typecheck, shared 134, db 56, server 1197 + 1 omitida, web 43, deploy 117, build, `check.sh`, tokens y E2E 111 correctas + 7 omitidas, en verde. Rango integrado: `99458c0..226f83c` y `2e76da0`. CA-32: E2E `t05-` (menú y navegación por rol, gates, vista previa, migas, error y 404, axe). CA-56: `## Skills` en `T05.md` y `T05-review.md`. CA-57: `evidence/T05`. `T05-review.md` copiado a la raíz; worktree retirado, rama conservada.
- **T07, segundo bloqueo (05:31):** la prueba `@red` en móvil falla por `frame-src`: el plugin de Facebook redirige a `https://m.facebook.com`. Es el mismo proveedor, así que lo autorizo (`hc send`): solo esa línea de `vite.config.ts` y la lista esperada de `t03-csp.e2e.ts`. ADR-0026 actualizado por el coordinador. Si X u otra plataforma necesitan más orígenes, se anotan todos y se avisa al final.
- **T06:** su turno de Codex terminó a las 05:35 a medias, con el checkpoint marcado «interrumpido», sin bloqueo ni límite de cuota. Retomada con `hc send` en la misma terminal (`e572c93`, `9788b71`).
- Cuota 05:47 CST: 5 h 62 % usado (se restablece 10:09), semanal 24 % usado.

### 2026-12-02 05:30 CST (America/Mexico_City) — T15 y T16 verificadas, a revisión; T06 despachada; T10 cambios 3 entregados
- **T15** (`6ec02c8..955d4d8`) y **T16** (`81396a1..5b165a3`): en alcance. Coordinador 05:30 CST: check, lint, Vitest 43, tokens, E2E `t15- t03-` 40 y `t16- t03-` 34, capturas `--check`, build, typecheck y `check.sh` en verde.
  - Miré de T15: inicial (375), credenciales inválidas (1280), TOTP (375) y límite (375).
  - Miré de T16: errores (375), inicial (1280) y éxito (375).
  - Los defectos visuales van en los encargos de revisión. Terminales `f004-t15-rev` y `f004-t16-rev`.
- **T10 cambios 3:** `94de05e` («Imágenes» en el texto y en el E2E; capturas regeneradas). Terminal `t7w` cerrada. Ya revisada dos veces y el cambio es de texto: queda para integrar después de T05.
- **T06:** worktree `004-T06` en `feat/004-t06-public-shell` desde `2e76da0` (incluye T05), verificado. `BASE_PENDIENTE` → `2e76da0`. Hueco de implementer: T07 y T06 activos.

### 2026-12-02 05:30 CST (America/Mexico_City) — T05: ajuste de E2E entregado; integrando
- T05 cambios 2: `31fdbe5`, solo `t05-shell.e2e.ts` y su checkpoint. Esperas de 30 s tras cada navegación y medición de objetivos tras `toBeVisible`; no cambia ninguna expectativa. Terminal `t7v` cerrada. Se integra con `cherry-pick`.
- Revisión de T15 y T16 escrita (`dispatch/T15-reviewer.md` y `dispatch/T16-reviewer.md`). Incluye lo que vi en las capturas: el botón «Mostrar contraseña» desalineado, huecos reservados para errores y Turnstile, y el medidor de fortaleza de T16, que vacío parece lleno.

### 2026-12-02 05:26 CST (America/Mexico_City) — T16 entregada; T10 cambios 3 (texto) despachados
- T16: el implementer avisa «hecho»; terminal `t7r` cerrada. Pendiente la verificación propia.
- Hueco de implementer: `f004-t10-impl` con `dispatch/T10-implementer-cambios-3.md` («Medios» → «Imágenes»). `004-T10` en `feat/004-t10-uploader` @ `b35692b`, verificado.

### 2026-12-02 05:25 CST (America/Mexico_City) — Suite de T05 en la raíz: fallos de tiempo; T07 desbloqueada; T15 entregada
- **T05, suite raíz** (`99458c0..226f83c` integrados):
  - 05:22 CST: instalación, lint, typecheck, shared 134, db 56, server 1197 + 1 omitida, web 43, deploy 117, build, `check.sh` y tokens en verde. E2E: 104 correctas y 7 fallos.
  - Causa de esa primera corrida: Playwright reutilizó un servidor `dev` mío en el 5200, abierto desde las 00:38 para el diagnóstico de T13. Lo cerré.
  - Repetición 05:24 CST con servidor nuevo: 109 correctas, 7 omitidas y 2 fallos. Los dos son `t05-shell` «editor 375» (`main` no visible en 5 s tras el `goto`), con carga 14–20 por los workers.
  - Es el caso de T04 y T13 (primera compilación en Vite). Encargo `dispatch/T05-implementer-cambios-2.md`: esperas de 30 s, solo en el E2E. T05 vuelve a `en-curso`; sus commits ya integrados se quedan.
- **T07, bloqueo 05:22:** `/dev/ui` carga el catálogo con `{#await}`, así que el SSR no trae la sección y no se puede probar sin JS. Desbloqueo por `hc send`: ruta nueva solo de desarrollo `routes/dev/contenido/+page.{ts,svelte}`, con SSR, `csr = true`, 404 fuera de desarrollo y `ArticleView` con el fixture de `render.ts`. `dev/ui/+page.svelte` queda intacto.
- **T15:** el implementer avisa «hecho»; terminal `t7q` cerrada. Pendiente la verificación propia.
- **T10, cambios 2** (`b35692b`): check, lint, Vitest 39, tokens, E2E `t10-` 28 y capturas `--check` en verde. El texto nuevo dice «Búscala en Medios», pero la sección del panel se llama «Imágenes» (`shell.ts`). El error viene de mi encargo; pendiente de corregir.

### 2026-12-02 05:20 CST (America/Mexico_City) — T10 entrega cambios 2; T07 cambios despachados
- T10: el implementer avisa «hecho» (cambios 2 sobre `bc626e7`). Terminal `t7s` cerrada; pendiente de verificación propia.
- Hueco de implementer: `f004-t07-impl` con `dispatch/T07-implementer-cambios.md`; `004-T07` en `feat/004-t07-content-view` @ `fb1a573`, verificado (solo `T07-review.md` sin commit).

### 2026-12-02 05:18 CST (America/Mexico_City) — T05: cambios verificados; integrando
- T05: `043f09d..965d4ae` (5 commits), en alcance. Leí el diff:
  - `(sin-marco)/+layout.server.ts` redirige con el `step` del padre.
  - Las migas de las rutas anidadas enlazan los antecesores y dejan un solo `aria-current`.
  - `+error.svelte` muestra el `requestId` si existe y «Volver a Inicio».
  - El disparador del menú dice «Mi cuenta».
- Coordinador 05:16 CST: check, lint, Vitest 39, tokens, E2E `t05- t03-` 68 (incluye gates de la vista previa con `editor-temporal` y `admin-sin-2fa`, migas de las tres rutas y 404), capturas `--check`, build, typecheck y `check.sh` en verde. Árbol limpio, puerto cerrado. Miré error (375), inicio de editor (1280) y menú (375).
- Sin segunda pasada: arreglos acotados a los dos bloqueantes confirmados y a los dos detalles, todos con prueba (§H del prompt maestro).

### 2026-12-02 05:14 CST (America/Mexico_City) — T05 entrega cambios; T10 cambios 2 despachados
- T05: el implementer avisa «hecho» (cambios sobre `5d6d4d6`). Terminal `t7m` cerrada; pendiente de verificación propia.
- Hueco de implementer: `f004-t10-impl` con `dispatch/T10-implementer-cambios-2.md`; `004-T10` en `feat/004-t10-uploader` @ `bc626e7`, verificado.

### 2026-12-02 05:14 CST (America/Mexico_City) — Revisiones de T10 (segunda) y T07: cambios; esperan hueco de implementer
- T10, segunda pasada (`T10-review.md`): los cinco arreglos anteriores, confirmados. Un bloqueante, verificado en `uploader.svelte:170-192`: un 2xx cuyo cuerpo no pasa `mediaSchema` deja el archivo «Lista», sin `onuploaded` y fuera de las tres listas de `onbatchend`. La imagen queda guardada sin `id` para la pantalla. Encargo: `dispatch/T10-implementer-cambios-2.md` (estado propio sin reintento, lista `unconfirmed`, prueba de contrato, mock de capturas con un `MediaItem` válido).
- T07 (`T07-review.md`): dos bloqueantes además de a–f.
  1. **Activación con `csr = false`:** cierto, pero el plan (§Rutas) ya lo resuelve: `notas/[slug]` y `galeria/[slug]` llevan `csr`. Queda como contrato documentado y una prueba SSR + hidratación en `/dev/ui` con la página real, sin JS y con JS.
  2. **Proveedores:** confirmado leyendo `embed-facade.ts:32,44`. Facebook usa `post.php` también para videos. X usa un iframe directo en lugar del script de widgets que fija ADR-0020, así que no se ajusta la altura. Se pide `video.php`, widgets de X y una prueba con red real `@red`, fuera de la suite normal.
  - Encargo `dispatch/T07-implementer-cambios.md`, con a–f y la demostración desde un fixture del `render.ts` real, comprobado por Vitest.
- Terminales de revisión `t7n` y `t7p` cerradas. Los `TNN-review.md` siguen sin commit en sus worktrees.
- Hay 3 implementers activos (tope del prompt maestro), así que los cambios de T10 y T07 esperan hueco. Al integrar T31 y T33, sus encargos deben recordar `csr = true` y el montaje de `ArticleView`.

### 2026-12-02 05:10 CST (America/Mexico_City) — T15 y T16 despachadas en paralelo
- Con T07 y T10 en revisión solo T05 implementa: hay sitio para dos implementers más (tope 3). T15 y T16 dependen de T03 y T04 (hechas) y no comparten archivos con T05 ni entre sí. T06 espera: sería el cuarto implementer.
- Worktrees `004-T15` (`feat/004-t15-login`) y `004-T16` (`feat/004-t16-forced-password`) creados desde `f041e47` y verificados. `BASE_PENDIENTE` → `f041e47` en los dos encargos.
- Riesgo anotado: `t02-tooling` y `t03-session` usan `/admin/login` y `/admin/cuenta/contrasena` (redirecciones y el doble de Turnstile); los encargos piden la suite E2E completa al final.

### 2026-12-02 05:09 CST (America/Mexico_City) — Reanudación tras la cuota: despacho de T05 (cambios), T07 (revisión) y T10 (segunda revisión)
- Cuota en vivo 05:08 CST: 5 h 0 % usado (se restablece 10:08), semanal 14 % usado; es la misma cuenta que a las 00:07 (13 % a las 00:41). `config.toml`: `gpt-6.1-terra`, `medium`.
- Worktrees verificados: `004-T05` en `feat/004-t05-admin-shell` @ `5d6d4d6`, `004-T07` en `feat/004-t07-content-view` @ `fb1a573`, `004-T10` en `feat/004-t10-uploader` @ `bc626e7`; solo los `TNN-review.md` sin commit en T05 y T10.
- T05 → `en-curso` con `dispatch/T05-implementer-cambios.md`; T07 → revisión con `dispatch/T07-reviewer.md`; T10 → segunda revisión con `dispatch/T10-reviewer-2.md`.

### 2026-12-02 01:04 CST (America/Mexico_City) — T10: cambios 1 verificados; segunda revisión escrita. Pausa por cuota
- `14e58b4`, `cb08049`, `bc626e7`: en alcance. Coordinador 01:04 CST: check, lint, Vitest 39, tokens, E2E `t10-` 26, capturas `--check` (24), build, typecheck y `check.sh` verdes; árbol limpio y puerto cerrado. Leí el componente: modo de una imagen, `onbatchend`, `onfailure`, `onsessionexpired`, nombre original con extensión del formato, fondo del JPEG, URL de objeto revocada, `ui/progress`. Miré arrastrando (375), fin de lote (1280) y subiendo (375).
- **Pausa por cuota** hasta 05:07 CST (5 h ~85 % usado a las 00:41; T10 consumió el resto). No hay procesos de Codex abiertos.

### 2026-12-02 00:48 CST (America/Mexico_City) — T07 entregada; revisión escrita, sin despachar por cuota
- T07: `4bf8970`, `fb1a573`, en alcance. Coordinador 00:47 CST: check, lint, Vitest 39, tokens, E2E `t07-` 6, capturas `--check`, build, typecheck y `check.sh` verdes; árbol limpio, puerto cerrado. El HTML de fachada coincide en estructura con `render.ts`. Miré lectura y fachadas (375 y 1280): defectos de diseño a–f en `dispatch/T07-reviewer.md`. Revisión no despachada (cuota).

### 2026-12-02 00:45 CST (America/Mexico_City) — T13 hecha; T05 con cambios; pausa de despachos por cuota
- T13: `cherry-pick 010e34b..feat/004-t13-reorder` → `e4bb93c`. Suite raíz: completa a las 00:34 CST (ver arriba) y, con este commit (solo E2E), a las 00:44 CST lint, `@fo/web lint`, typecheck, web 43, `check.sh`, tokens y E2E completo 71 correctas y 7 omitidas. Rango integrado: `35c9a4b..c795126` y `e4bb93c`. CA-40: E2E `t13-` (ratón, táctil, teclado, anuncio, orden completo). CA-56: `## Skills` en `T13.md` y en las dos pasadas de `T13-review.md`. CA-57: `evidence/T13`. Worktree retirado; rama conservada.
- T05: verificación propia 00:41 CST: check, lint, Vitest 39, tokens, E2E `t05- t03-` 56, capturas `--check` verdes. `T05-review.md`: 2 bloqueantes confirmados leyendo el código (vista previa fuera de `(gated)` sin `nextStep`; migas que marcan el antecesor como actual). Miré «Sin permiso» (1280) y el error (375): faltan volver a Inicio y el request-id, y el menú dice «Cuenta editor». Encargo: `dispatch/T05-implementer-cambios.md`. Capturas del reviewer borradas.
- **Pausa por cuota:** lectura 00:41 CST: 5 h **85 % usado** (se restablece 05:07), semanal 13 %. T07 y T10 siguen trabajando; no se abre nada más.

### 2026-12-02 00:38 CST (America/Mexico_City) — T13: E2E de la raíz diagnosticado; cambios 4
- Sonda (temporal, borrada) contra el servidor de la raíz: `#t13-list` aparece entre 3 y 6 s después del `goto` a `/dev/ui`; el `beforeEach` de `t13-reorder` espera 5 s (T04 usa 30 s). Con T03 integrado la página es más pesada. No es un defecto del componente.
- El 403 de `global-setup` fue transitorio: el inicio de sesión respondía normal (401 con credenciales falsas) un minuto después.
- Los commits de T13 ya integrados se quedan en la rama: el arreglo llega como un commit más. T13 vuelve a `cambios` hasta entonces.

### 2026-12-02 00:37 CST (America/Mexico_City) — T05 entregada; a revisión. T13 integrándose: E2E de la raíz en rojo
- T05: `8dcf34c..5d6d4d6` (7 commits), en alcance (más `(gated)/+page.svelte` y `t03-session.e2e.ts`, autorizados). Pendiente de verificación propia y revisión.
- T13: `cherry-pick 4a3ee4e..feat/004-t13-reorder` → `35c9a4b..c795126` (7 commits, sin conflictos). Suite raíz 00:34 CST: instalación, lint, typecheck, shared, db, server 1197 + 1 omitida, web 43, deploy 117, build, `check.sh`, tokens y capturas verdes; **E2E 69 + 2 fallos**, repetido dos veces: la primera prueba de `t13-reorder` no ve `#t13-list` en 5 s en la raíz (sí pasa en el worktree, sin T03). Un tercer intento falló antes, en `global-setup`: inicio de sesión del admin con 403. En diagnóstico; T13 no se marca `hecha`.
- Cuota 00:37 CST: 5 h 25 % disponible (se restablece 05:07), semanal 88 %.

### 2026-12-02 00:29 CST (America/Mexico_City) — T10: revisión pide cambios
- `T10-review.md`: 3 bloqueantes (sin modo de una imagen, 401 sin salida al consumidor, nombre original perdido) y 2 sugerencias, confirmados leyendo el código (`originalName` = `image.name` en el servicio). El fondo del JPEG de respaldo pasa a bloqueante (un PNG transparente queda en negro). Con los a–f, un solo encargo: `dispatch/T10-implementer-cambios.md`.
- El archivo de la revisión perdió el código entre comillas invertidas (sustitución del shell al escribirlo); los hallazgos se entienden y el encargo los cita completos.

### 2026-12-02 00:28 CST (America/Mexico_City) — T07: bloqueo resuelto (el encargo contradecía S-44)
- Error del coordinador en `dispatch/T07-implementer.md`: pedía «nada se pide a terceros antes del clic» sin la excepción S-44 (miniatura de `i.ytimg.com`, que emite `render.ts`). Aclarado al worker: vale S-44; no se toca `packages/server`. Lo que no puede cargarse antes del clic son iframes y scripts.

### 2026-12-02 00:24 CST (America/Mexico_City) — despacho de T07
- Worktree T07 verificado: rama `feat/004-t07-content-view`, HEAD = base `22792cd`, árbol limpio, documentos presentes, puerto 5207 libre. Alcance (`lib/content/**`, `ui-text/content.ts`) sin cruce con T05, T10 ni T13. Tercer implementer activo (T05, T13, T07).

### 2026-12-02 00:24 CST (America/Mexico_City) — T10 entregada; a revisión
- `204dff5`, `c81053a`, `3cedd30`: en alcance. Coordinador 00:24 CST: check, lint, Vitest 39, tokens, E2E `t10-` 22, capturas `--check`, build, typecheck y `check.sh` verdes; árbol limpio y puerto cerrado. Contrato de subida contrastado con `mediaUploadSchema`: coincide. Miré subiendo, cola y error 413: defectos a–f en el encargo del reviewer.

### 2026-12-02 00:20 CST (America/Mexico_City) — T13: segunda revisión pide un cambio
- `T13-review.md` §Segunda pasada: los 5 bloqueantes y los a–e resueltos; 1 bloqueante nuevo (el guardado recupera el foco aunque la persona lo haya movido), confirmado leyendo `focusOrder` (sin condición). La sugerencia del ejemplo (`save` no actualiza `items`) se acepta. Encargo: `dispatch/T13-implementer-cambios-3.md`.
- El reviewer dejó capturas en `evidence/` en la raíz del worktree (ruta equivocada, sin commit): borradas.

### 2026-12-02 00:17 CST (America/Mexico_City) — T05 avisa bloqueo: aserción de T03 y página provisional
- Bloqueo real: `t03-session.e2e.ts:204` fija la máscara `x-sveltekit-invalidated` `0001`; con el layout del panel pasa a `00001` sin recargar la sesión. Se autoriza cambiar la aserción a «el layout de sesión no se recarga» (posición de `(session)` en la máscara, no su longitud).
- Alcance de T05 ampliado a `apps/web/src/routes/admin/(session)/(panel)/(gated)/+page.svelte` (provisional; nadie lo toca hasta T18): separar las dos acciones de prueba sin quitarlas.
- Sin commits todavía en T05: se le pide trabajar por bloques con commit. Instrucción enviada por `hc send` (sin diálogo abierto; cuota 00:13 CST: 5 h 83 %).

### 2026-12-02 00:16 CST (America/Mexico_City) — T13: cambios 2 verificados; segunda revisión
- `5211e14`, en alcance. Coordinador 00:16 CST: check, lint, Vitest 26, tokens, E2E `t13-` 19 (5 omitidas por dispositivo), capturas `--check`, typecheck y `check.sh` verdes; árbol limpio. Miré botones en móvil, guardando y rejilla: separación correcta, el aviso de guardado ya no desplaza las filas, textos de demostración en `ui-text`.

### 2026-12-02 00:07 CST (America/Mexico_City) — reanudación: cuota restablecida; despacho de T13 (cambios 2), T05 y T10
- Lectura en vivo 00:07 CST (2026-12-02): 5 h 0 % usado (se restablece 05:07) y semanal 0 % (2026-12-09 00:07). La cuenta no es la de las 09:33 del día anterior. `config.toml`: `gpt-6.1-terra`, `medium`.
- Conciliado: raíz limpia en `673a93b`; T13 en `9ea13bc` (solo `T13-review.md`); sin terminales `f004-*` ni servidores en 5205/5210/5213.
- Worktrees T05 y T10 verificados: rama correcta, HEAD = base `673a93b`, árbol limpio, documentos presentes. Alcances sin cruce entre las tres: T05 `admin/(session)/(panel)/**`, shell y `t03-session.e2e.ts`; T10 `admin/media/**`; T13 `admin/reorder/**`. Tope de 3 implementers.

### 2026-12-01 12:13 CST (America/Mexico_City) — T03 hecha
- `eeb38db` en alcance; diff leído por el coordinador. `cherry-pick 4a3ee4e..feat/004-t03-session` → `d63676f..e7ba804` (13 commits, sin conflictos).
- Suite integrada verde 12:13 CST en la raíz: instalación congelada, lint, `@fo/web lint`, typecheck, shared 134, db 56, server 1197 + 1 omitida preexistente, web 39, deploy 117, build, `check.sh`, `check-tokens`, capturas T03 `--check`, E2E completo en 5200 (52 correctas, 2 omitidas de preview) y `t03-` contra el build en 5400 (9 correctas).
- CA-29: `index.test.ts`, `loader.test.ts`, `turnstile.test.ts`. CA-30: `t03-session.e2e.ts`. CA-53: `t03-csp.e2e.ts` en desarrollo y build, con lista exacta de orígenes (embeds y Turnstile reales se prueban en T07, T15 y T37). CA-56: `## Skills` en `T03.md` y `T03-review.md`. CA-57: `evidence/T03` (16 capturas).
- **Revisión:** una pasada independiente sobre `9a99d34` (6 bloqueantes: 5 resueltos, 1 descartado). Los cambios posteriores los verificó el coordinador, **sin segunda pasada**: la cuota de esta cuenta no da para ella. Riesgo anotado para T37, que repasa CSP y sesión.
- ADR-0036 escrito (`supuesto`), nota en ADR-0026 e índice. Pasan a `lista`: T05, T06, T07, T10, T15 y T16. Cuota 12:08 CST: 5 h 74 % y semanal 5 % disponibles.

### 2026-12-01 12:06 CST (America/Mexico_City) — T03: cierre verificado; retoque mínimo
- `5cf0294`, `816b031`, `5d28bc9`: en alcance. Coordinador 12:00–12:05 CST: check, lint, Vitest 39, tokens, E2E completo dos veces (52 cada una), capturas `--check` (16), `pnpm test` (shared 134, db 56, server 1197 + 1 omitida preexistente, deploy 117), build, preview 9 (CSP sin violaciones), typecheck y `check.sh` verdes; árbol limpio y puertos cerrados. Leí el diff completo y miré sesión no leída, avisos, error y carga.
- Los 5 hallazgos confirmados y los a–g están resueltos. Queda: `www.youtube.com` en `frame-src` (fuera de ADR-0026) y un texto en el componente.
- **Para T18:** su página sustituye la provisional con «Probar acceso» y el enlace «Cuenta», que usan tres pruebas de `t03-session.e2e.ts`; su encargo debe incluir ese archivo en el alcance.
- El cierre consumió 1 % semanal (queda 6 %).

### 2026-12-01 11:42 CST (America/Mexico_City) — reanudación: excepción de cuota solo para cerrar T03
- Conciliado: raíz limpia en `7a57f7b`; T03 en `40b0f3b` con 21 archivos sin commit; T13 en `9ea13bc`; sin terminales `f004-*` ni servidores. `config.toml`: `gpt-6.1-terra`, `medium`.
- Codex usa **otra cuenta** desde las 11:21 CST (cambio ajeno al coordinador). Lectura en vivo 11:22 CST: 5 h 12 % usado (13:56), semanal **93 % usado** (2026-12-05 12:28). Bajo el umbral de ~15 %.
- **Decisión del usuario (AskUserQuestion, antes de las 11:42 CST):** «Solo cerrar T03 ahora». Excepción puntual a la regla del 15 %; T13 y las revisiones esperan.

### 2026-12-01 11:12 CST (America/Mexico_City) — T03 cortada por cuota; cierre escrito
- Cita (11:08 CST): «You've hit your usage limit… try again at 2:33 PM», con el diálogo de cambio a `gpt-6-luna` abierto. No se envió nada: terminal `t75` cerrada; sesión `01a23282-3b91-75d2-8e10-f76566e4cb71` (no se retoma). `~/.codex/config.toml` sigue en `gpt-6.1-terra`, `medium`.
- T03: `d98eb8e`, `40b0f3b` y trabajo sin commit. Coordinador 11:11 CST sobre ese árbol: check, lint, Vitest 34, tokens, `test:deploy` 117 y build verdes; E2E completo 46 + 2 fallos; preview 8 + 1 fallo.
- Diagnóstico (sonda temporal, borrada): la violación del build es `eval` de Zod 4 en el cliente; el E2E del 403 falla por la reoptimización de Vite. Cierre en `dispatch/T03-implementer-cambios-2.md`, con cuatro huecos de contrato. Alcance ampliado a `hooks.client.ts` (nadie más lo toca).

### 2026-12-01 11:02 CST (America/Mexico_City) — T13: cambios 1 verificados; retoque escrito; pausa de despachos por cuota
- `87c0873`, `9f63350`, `9ea13bc`: en alcance. Coordinador 11:01 CST: check, lint, Vitest 24, tokens, E2E `t13-` 19 (5 omitidas por dispositivo), capturas `--check` (14), build, typecheck y `check.sh` verdes; árbol limpio y puerto cerrado. Leí el componente: los 5 hallazgos y los a–e están. Miré levantado, rejilla, error, guardando, lista y botones.
- Quedan: filas sin separación con los botones, la lista se desplaza al guardar, textos de demostración fuera de `ui-text`, pocos casos unitarios. Encargo escrito: `dispatch/T13-implementer-cambios-2.md`.
- **Pausa por cuota.** Citas: «5h 11% left» (10:59) y «5h 8% left» (11:01 CST). Se restablece 14:33 CST; semanal ~70 % disponible sin confirmar. T03 sigue viva y no se le envía nada.

### 2026-12-01 10:48 CST (America/Mexico_City) — T03: revisión pide cambios
- `T03-review.md`: 6 bloqueantes. 1–4 confirmados leyendo el código; 5 reproducido (`t02-tooling` falla en ambos tamaños por la CSP pública). **Descartado el 6:** el PIN de Bits UI no está en `ui/` ni en el plan, y los demás `<style>` de componentes se compilan a CSS externo; se pide comprobar el build. Con los a–g, un solo encargo. Alcance ampliado a `t02-tooling.e2e.ts` y `e2e/fixtures/**` (ninguna tarea activa los toca).
- Para T15 y T17: no usar el PIN de Bits UI (inyecta `<style>` que la CSP bloquea).
- Cuota 10:47 CST: 5 h 32 % disponible (se restablece 14:33 CST).

### 2026-12-01 10:44 CST (America/Mexico_City) — T03 entregada; a revisión
- `8983a4f..9a99d34` (7 commits), en alcance. Coordinador 10:43 CST: check, lint, Vitest 30, tokens, E2E `t03-` 18, `@csp` 2 (con `FO_TASK=T03`: sin esa variable apunta al puerto de la raíz y falla), capturas `--check`, `pnpm test` (shared 134, db 56, server 1197 + 1 omitida preexistente, deploy 117), build, typecheck y `check.sh` verdes; árbol limpio y puertos cerrados.
- Miré listo, error y aviso (375 y 1280). Defectos a–g en el encargo del reviewer. Cuota 10:38 CST: 5 h 43 % y semanal 77 % disponibles.

### 2026-12-01 10:36 CST (America/Mexico_City) — T13: revisión pide cambios
- `T13-review.md`: 5 bloqueantes, confirmados leyendo el código (no reproducidos en vivo). El 3 es menos grave de lo descrito: la librería oculta la sombra (`visibility: hidden`), pero el snippet sí recibe el id ficticio. Con los a–e, un solo encargo: `dispatch/T13-implementer-cambios.md`. Capturas del reviewer borradas (sin commit).
- T03 sigue `working`: 5 commits, E2E y suite parcial verdes según su checkpoint. Cuota 10:36 CST: 5 h 48 % y semanal 78 % disponibles.

### 2026-12-01 10:33 CST (America/Mexico_City) — T13 entregada; a revisión
- `a233410`, `c8e8834`: en alcance. Coordinador 10:33 CST: check, lint, Vitest 22, tokens, E2E `t13-` 6 (2 omitidas por dispositivo), capturas `--check`, build, typecheck y `check.sh` verdes; árbol limpio y puerto cerrado. Miré lista, rejilla y levantado: funcional, con cinco defectos (a–e). Sin pruebas Vitest propias.
- Cuota 10:30 CST: 5 h 59 % y semanal 79 % disponibles.

### 2026-12-01 10:20 CST (America/Mexico_City) — despacho de T03 y T13
- Worktrees verificados: ramas correctas, HEAD = base `4a3ee4e`, árbol limpio, documentos y skills presentes, puertos 5203/5213 libres. Alcances sin cruce. Worktree T04 retirado (rama conservada). Cuota 10:15 CST: 5 h 77 % y semanal 82 % disponibles.

### 2026-12-01 10:19 CST (America/Mexico_City) — T04 hecha
- `042f5a3` en alcance (solo la prueba y el checkpoint). `cherry-pick cffe32e..feat/004-t04-dev-ui` → `a65a122..079d8ce` (10 commits, sin conflictos).
- Suite integrada verde 10:19 CST en la raíz: instalación congelada, lint, `@fo/web lint`, typecheck, shared 134, db 56, server 1197 + 1 omitida preexistente, web 22, deploy 117, build, `check.sh`, `check-tokens`, capturas T04 `--check` y E2E completo en 5200 (24 correctas, 2 omitidas de preview).
- CA-31: E2E `t04-` (axe, teclado, objetivos, 375 y 1280), 28 capturas y 404 en preview (10:06 CST en el worktree; `042f5a3` no toca `src`). CA-56: `## Skills` en `T04.md` (restaurada literal desde `ee7f324`: el último commit del worker la perdió) y en las dos pasadas de `T04-review.md`. CA-57: `evidence/T04`.
- Revisión independiente: dos pasadas. El único bloqueante de la segunda era de la prueba; su corrección la verificó el coordinador.

### 2026-12-01 10:10 CST (America/Mexico_City) — T04: segunda revisión, un bloqueante de prueba; cambios 6
- `T04-review.md` §Segunda pasada: 5 de los 6 bloqueantes previos resueltos o descartados; el de objetivos, parcial. Confirmado leyendo `expectTargets` (omite lo que está fuera de la pantalla). Medición propia 10:10 CST con desplazamiento (sonda temporal, borrada): 99 controles a 375 y 1280, todos ≥ 44 px (tolerancia 1 px). Solo se corrige la prueba; no hace falta tercera pasada. Capturas del reviewer borradas (sin commit).

### 2026-12-01 10:06 CST (America/Mexico_City) — T04: cambios 5 verificados; segunda revisión despachada
- `49fb3c3`, `ee7f324`: en alcance. Coordinador 10:06 CST: check, Vitest 22, tokens, E2E `t04-` 16 (con desborde y posición del selector a 375), capturas `--check`, build, preview 404, lint, typecheck y `check.sh` verdes; árbol limpio y puertos cerrados. Miré campos a 375 y 1280: los puntos de cambios 4 y 5 están.

### 2026-12-01 09:58 CST (America/Mexico_City) — T04: bloqueo diagnosticado; cambios 5 despachados
- `49fb3c3`: puntos 1 y 2 de cambios 4 correctos por diff y E2E propio; el worker se declaró bloqueado por el selector móvil. Reproducido 2 veces (13/14). Causa medida por el coordinador (sonda temporal, borrada): el mismo commit desborda 29 px a 375 (`ml-touch-target` en ayuda/error); el bloqueo de scroll lo toma por barra y recoloca la página. No es `ui/select`: no se amplía el alcance.
- El checkpoint del worker perdió la tabla `## Skills`: se pide devolverla. Cuota 09:54 CST: 5 h 86 % y semanal 83 % disponibles.

### 2026-12-01 09:43 CST (America/Mexico_City) — T04: cambios 3 verificados; retoque (cambios 4) despachado
- `8178c98`, en alcance. Coordinador 09:43 CST: instalación congelada, check, Vitest 22, tokens, E2E `t04-` 12, capturas `--check`, build, preview 404, lint, typecheck y `check.sh` verdes; árbol limpio y puertos cerrados. Miré campos y controles (375 y 1280), estados, hoja y menú (375).
- Quedan: leyenda del radio con peso distinto (punto 5), fecha con peso de botón y la etiqueta repetida como marcador, solo lectura sin foco, interruptor pegado a su etiqueta. Alcance ampliado a `ui/{field,switch}/**` (ninguna tarea activa los toca). Después, revisión independiente del delta `2b42f31..HEAD`, antes de integrar.
- El despacho salió segundos antes de este registro: el script del checkpoint falló y no detuvo el lanzamiento.

### 2026-12-01 09:33 CST (America/Mexico_City) — reanudación: cuota restablecida; despacho de T04 (cambios 3)
- Conciliado: raíz limpia en `463d38e`; worktree T04 en `feat/004-t04-dev-ui` @ `d47c039` (solo `T04-review.md` sin commit, esperado); sin terminales `f004-*` ni servidores 52xx/54xx; ningún otro coordinador vivo en Concord. `~/.codex/config.toml`: `gpt-6.1-terra`, `medium`.
- Codex nuevo, sin retomar `01a22fe9…`. Único despacho posible: todas las pendientes dependen de T04 o T03.

### 2026-11-30 23:46 CST (America/Mexico_City) — pausa por cuota de 5 h; envío que cambió el modelo de una sesión
- Error del coordinador: el `hc send` de las 23:45 (cierre de T04) llegó con un diálogo de Codex abierto por el límite; el `Enter` aceptó cambiar esa sesión a `gpt-6-luna` (`thread_settings_applied` 23:45:34) y el encargo se perdió (`started: false`). Solo afectó a la sesión `01a22fe9…`: `~/.codex/config.toml` sigue en `gpt-6.1-terra`, `medium`. Ningún trabajo se hizo con Luna. Terminal cerrada con el árbol limpio; la sesión no se retoma.
- El cierre de T04 quedó por escrito (`dispatch/T04-implementer-cambios-3.md`). T04 sigue en `cambios`: no se marca `hecha` con CA-31 incompleto en `date-picker`.

### 2026-11-30 23:45 CST (America/Mexico_City) — T04: cambios 2 verificados; falta `date-picker`
- `43594a7`, `97a1e8b`, `d47c039`: en alcance. Coordinador 23:44 CST: check, Vitest 19, tokens, E2E `t04-` 12, capturas `--check` (28, calidad 70, ≤ 160 KB), build, preview 404, lint, typecheck y `check.sh` verdes. Miré las 28 capturas: los 14 puntos están.
- Hueco de T01 declarado por el worker: `ui/date-picker` sin error, deshabilitado ni solo lectura; esas muestras se ven normales y CA-31 pide todos los estados. Alcance ampliado a `ui/date-picker/**` y retoque por `hc send`.

### 2026-11-30 23:27 CST (America/Mexico_City) — T04: parada sin bloqueo; reenviada por bloques
- El worker avisó «bloqueado» con 2 de 14 puntos y «Bloqueo: ninguno» en su checkpoint (segunda vez; también en «medium»). Sin cita de límite: 5 h 45 % disponible, semanal 91 %. Se le pidió seguir en tres bloques con commit, en la misma sesión.

### 2026-11-30 23:25 CST (America/Mexico_City) — T04: revisión pide cambios
- `T04-review.md`: 6 bloqueantes y 2 sugerencias. Confirmados leyendo el código y `DESIGN.md` (líneas 317 y 381: tablas a tarjetas en móvil): select sin ligar, tabla móvil, nivel de encabezado, prueba de objetivos, nombres en inglés y prueba de encabezado. **Descartados:** texto nativo de `type=file` (idioma del navegador; las pantallas usan el cargador de T10) y prueba aislada de `csr` (la cubre T03). Más los defectos a–i del coordinador: un solo encargo, `dispatch/T04-implementer-cambios-2.md`. Alcance ampliado a 8 carpetas de `ui/**` (plan §Propiedad, opción 1). Capturas del reviewer borradas (sin commit, en su `review/`).
- El filtro `test:e2e tNN` coincide con la ruta `004-TNN` del worktree y corre todas las pruebas: la VB pasa a `tNN-` (tablero y encargo de T03).

### 2026-11-30 23:21 CST (America/Mexico_City) — T04: cambios 1 verificados; a revisión
- `a74cbf1`, `2b42f31`: en alcance. Coordinador 23:20 CST: check, Vitest 16, tokens, E2E t04 12 (2 omitidas), capturas `--check`, build, preview 6 (404), lint, typecheck, `check.sh` verdes; árbol limpio y puertos cerrados. Nada de producción importa `ui-text/devui`.
- Miré las 14 capturas (catálogo por tramos, 375 y 1280): los 11 puntos están, con 9 defectos (a–i en `dispatch/T04-reviewer.md`), varios de `ui/**` (T01).

### 2026-11-30 23:01 CST (America/Mexico_City) — T38 hecha
- Revisión independiente: aprobado, sin hallazgos. `cherry-pick a665cf5..feat/004-t38-web-lint` → `d880318..26705ae`. Suite integrada verde 23:01 CST: instalación congelada, lint, `@fo/web lint`, typecheck, shared 134, db 56, server 1197 + 1 omitida preexistente, web 11, deploy 117, build, `check.sh`, `check-tokens` y E2E en 5200 (8 correctas, 2 omitidas).
- T04 parte de `cffe32e`, sin T38: en su worktree se sigue usando `pnpm lint`; `@fo/web lint` se comprueba al integrar.

### 2026-11-30 22:56 CST (America/Mexico_City) — T38 verificada y a revisión; T04 retomada tras parar sin bloqueo
- T38 `a8a928d`, `b82bcd5`: solo `apps/web/package.json` (script `lint`) y su checkpoint; lockfile sin cambios. Coordinador: `@fo/web lint` y `pnpm lint` verdes, y falla con un archivo mal formateado (revertido).
- T04 volvió a avisar «bloqueado» con 1 de 11 puntos hechos y sin bloqueo real. Se le pidió continuar en dos bloques con commit. `~/.codex/config.toml` pasó a `model_reasoning_effort = "low"` a las 22:48 (no lo cambió el coordinador; no se toca).

### 2026-11-30 22:53 CST (America/Mexico_City) — T04 «bloqueada» y con cambios; T38 (`fix`) despachada
- T04 se declaró bloqueada por `pnpm --filter @fo/web lint`. Reproducido: defecto de T01 (Prettier dentro de `apps/web` no lee el `.prettierignore` de la raíz). Va en T38, serial y sin archivos en común con T04; en T04 vale `pnpm lint`, que pasa.
- `469c194` revisado (código y 12 capturas): visualmente correcto, pero incompleto para CA-31 (4 de 15 estilos tipográficos, sin controles salvo `input`, sin componentes base salvo el badge, producción importando `devuiText`, diálogo y hoja cortados en `fullPage`, `movimiento-reducido` idéntica a `dialogo`). Encargo `dispatch/T04-implementer-cambios.md`, 11 puntos. Alcance ampliado a `common.ts` y `e2e/fixtures/shots.ts`.

### 2026-11-30 22:49 CST (America/Mexico_City) — reanudación: T04 viva, sin recuperación
- `f004-t04-impl` (`t6p`, sesión `01a22fe9-b23d-73b0-a8cb-25c2dfbcf88a`) en `working`; worktree con trabajo sin commit propio de la tarea, checkpoint al día y 5204 abierto por el worker. No se reenvía nada. Encargo de T03 preparado (borrador, sin base).

### 2026-11-30 22:42 CST (America/Mexico_City) — cuota restablecida; despacho de T04
- Conciliado: nada abierto. Cuota en vivo 0 % y 0 % (la ventana semanal se restableció antes de lo previsto). Worktree verificado: rama `feat/004-t04-dev-ui`, HEAD = `cffe32e`, árbol limpio, documentos y skills presentes.
- Camino crítico actualizado en `tasks.md` y `prompt-maestro.md` (T04 antes de T03; 28 puntos).

### 2026-11-30 22:15 CST (America/Mexico_City) — reanudación sin despachos: la cuota no cambió
- Conciliado: raíz limpia en `b251f14`, sin worktrees, terminales `f004-*` ni servidores de la 004. Lectura en vivo con `codex app-server` (`account/rateLimits/read`): 5 h 95 %, semanal 91 %, sin créditos.
- **Orden corregido:** la evidencia de T03 es `/dev/ui#t03` y la página es de T04 (el plan P-3 los daba por independientes). T03 depende ahora de T04 y pasa a `pendiente`; T04 sigue `lista`. Encargo de T04 preparado (borrador, sin base).
- **Error del coordinador:** al abrir Codex para `/status`, apareció el aviso de actualización y el `Enter` de `hc send` lo aceptó; se cerró la terminal durante la descarga de 0.172.0. Comprobado: sigue activa la 0.169.0 (`current` sin cambios, releases 0.167.1 y 0.169.0), `install.lock` libre. No se actualizó nada.

### 2026-11-30 22:05 CST (America/Mexico_City) — T02 hecha; pausa por cuota semanal de Codex
- `cherry-pick 9993f92..feat/004-t02-tooling` → `0285d25..2329c50` (9 commits, sin conflictos). Suite integrada verde 22:04 CST: instalación congelada, lint, typecheck, shared 134, db 56, server 1197 + 1 omitida preexistente, web 11, deploy 117, build, `check.sh`, `check-tokens`. Raíz 22:05 CST: `dev-env.sh T00` (sin `--reset`) y `test:e2e` sin filtro en 5200: 8 correctas, 2 omitidas (solo preview), sin tocar evidencia; `screenshots.sh T02 --check` correcto.
- CA-28: lo anterior, más `dev-env.sh T02 --reset` ×2 sin duplicados, preview 5 correctas, `lighthouse.sh T02` del implementer (categorías 100 en la `/` provisional) y `bundle-budget.mjs` (mide y falla por límite 0 en `/`: esperado hasta T03/T06).
- Retoque `61a08d7` verificado por el coordinador. La revisión independiente fue sobre `5b3fabd`; los cambios posteriores los verificó el coordinador, sin segunda pasada del reviewer.
- T03 y T04 quedan `lista`. No se despachan: cuota semanal por debajo del umbral.

### 2026-11-30 21:51 CST (America/Mexico_City) — T02: cambios 1 verificados; un retoque
- `644568e`, `3b7b6f3`, `7c50f6f`, `17b9c64`, en alcance. Coordinador 21:50 CST desde `--reset`: mismos conteos al repetir, 21 fechas de publicación y 14 de evento distintas, título largo publicado, 1 destacada; Vitest 11, E2E 8 (2 solo preview), preview 5 con imagen 200 y `.dev.vars` restaurado, `budget.test` 4, lint, typecheck, `check.sh` verdes. Interrupción real con `FO_SEED_INTERRUPT=album` y reanudación correctas (álbum publicado con foto). `bundle-budget.mjs` mide 35273 bytes en `/` y falla por límite 0: esperado hasta T03/T06.
- La API exige portada para publicar (`PUBLISH_REQUIREMENTS`): la nota sin portada queda en borrador. Se acepta.
- Retoque por `hc send` al mismo worker: concordancia en los textos de la semilla y puerto 5402 fijo en `t02-tooling.e2e.ts`.

### 2026-11-30 21:21 CST (America/Mexico_City) — T02: revisión pide cambios
- `T02-review.md`: 6 bloqueantes y 1 sugerencia. El coordinador los confirmó leyendo el código (semilla que omite lo existente, rama de 2FA, `csr` y regex del presupuesto, doble de Turnstile, comparación con `undefined`, modo de `writeFile`); no se reprodujeron las interrupciones en vivo. Ninguno descartado. Con los 5 del coordinador, un solo encargo: `dispatch/T02-implementer-cambios.md`. Terminal `f004-t02-rev` cerrada.

### 2026-11-30 21:19 CST (America/Mexico_City) — T02 entregada y verificada; a revisión
- `fc4ffa6`, `4542395`, `5b3fabd`: 30 archivos, todos en alcance (`evidence/T02/lighthouse.json` incluido). Coordinador 21:20 CST: `dev-env.sh T02 --reset` y repetición con los mismos conteos (5 usuarios, 30 notas, 14 álbumes, 60 medios, 10 redes), sin secretos en la salida, 0600; Vitest 11, `test:e2e t02` 6, capturas y `--check`, lint, typecheck verdes; árbol limpio; puertos cerrados. Capturas 375/1280: la `/` provisional, solo prueban el script.
- Defectos confirmados leyendo el código (van en `dispatch/T02-reviewer.md`): medios con puerto equivocado en preview, `shots` dentro de `test:e2e`, calidad y tamaño de capturas, semilla poco realista, IP repetidas.
- Terminal `f004-t02-impl` cerrada con el árbol limpio; sesión de Codex recuperable con `scripts/sdd/codex-session.sh`.

### 2026-11-30 20:46 CST (America/Mexico_City) — despacho de T02
- Worktree verificado: rama `feat/004-t02-tooling`, HEAD = base `9993f92`, árbol limpio, documentos presentes, puertos 5202/5402 libres. Único implementer activo (T02 bloquea a todas las demás).

### 2026-11-30 20:45 CST (America/Mexico_City) — T01 hecha
- `cherry-pick 9236c91..feat/004-t01-tokens` → `13cbd77..6a0a4f5` (16 commits, sin conflictos). Suite integrada verde 20:45 CST en la raíz: instalación congelada, lint (con check-tokens), typecheck, shared 134, db 56, server 1197 + 1 omitida preexistente, web 8, deploy 117, build, autoprueba de tokens, auditoría y `check.sh`.
- CA-27 y CA-43: la suite anterior. CA-56: `## Skills` en `T01.md` y `T01-review.md`.
- Cambios 4 (`afbfd19`, `9a21ee6`) verificados por el coordinador en Chrome 375 y 1280 (ruta temporal, borrada): cierre del toast a la derecha y en español, archivo centrado, botones de mes etiquetados. Los 2 bloqueantes de la revisión están resueltos: pruebas de `cn` verdes y popover del calendario de 340px sin desborde.
- Hubo una sola revisión independiente (sobre `1d033ac`, veredicto «cambios»); los deltas posteriores los verificó el coordinador (diff, suite y navegador), sin segunda pasada del reviewer. axe y el catálogo completo llegan con T04.

### 2026-11-30 20:32 CST (America/Mexico_City) — T01: cambios 3 verificados; quedan tres puntos cortos
- `00d111b`: diff solo en alcance. Verificación de la tarjeta (sin `pnpm test`) verde corrida por el coordinador 20:30 CST. Chrome en 375 y 1280, ruta temporal en 5201 (borrada): switch 44×24 con círculo de 20px a 2px en ambos estados y sin encogerse, pies de diálogo, pestañas sin sombra, date-picker 44px, `readonly` hundido y `disabled`/archivo no, acción del toast con foco doble.
- Pendiente (`dispatch/T01-implementer-cambios-4.md`): textos escritos en `date-picker` y `aria-label` en inglés, botón de cerrar del toast a la izquierda, `type=file` sin centrar.
- `.impeccable/config.json` (`9cb526e`) no está literal en el alcance: se acepta, porque la tarjeta ya lo exceptúa en `.gitignore` y solo declara los respaldos métricos. Ninguna tarea activa lo toca.

### 2026-11-30 20:23 CST (America/Mexico_City) — reanudación en t6g y despacho de T01 (cambios 3)
- `t67` (`claude-code:f4b1a2b1`) seguía vivo: su espera de las 16:07 se atrasó por las suspensiones del equipo (despertaría hacia las 23:05). Decisión del usuario (AskUserQuestion): sigue `t6g`. Aviso de relevo por Concord (`949fef28`), enviado y sin leer; `t67` no debe despachar, integrar ni editar el tablero.
- Conciliado: árbol limpio en `fad09ae`; worktree T01 en `2037967`, solo `T01-review.md` sin commit (esperado); sin terminales `f004-*`, sin servidores en 52xx/54xx. Sesión anterior del implementer terminada: Codex nuevo con el encargo escrito, misma rama.
- El encargo apunta ahora a la terminal `t6g`.

### 2026-11-30 12:26 CST (America/Mexico_City) — pausa por cuota de Codex (5 h al 95 %)
- `eac0300`/`2037967`: el coordinador volvió a mirar los componentes en 375 y 1280: variantes de estado, bordes, campos de 44px, alineación de popovers y fecha es-MX corregidos. Quedan 6 puntos pequeños (`dispatch/T01-implementer-cambios-3.md`): switch, pie de diálogo, sombra de pestañas, alto del date-picker, acción del toast y `:read-only`.
- Lectura de `rate_limits` 12:24 CST: 5 h 95 % usado, se restablece 2026-11-30 16:06 CST; semanal 75 %, se restablece 2026-12-05 12:28 CST. Sin mensaje de límite todavía. Terminal `f004-t01-impl` cerrada con el árbol limpio.

### 2026-11-30 12:18 CST (America/Mexico_City) — T01: verificación visual del coordinador
- `3771331`/`344d652` corrigen aria-invalid, duraciones y radios (verificación verde 12:15 CST). Ruta temporal en 5201 (borrada) con Chrome en 375 y 1280: faltan las variantes `data-*` de shadcn (switch, checkbox, radio y pestañas sin estado), borde por defecto negro, campos de 50px, popovers pegados al borde y fecha ISO en date-picker. Enviado al mismo worker (terminal `f004-t01-impl`). Cuota: 5 h 87 %, semanal 74 %: con < 15 % no se abren implementers nuevos hasta las 16:06 CST; este, ya activo, termina.

### 2026-11-30 11:57 CST (America/Mexico_City) — T01: revisión pide cambios
- 2 bloqueantes reproducidos por el coordinador (`cn` descarta tipografía o color propios; date-picker desborda) más los 2 del coordinador. Encargo `dispatch/T01-implementer-cambios-2.md`. Cuota: 5 h 71 %, semanal 72 %.

### 2026-11-30 11:53 CST (America/Mexico_City) — T01 a revisión
- Verificación de la tarjeta (sin `pnpm test`) verde corrida por el coordinador 11:55 CST; diff solo en alcance. Pendiente confirmado: CSS fuera de `@layer` y diálogo sin alto máximo (se resuelven con los hallazgos de la revisión). Cuota: 5 h 68 %, semanal 71 %.

### 2026-11-30 11:46 CST (America/Mexico_City) — T01: `+layout.ts` pasa a T03
- Con `csr = false` en el layout raíz y ninguna ruta CSR, Kit no genera `client/.vite/manifest.json` y falla `deploy-http.test.mjs`. Lo crea T03 junto con `admin/+layout.ts` (`csr = true`). Correcciones de la primera verificación en `5f55680`, `b54c854`, `aa47b5f`. Cuota: 5 h 58 %, semanal 70 %.

### 2026-11-30 11:29 CST (America/Mexico_City) — T01: cambios tras la verificación del coordinador
- `0b2718a` compila y pasa pruebas según su checkpoint, pero al leer `app.css` y `ui/**`: escala de anchos rota (`max-w-sm` = 8px), tema por defecto abierto, movimiento y estados de control perdidos, falta `+layout.ts`, puerto de `dev` cambiado, respaldo métrico ficticio y autorrevisión superficial. Encargo `dispatch/T01-implementer-cambios.md` al mismo worker, antes de la revisión.

### 2026-11-30 11:22 CST (America/Mexico_City) — TA1 hecha
- `cherry-pick 9236c91..feat/004-ta1-list-categories` → `b56c80b..61ace76`. Suite integrada verde 11:22 CST (shared 134, db 56, server 1197 + 1 omitida preexistente, deploy 117, build, `check.sh`). CA-42 cumplido. Revisión: aprobada sin hallazgos; el delta posterior (una línea de inventario) lo verificó el coordinador leyéndolo.

### 2026-11-30 11:15 CST (America/Mexico_City) — TA1: la suite integrada pide registrar la lectura nueva
- Revisión aprobada, sin hallazgos. Al integrar, `pnpm test` falló en `packages/server/test/hardening/audit-coverage.test.ts` (inventario de exportaciones de servicios). Integración deshecha en local (los commits siguen en su rama). Alcance de TA1 ampliado a ese archivo (plan §Propiedad, opción 1: ninguna tarea activa lo toca). → `cambios`.
- T01 se declaró bloqueada por tipos (Drizzle duplicado por peers de `lighthouse` y `exactOptionalPropertyTypes`): está en su alcance. El coordinador reprodujo el error y envió indicaciones; `mode-watcher` fuera (S-53), `vaul-svelte` aceptado (lo exige `drawer`), `date-picker` se compone con popover + calendar.

### 2026-11-30 11:10 CST (America/Mexico_City) — TA1 entregada y verificada; a revisión
- Diff solo en el alcance; `@fo/server -- public` 11/11, `@fo/shared` 134/134, lint y typecheck verdes (corridos por el coordinador). Cuota Codex: 5 h 5 % usado (se restablece 16:06 CST), semanal 61 %.

### 2026-11-30 11:05 CST (America/Mexico_City) — arranque de la ejecución
- Árbol limpio en `9236c91`; sin worktrees, ramas ni terminales abiertas de la 004. `hc` 0.1.22: comandos iguales a §5. Skills presentes y visibles para Codex. Ninguna otra sesión viva lleva la 004 en Concord (`FO-004-PLAN` está inactiva).
- Despacho de T01 y TA1 (sin archivos en común).

### 2026-11-30 00:15 CST (America/Mexico_City) — planeación
- **Base:** la API (001), el despliegue (002) y el rendimiento (003) están en `main`; `main` = `origin/main` = `f8b2bf7`. Árbol limpio salvo `DESIGN.md` y `apps/web/AGENTS.md`, los archivos de diseño sin rastrear, que entran en el commit de planeación porque los worktrees los necesitan.
- **Número:** el encargo decía 002, ya ocupado. Decisión del usuario: `004-frontend-mvp`.
- **Sesiones:** otra sesión (Concord `FO-004-PLAN`, `claude-code:50a3fc61`) había registrado la misma planeación sin escribir nada. Decisión del usuario: planea esta sesión. La otra confirmó que no escribiría hasta la decisión; el segundo aviso (decisión tomada) no consta como leído.
- **Decisiones del usuario (AskUserQuestion):** TA1 aprobada (S-31); destacada se quita en el frontend (S-32); `robots.txt` permite solo bots de vista previa (S-33); `og:image` = portada completa (S-34). El resto de las preguntas del inventario se decidió con el Anexo B.
- **Skills:** las tres existen y Codex las ve en un worktree (`codex debug prompt-input`). Impeccable pide `PRODUCT.md` (T02). Detalle en `docs/frontend/skills.md`.
- **Herramientas:** faltan Playwright 1.65.1 (Chromium 1255), axe y Lighthouse: T01 y T02.
- **PROYECTO.md §10.1** corregido (categorías: solo `GET` y `PATCH`, pregunta 22).
- Capturas, axe y Lighthouse no se corrieron: no hay frontend todavía.

## Validación del plan
Comprobado el 2026-11-30 (CST). Los puntos 1, 2, 3 y 5 se verificaron con un script sobre los datos de `tasks.md` (dependencias, alcances literales y criterios).

- [x] Cada ficha del inventario tiene exactamente una tarea dueña: 15 P + 9 A + 11 S + 28 C = 63 IDs, cada uno una vez (§Trazabilidad de `tasks.md`).
- [x] Cada CA tiene al menos una tarea y un comando: CA-1…CA-57 (§Criterio → tarea; comando en `spec.md` y `plan.md` §Pruebas). CA-55 suma revisión del coordinador.
- [x] Ningún archivo pertenece a dos tareas que pueden correr a la vez: 0 cruces entre pares sin relación de dependencia. Las páginas provisionales (T03, T05, T06) las reemplazan tareas que dependen de ellas.
- [x] Solo T01 (o un `fix` serial) toca `package.json` o `pnpm-lock.yaml`.
- [x] Camino crítico coherente con las dependencias (S=1, M=2, L=3; 26 puntos): T01 → T02 → T03 → T05 → T09 → T11 → T12 → T20 → T36 → T37.
- [x] Todas las tareas de UI exigen Taste Skill e Impeccable, y Emil Kowalski con interacción o movimiento. Sin UI: TA1, T02, T35 y T36.
- [x] Los supuestos que cambian la API están aprobados (TA1) o fuera del plan (recorte OG, recientes en `getHome`).
- [x] `scripts/sdd/check.sh` → OK. `scripts/sdd/status.sh 004` → lista rama y checkpoint. Sin ajustes a los scripts.
- [x] `pnpm lint` → verde con los archivos de planeación (ESLint, arquitectura y Prettier).
