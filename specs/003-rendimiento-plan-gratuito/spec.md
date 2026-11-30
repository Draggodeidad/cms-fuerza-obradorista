# 003 — Rendimiento en el plan gratuito de Workers · Spec

- Fecha: 2026-11-29 22:14 CST (America/Mexico_City)
- Estado: aprobada
- Rama: `feat/003-rendimiento-plan-gratuito` (desde la punta de `feat/002-despliegue-cloudflare`, MEMORY 2026-11-29 22:14)

## Problema

El sitio corre en Workers **Free**, con **10 ms de CPU por petición HTTP**. Según Cloudflare, cada isolate tolera pasarse «*infrequently*», pero si una ruta lo rebasa de forma constante, la petición termina con el error **1102**. El usuario quiere seguir sin pagar (ADR-0034, U-2 de la spec 002). El sitio tendrá **un solo admin**.

La medición en staging del 2026-11-29 (Workers Logs, `$workers.cpuTimeMs`; detalle en `specs/002-despliegue-cloudflare/checkpoint.md`, 22:14) muestra que lo caro es lo raro, pero lo frecuente va justo en el límite:

| Ruta | CPU (mediana / máx.) | Frecuencia esperada |
|------|----------------------|---------------------|
| `GET /` (SSR público) | 7 / 15 ms | alta |
| `GET /media/*` (imágenes públicas) | ~6–10 / 23 ms | alta |
| `/api/admin/*` | 10–30 ms | baja (un admin) |
| `GET /api/health` | 33 / 91 ms | smoke de CI |
| `POST /api/auth/sign-in/email`, `two-factor/*`, `change-password` | 36–346 ms (scrypt) | muy baja (un admin) |

Causas en el código:

1. `apps/web/src/hooks.server.ts:17` llama a `createApp()` en **cada** petición a `/api/*` y `/media/*`: reconstruye todo el árbol de Hono (middlewares, 9 grupos de rutas y validadores).
2. `packages/server/src/app.ts:34` aplica `sessionMiddleware()` a **todo** `/api/*`, incluido `/api/health`: construye Better Auth (`createAuth`) y consulta la sesión en D1 aunque la ruta no la use.
3. En `/api/auth/*`, Better Auth se construye **dos veces** por petición: `auth/session.ts` y `auth/handler.ts:23`.

## Usuarios

- **Público:** visita páginas e imágenes, la mayor parte de las peticiones.
- **Admin único:** usa el panel; inicia sesión pocas veces.
- **Operador:** vigila los errores 1102 y decide si algún día hace falta Paid.

## Decisiones para esta spec

| # | Decisión |
|---|----------|
| U-1 | (Usuario, 2026-11-29: «haz lo que veas lo más viable… todo es para no pagar… un solo admin».) Se sigue en **Workers Free**. Se optimiza lo frecuente; lo raro y caro (scrypt) se acepta como exceso infrecuente. Workers Paid es el plan B si aparece un 1102 en los logs. |
| U-2 | **scrypt no se toca:** mismos parámetros (`N=16384, r=16, p=1, dkLen=64`), el hash oficial de Better Auth y su implementación nativa `node:crypto` en workerd. Nada de hashear en el cliente ni de bajar el costo del hash. |
| U-3 | (Usuario, 2026-11-29 22:20, AskUserQuestion: «Sí, aclara II.4».) La constitución II.4 se enmienda: **sin estado de petición en el módulo**. Puede vivir a nivel de módulo, una vez por isolate, el router de Hono con sus middlewares y validadores, sin `env` ni datos de petición. **Siguen por petición**: `env`, cliente de Drizzle, Better Auth, `deps`, `ctx`, el usuario, `requestId` y todo lo que dependa de la petición. ADR-0035 (aceptada), ADR-0003 y `PROYECTO.md` §7.4 aclarados. Hono compila y muta su router al primer match: es configuración, no datos de petición. No se registran rutas después del primer `fetch`. |
| U-4 | (Coordinador, 2026-11-29 22:20, pregunta 2 del planner.) `/api/health` y las rutas `/api/*` que no son `/api/admin/*` ni `/api/auth/*` dejan de resolver la sesión, así que **ya no renuevan la cookie de sesión**. Es el único cambio de cabeceras permitido. `/api/admin/*` (incluidas sus rutas inexistentes, que siguen pasando por sesión y gates antes del 404) y `/api/auth/*` abiertas conservan la renovación y el comportamiento. |

## Alcance

