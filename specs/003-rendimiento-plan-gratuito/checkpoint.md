# 003 — Checkpoint del coordinador

## Estado actual
- Actualizado: 2026-11-29 23:18 CST (America/Mexico_City)
- Fase: cerrada (PR #7 fusionado, `03e75c8`)
- Rama de integración: `feat/003-rendimiento-plan-gratuito` · Commit base: `2a76ee2`
- Coordinador: terminal `t4r` · sesión Claude desconocida
- Despachos abiertos: ninguno. T01–T03 hechas.
- Codex: disponible
- Bloqueo: ninguno
- **Siguiente acción:** ninguna en la 003. Los registros posteriores al merge (este cierre) llegan a `main` con el siguiente PR.

## Registro (más reciente arriba)

### 2026-11-29 23:18 CST — M1: PR #7 fusionado, staging desplegado y medición antes/después (CA-5, CA-6, CA-7) → feature cerrada
- PR #7 https://github.com/Draggodeidad/cms-fuerza-obradorista/pull/7 (autorizado por el usuario): `checks / checks` pass (2 min 31 s), MERGEABLE CLEAN → merge commit `03e75c8`. `main` local actualizado.
- Run de `main` 46358169463: `checks` success → `deploy-staging` success; «No migrations to apply!», versión `646bb4db-70eb-45cd-8141-c1011d76ab7c`, espera de salud OK y smoke con los 4 pasos OK (**CA-7**).
- `api:smoke` completo con un admin nuevo desechable (`api-smoke-2@fuerza-obradorista.invalid`, seed remoto → «Admin creado»): «API smoke OK…», exit 0 (**CA-6**; el hash no cambió).
- M1: misma ráfaga que M0 (N=25 por ruta, mismo admin de medición), ventana `1796015852017`–`1796015869335` (23:17), 125 GET en 200, 128 invocaciones, todas con `outcome: ok`:

| Ruta | M0 med/p90/máx | M1 med/p90/máx |
|------|----------------|----------------|
| `GET /` | 1 / 3 / 11 | 1 / 2 / 6 |
| `GET /media/<existe>` | 3 / 6 / 12 | 1 / 2 / 4 |
| `GET /api/health` | 9 / 14 / 15 | 0 / 2 / 4 |
| `GET /api/admin/categories` | 9 / 14 / 34 | 7 / 10 / 12 |
| `GET /api/admin/settings` | 10 / 14 / 21 | 7 / 9 / 13 |

- Auth (una muestra de cada una): `sign-out` 34 → 16; `verify-totp` 68 → 44; `sign-in` 183 → 159 (scrypt, sin cambio de diseño).
- **CA-5 cumplido:** medianas de `/api/health`, `/media/*` y `/` ≤ 10 ms (0, 1 y 1), y `/api/admin/*` baja (9–10 → 7). CA-1…CA-7 cumplidos. Feature 003 **cerrada**. Workers Paid sigue como plan B si los logs muestran 1102 repetidos (ADR-0034).

### 2026-11-29 23:07 CST — T03 aprobada, integrada y validada → hecha; T01–T03 completas
- `checkpoints/T03-review-r1.md` (2392 bytes) → **aprobado**, sin hallazgos. Reviewer detenido y eliminado.
- Integración: `git cherry-pick 0d2e4a7..feat/003-t03-app-por-isolate` (`54235f7`, `8389283`, `a23610c`), con las dos revisiones copiadas. Validación integrada → exit 0: shared 134, db 56, server 1196 + 1 omitido, deploy Node 117; audit, actionlint y verificador estricto de staging OK. `git diff 2a76ee2..HEAD -- packages/server/src/auth/better-auth.ts pnpm-lock.yaml` → vacío (U-2 y CA-6, parte de código). T03 → `hecha`.
- Siguiente: M1, que necesita desplegar staging (push a `main`). Push, PR y merge **esperan la autorización del usuario**: el clasificador de permisos bloqueó el push y el PR sin una petición explícita.

### 2026-11-29 23:04 CST — T03 R1 + re-revisión
- Commit `e0ef5cf` `test(server): verificar aislamiento de parámetros del router`: los params del match A no cambian tras B y C (copia del snapshot), y 50 `fetch` concurrentes a `/media/inexistente-N` responden 404, cada uno con su `x-request-id`. Solo cambia una prueba. Verificación del coordinador: `app-isolation.test.ts` → 2/2.
- Implementer detenido y eliminado; re-revisión `f003-t03-rev` (`dispatch/T03-reviewer-r1.md`).

### 2026-11-29 23:01 CST — revisión T03: dos «bloqueantes» verificados → reclasificados; cambio menor R1
- `checkpoints/T03-review.md` (4286 bytes) → **cambios**, con 2 bloqueantes.
- **H1 (el `TrieRouter` retiene parámetros en los nodos) → nota, no es una fuga.** Leí `hono/dist/router/trie-router/node.js` (Hono 4.13.23): `search()` es síncrona y `#pushHandlerSets` asigna `handlerSet.params = createNullObject()` nuevo en cada match y devuelve esa referencia. Pruebas del coordinador (scratchpad): (a) app real, match A → B → C: los params de A siguen intactos (`{"key":"a/uno.webp"}`); (b) `TrieRouter` forzado, 300 peticiones concurrentes `/media/:key{.+}` y `/api/admin/users/:id` con `await` aleatorio: **0 cruces**. Se aclara en ADR-0035 (estado interno del router) y se pide una prueba de regresión sobre el router real (R1).
- **H2 (el aislamiento no se prueba por el camino del hook) → aceptado sin cambio.** El hook es un paso directo a `getApp().fetch(request, env, ctxNuevo)`; `deploy-http.test.mjs` comprueba que usa `getApp()` con un `ctx` nuevo por petición, y `app-isolation.test.ts` prueba el aislamiento sobre esa misma instancia. ADR-0035 §Verificación ajustada.
- R1 → implementer (sesión `codex resume`), con la prueba de regresión en `app-isolation.test.ts`. Reviewer detenido y eliminado.

### 2026-11-29 22:56 CST — resultado T03 + reviewer
- Commits `4094475` (`getApp()` con `app ??= createApp()` en `app.ts`; export en `index.ts`; el hook usa `getApp()` con `ctx` por petición; el `fetch` por defecto también) y `ced8ff6` (checkpoint). `app-isolation.test.ts`: misma instancia, router compilado una vez, secuencial admin → anónimo con 401, concurrente anónimo/editor/admin y 5 `deps` distintos con su `env` y su `db`. Verificación del coordinador: suite completa → exit 0 (server 1195 + 1 omitido, deploy Node 117).
- Implementer detenido y eliminado; reviewer `f003-t03-rev`, con auditoría de closures sobre el código integrado.

### 2026-11-29 22:50 CST — despacho de T03
- Worktree `003-T03` (`feat/003-t03-app-por-isolate`) creado desde `0d2e4a7` y verificado; encargo `dispatch/T03-implementer.md`.

### 2026-11-29 22:50 CST — T02 aprobada, integrada y validada → hecha
- `checkpoints/T02-review.md` (2313 bytes) → **aprobado**, sin hallazgos. El reviewer probó las variantes en una app mínima; el coordinador confirmó que `session-scope.test.ts` las prueba sobre la app real (`/api/admin` y `/api/admin/` → 401 sin sesión; `/api/adminx` y `/api/Admin/users` → 404; matriz 401/403/404).
- Integración: `git cherry-pick 2de4e65..feat/003-t02-sesion-acotada` (`baec495`, `d4985a4`), con la revisión copiada. Validación integrada → exit 0 (server 1194 + 1 omitido, deploy Node 117; audit y actionlint OK). T02 → `hecha`; T03 → `lista`.

### 2026-11-29 22:46 CST — resultado T02 + reviewer
- Commits `a10382c` (`app.ts`: `sessionMiddleware` en `/api/admin/*` y `/api/auth/*`, mismo orden; `session-scope.test.ts`; inventario de `permissions-matrix` reforzado, distinguiendo el middleware del delegado `authHandler`) y `5419764` (checkpoint). Verificación del coordinador: diff leído y `pnpm lint && pnpm typecheck && pnpm test` → exit 0 (server 1194 + 1 omitido, deploy Node 117).
- Implementer detenido y eliminado; reviewer `f003-t02-rev` (`dispatch/T02-reviewer.md`), con foco en matching de rutas admin y seguridad.

### 2026-11-29 22:41 CST — T02 bloqueado por alcance → ampliación
- `checkpoints/T02.md`: `bloqueado`. 1193 pruebas OK, 1 omitida y 1 fallida: `test/hardening/permissions-matrix.test.ts:47` congela la multiplicidad de los middlewares `ALL` (`/*`×5, `/api/*`×2, `/api/admin/*`×2), y T02 la cambia de forma intencional. Verificado leyendo la prueba (líneas 39-56): es una salvaguarda para que ningún catch-all quede oculto.
- Decisión: se amplía el alcance de T02 a ese archivo, **solo** para el inventario de middlewares. Hay que contar también `/api/auth/*` sin confundir el middleware de sesión con el endpoint delegado de Better Auth (`app.all('/api/auth/*', authHandler)`) y sin perder el propósito de la salvaguarda. Encargo actualizado y aviso por `hc send`.

### 2026-11-29 22:37 CST — despacho de T02
- Worktree `003-T02` (`feat/003-t02-sesion-acotada`) creado desde `2de4e65` y verificado; encargo `dispatch/T02-implementer.md`.

### 2026-11-29 22:37 CST — T01 aprobada, integrada y validada → hecha
- `checkpoints/T01-review.md` (2169 bytes) → **aprobado**, sin hallazgos. Reviewer `f003-t01-rev` detenido y eliminado.
- Integración: `git cherry-pick 2a76ee2..feat/003-t01-auth-por-peticion` (`d76ecc6`, `75e7604`, `21f35e3`), con la revisión copiada. Validación integrada → exit 0 (shared 134, db 56, server 1184 + 1 omitido, deploy Node 117; audit y actionlint OK). T01 → `hecha`; T02 → `lista`.

### 2026-11-29 22:32 CST — T01 con el fix de `removalAuth` + despacho del reviewer
- Commit `4490f8d` `fix: aislar el adaptador protegido de usuarios`: `removalAuth` → `createAuth(deps)` propio y comentario corregido. Prueba nueva (rol y bloqueo): la instancia compartida conserva su `adapter.update`, la aislada es distinta y `createAuth` se llama 2 veces. Verificación del coordinador: `pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → exit 0.
- Implementer `f003-t01-impl` detenido y eliminado; despacho del reviewer `f003-t01-rev` (`dispatch/T01-reviewer.md`).

### 2026-11-29 22:29 CST — resultado T01 + cambio pedido por el coordinador antes de la revisión
- Evidencia: commits `ab8430b` (`createDeps` con `let auth` por objeto y `getAuth()` en `Deps`; session, handler, users, `testDeps` y `seed-admin` local) y `eef162b` (checkpoint). El diff solo toca el alcance. Suite en el worktree: `pnpm lint && pnpm typecheck && pnpm test` → exit 0 (server 1182 + 1 omitido, deploy Node 117).
- **Hallazgo del coordinador (verificado en el código):** `removalAuth` (`users/service.ts:117-134`) reemplaza `context.adapter.update` en la instancia. Con T01 esa instancia es la compartida de la petición (la misma que usó `sessionMiddleware`), así que cualquier `update` posterior del modelo `user` en esa petición se redirigiría a `guardedRemoval(target)`. Hoy no ocurre, pero es frágil y contradice su comentario («Request-local adapter guard»). Decisión: `removalAuth` usa una instancia propia y aislada (`createAuth(deps)`); CA-3 se ajusta con esa excepción explícita (spec, 2026-11-29 22:29). Se envía al implementer, que sigue vivo, junto con una prueba de que la instancia compartida conserva su adapter.

### 2026-11-29 22:27 CST — M0: línea base por ruta en staging (versión `c8845da0…`)
- Admin de medición desechable `cpu-baseline@fuerza-obradorista.invalid` (seed remoto → «Admin creado»), configurado una vez con contraseña definitiva y 2FA. Credenciales y TOTP en `~/.config/fuerza-obradorista/staging-admins.env` (0600), nunca impresas. Script fuera del repo (`scratchpad/cpu-probe.mjs`), reutilizable en M1.
- Ventana `1796012630551`–`1796012653411` (epoch ms, 22:23–22:24), N=25 por ruta, 125 GET todos en 200. Workers Logs (`view: events`), 133 invocaciones:

| Ruta | n | mediana | p90 | máx. (ms CPU) |
|------|---|---------|-----|---------------|
| `GET /` | 25 | 1 | 3 | 11 |
| `GET /media/<existe>` | 25 | 3 | 6 | 12 |
| `GET /api/health` | 25 | 9 | 14 | 15 |
| `GET /api/admin/categories` | 25 | 9 | 14 | 34 |
| `GET /api/admin/settings` | 25 | 10 | 14 | 21 |

- Configuración del admin (fuera de la tabla): `sign-in` 183, `change-password` 216, `two-factor/enable` 133, `verify-totp` 68, `sign-out` 34.
- Nota: es una ráfaga, con el isolate caliente. El tráfico esporádico (medición 002, 22:14) da más: `/api/health` llegaba a una mediana de 33. M1 repite **la misma ráfaga** para que la comparación sea justa. M0 → `hecha`.

### 2026-11-29 22:22 CST — despacho de T01; M0 en curso
- Worktree `003-T01` (`feat/003-t01-auth-por-peticion`) creado desde `2a76ee2` y verificado (rama, HEAD, limpio y `tasks.md`). Encargo `dispatch/T01-implementer.md`.
- M0 (línea base por ruta en staging) lo corre el coordinador en paralelo.

### 2026-11-29 22:22 CST — plan aprobado y tablero
- PLAN: planner `f003-plan` → `hecho` (`checkpoints/PLAN.md`), sin preguntas abiertas. Revisión del coordinador contra la spec y la constitución (II.3, II.4 enmendada, III.2, IV.2): aprobado. Desglose T01 → T02 → T03 en serie, porque comparten archivos.
- Añadido por el coordinador: M0 (línea base por ruta antes del cambio), porque la del 002 es agregada (observación del planner), y M1 (medición después, smoke y CI).
- Planner detenido y eliminado.

### 2026-11-29 22:20 CST — planner bloqueado → preguntas resueltas
- `checkpoints/PLAN.md` en `bloqueado`, con dos preguntas: (1) U-3 contradice la constitución II.4 y el ADR-0003 aceptado; un ADR `supuesto` no basta. (2) Quitar la sesión de `/api/health` y de las `/api/*` desconocidas elimina la renovación de cookies y choca con CA-4. Las dos son **válidas**.
- Datos para decidir (microbenchmarks en Node, scratchpad): `createApp()` 0.12 ms; construir + primer match 0.91 ms; app reutilizada 0.12 ms. `createAuth` 6.4 ms la primera vez y 0.27 ms en caliente. T01/T02 solo abaratan `/api/*`; únicamente U-3 ayuda a `/media/*`.
- (1) → **decisión del usuario** (AskUserQuestion): «Sí, aclara II.4». Enmienda de la constitución II.4, ADR-0035 aceptada, ADR-0003 y `PROYECTO.md` §7.4 aclarados, ADR-0034 actualizada y MEMORY.
- (2) → decisión del coordinador **U-4** en la spec: health y las `/api/*` que no son admin ni auth ya no renuevan la cookie; CA-4 queda «salvo U-4».
- Se reanuda el planner (`hc send f003-plan`) para cerrar el plan sin bloqueo.

### 2026-11-29 22:14 CST — spec aprobada y despacho del planner
- Spec: `spec.md` (U-1…U-3, CA-1…CA-7). Motivo: medición de CPU en staging (`specs/002-despliegue-cloudflare/checkpoint.md`, 22:14) y decisión del usuario (MEMORY 22:14): seguir en Workers Free, optimizar lo frecuente y no tocar scrypt.
- El usuario autoriza implementar («haz lo que veas lo más viable»).
- Despacho: PLAN · planner `f003-plan` en la raíz · encargo `dispatch/PLAN-planner.md`.
