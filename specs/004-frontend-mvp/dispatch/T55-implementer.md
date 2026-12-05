# Encargo T55 — implementer

- Feature: 004-frontend-mvp
- ID: T55 (`fix`: gate del panel con 500 bajo carga)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `5659d49`
- Rama: `feat/004-t55-session-under-load`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T55`
- Documentos (solo lectura): tarjeta (abajo), `docs/adr/0036*.md` (guardia por layouts), `docs/adr/` de autenticación y límite de intentos (busca `rateLimit` y `LOGIN_RATE_LIMIT`), `apps/web/src/routes/admin/(session)/**/+layout.server.ts`, `apps/web/e2e/t05-shell.e2e.ts`, `apps/web/e2e/global-setup.ts`.
- Alcance de edición: el de la tarjeta. Si la causa está en otro archivo, **bloqueo** con la evidencia.
- **Ritmo de cuota:** una sola suite completa para reproducir (con la salida del servidor capturada) y otra para confirmar, nada más; el resto con filtros. Salidas filtradas. Sin avisos intermedios. No leas `DESIGN.md` ni skills de diseño.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T55.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T55 — `fix` serial: el gate del panel responde 500 bajo carga
- **Objetivo:** que la cadena del gate (`admin/(session)/+layout.server.ts` → `readSession`) no termine en 500 cuando el servidor está cargado.
- **Origen:** 2026-12-04: `t05-shell` «vista previa respeta gate de editor-temporal» (`chromium-mobile`) falla en 3 de 5 suites completas (`--workers=3`) y pasa siempre aislada; el `error-context` muestra la página de error del panel («Ocurrió un error»). `readSession` lanza ante cualquier respuesta no OK de `/api/auth/get-session`. Hipótesis del coordinador, sin confirmar: el limitador de Better Auth (`rateLimit` con `storage: 'database'`, regla por defecto para todas las rutas, incluida `get-session`) devuelve 429 o falla por contención de escritura en D1. T37 no lo reprodujo con 10 repeticiones.
- **Rama:** `feat/004-t55-session-under-load` · **Tamaño:** M · **Puerto:** 5255
- **Depende de:** T03, T05
- **Criterios:** CA-51, CA-54
- **Alcance:** `apps/web/src/lib/session/**` (y su prueba), `apps/web/playwright.config.ts` (solo para capturar la salida del servidor en un archivo), `packages/server/src/auth/better-auth.ts` (solo `rateLimit`) y su prueba, `apps/web/e2e/t55-*.e2e.ts`, `specs/004-frontend-mvp/checkpoints/T55.md`.
- **Entregable:** causa confirmada con la traza o el código de estado real; corrección en la causa (no reintentos ciegos ni ampliar tiempos de espera); `readSession` informa el código de estado en su error.
- **Skills:** no aplica.
- **Verificación:** reproducción antes y ausencia después (p. ej. ráfaga concurrente de `get-session` con la misma IP, o la suite completa con la salida del servidor capturada); `t03-`, `t05-`, `t15-`, `t16-` en verde; pruebas del servidor de `auth`.

## Instrucciones
1. Primero **mide**: cambia `readSession` para que su error incluya el código de estado, captura la salida del servidor de Playwright en un archivo (sin imprimir secretos ni cookies) y reproduce. Una prueba `t55-` que lance en paralelo muchas peticiones de `get-session` con la sesión de `editor-temporal` es una buena reproducción barata; compárala con la suite completa.
2. Con la causa confirmada, corrige en su origen. Si es el limitador: decide con criterio de seguridad (los límites de `/sign-in/*` y `/two-factor/*` **no** se relajan; `get-session` es una lectura autenticada) y explícalo en el checkpoint; si conviene, el coordinador registrará una ADR. Si es contención de D1, documenta qué escritura la causa.
3. Nada de reintentos genéricos ni de subir tiempos de espera en las pruebas para ocultarlo.
4. `pnpm --filter @fo/server test` (o el filtro de `auth`), `FO_TASK=T55 pnpm --filter @fo/web test:e2e t55- t03- t05- t15- t16- --workers=3`, `pnpm lint && pnpm typecheck && scripts/sdd/check.sh`.
- Commits locales acotados, sin push y sin `Co-authored-by`. Árbol limpio. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T55 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T55.md"`.