**Dentro:**
- Reutilizar por isolate la app de Hono que hoy se crea en cada petición, sin que ningún dato de una petición pueda verse en otra.
- No construir Better Auth ni consultar la sesión en rutas que no la necesitan (`/api/health`, `/media/*` y lo que el plan identifique). Las rutas de `/api/admin/*` y las de `/api/auth/*` abiertas en la lista blanca conservan su comportamiento.
- Construir **como mucho una** instancia de Better Auth por petición (compartida entre `sessionMiddleware` y `authHandler`, y servicios si aplica), sin compartirla **entre** peticiones.
- Medir el CPU antes y después en staging con Workers Logs y registrar el resultado.
- ADR-0035 (U-3) y una actualización de ADR-0034 (seguir en Free y cuándo pasar a Paid). Los escribe el coordinador.

**Fuera:**
- Cambiar scrypt, hashear en el cliente o mover el hash a otro servicio (U-2).
- Workers Paid, Durable Objects o productos nuevos.
- Servir imágenes desde un dominio público de R2 (requiere dominio propio, §18.3), Cache API o CDN.
- Cambios en el frontend o en el render de SvelteKit de las páginas públicas, salvo lo estrictamente necesario en `hooks.server.ts`.
- Cambiar contratos HTTP, cuerpos de respuesta, códigos de estado, cabeceras ni la bitácora.

## Criterios de aceptación

- **CA-1** — La app de Hono se crea una vez por isolate y se reutiliza. Dos peticiones seguidas en el mismo isolate, con `env` o bindings distintos, ven cada una sus propios `env`, `deps`, `db`, usuario y `requestId`, y nada de una aparece en la otra. Verificación: prueba automatizada que hace dos peticiones con entornos distintos sobre la misma instancia.
- **CA-2** — `GET /api/health`, `GET /media/*` y cualquier otra ruta que el plan marque como sin sesión **no** construyen Better Auth ni consultan `session`/`user` en D1. Verificación: prueba automatizada que lo demuestra sin depender de tiempos (p. ej. contando construcciones o consultas).
- **CA-3** — Cada petición construye **como mucho una** instancia **compartida** de Better Auth, y ninguna instancia se reutiliza entre peticiones. Excepción (coordinador, 2026-11-29 22:29): `removalAuth` (`modules/users/service.ts`), que modifica el adapter para el cambio de rol o el bloqueo, usa una instancia **propia y aislada**, para que esa modificación nunca alcance a la compartida. Verificación: prueba automatizada en `/api/auth/*` y `/api/admin/*`, y otra que demuestre que, tras un cambio de rol o un bloqueo, la instancia compartida conserva su adapter original.
- **CA-4** — El comportamiento no cambia (salvo U-4). `/api/admin/*` sigue con sus pruebas de permisos (sin sesión → 401; editor y admin según la ruta), `/api/auth/*` con su lista blanca, sus cookies y su auditoría, y `/media/*` con sus cabeceras (incluido `noindex`), su ETag/304 y su 404. Verificación: `pnpm test` completo en verde, sin modificar las aserciones de las pruebas existentes salvo para adaptarlas a la instancia compartida, con cada cambio justificado en el checkpoint.
- **CA-5** — Mejora medible en staging tras el deploy. Con al menos 20 peticiones por ruta, la mediana de `$workers.cpuTimeMs` en `GET /api/health`, `GET /media/<existe>` y `GET /` queda **≤ 10 ms**, y la de las rutas de `/api/admin/*` del `api:smoke` baja respecto a la línea base de la spec. Verificación: consulta de Workers Logs del coordinador, con la tabla antes/después registrada en `checkpoint.md`.
- **CA-6** — scrypt intacto (U-2). Los parámetros y la implementación del hash no cambian y `api:smoke` completo pasa en staging. Verificación: `git diff` sin cambios en el hash, más `api:smoke` (con un admin de prueba nuevo).
- **CA-7** — Calidad: `pnpm lint`, `typecheck`, `test`, `build`, `audit --prod --audit-level high` y `bash scripts/check-workflows.sh` en verde. El smoke de deploy en CI sigue en verde tras el merge.

## Restricciones de la constitución que aplican

- II.3 (capas `routes → service → repository → db`) y II.4 (dependencias por parámetro; U-3 acota su interpretación sin relajar el estado por petición).
- III.2 (`requireRole` en cada `/api/admin/*`) y IV.2 (pruebas de permisos): no se debilitan.
- IV.1 (TypeScript estricto, sin `any`) y IV.3 (cada CA con prueba o comando).
- I.5 (costo casi cero): es el motivo de la feature.

## Preguntas abiertas

- (ninguna) Las dos preguntas del planner se resolvieron con U-3 (usuario) y U-4 (coordinador).
