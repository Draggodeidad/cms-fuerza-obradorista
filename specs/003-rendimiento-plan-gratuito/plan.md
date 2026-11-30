# 003 — Rendimiento en el plan gratuito · Plan

- Fecha: 2026-11-29 22:15 CST (America/Mexico_City)
- Autor: planner Codex · revisado por: coordinador
- Spec: `specs/003-rendimiento-plan-gratuito/spec.md`
- Estado: listo para revisión del coordinador; U-3 y U-4 resueltas en `d04af0c`.

## Contexto del código actual

`apps/web/src/hooks.server.ts:5` deriva `/api/` y `/media/` a `createApp()` por petición y crea `ctx` por petición; el `fetch` exportado por defecto hace lo mismo (`packages/server/src/app.ts:52`). `createApp` fija `onError`/`notFound`, middleware global, sesión en `/api/*`, auth, protección admin y nueve factories de grupos (`app.ts:27`); `AppType` es su retorno (`app.ts:50`). `dependencies` inicializa `user=null`, `db`, `env`, R2, contexto y requestId por petición (`http/dependencies.ts:15`); no retiene bindings. `sessionMiddleware` construye auth y lee sesión para todas las rutas API salvo auth cerradas (`auth/session.ts:6`); el handler construye otra (`auth/handler.ts:10`). El servicio de usuarios construye auth en cinco sitios (`modules/users/service.ts:95`, `:123`, `:150`, `:212`, `:233`). Auth captura deps en hooks de auditoría y DB (`auth/better-auth.ts:44`), por lo que nunca debe compartirse entre peticiones. ADR-0024 exige conservar auditoría; ADR-0027 los logs y correlación.

Auditoría de closures de la composición: `requestId` calcula id dentro de la llamada (`http/request-id.ts:5`); `logger` calcula inicio y lee usuario dentro (`http/logger.ts:20`); `securityHeaders` captura la función de Hono y configuración fija (`http/security-headers.ts:5`); `noStore`, `errorBoundary`, `dependencies`, `sessionMiddleware`, `accountGates` no capturan datos de petición; `requireRole` captura solo el rol fijo (`auth/require-role.ts:7`); `validator` captura esquema/target estáticos (`http/validator.ts:6`). Sin contador, Map, DB, auth, logger de petición ni requestId en esas closures. Las nueve factories `createUsersRoutes`, `createMediaRoutes`, `createPublicMediaRoutes`, `createPostsRoutes`, `createCategoriesRoutes`, `createAlbumsRoutes`, `createSocialRoutes`, `createSettingsRoutes`, `createAuditRoutes` construyen rutas/validadores y leen `c.var` dentro de cada handler: `modules/users/routes.ts:23`, `media/routes.ts:18`, `:116`, `posts/routes.ts:27`, `:156`, `albums/routes.ts:30`, `social/routes.ts:22`, `settings/routes.ts:13`, `audit/routes.ts:9`. No se detectó estado mutable de petición en sus closures. Los `Map` de servicios observados son locales a sus invocaciones. No se requiere corregir closures actuales; toda modificación futura debe mantener esa propiedad.

Hono instalado no es literalmente inmutable: `hono/dist/hono-base.js:261` hace match y crea un `Context` nuevo con request, env y executionCtx por llamada; `compose.js:16` crea el estado de dispatch por llamada. `smart-router/router.js:18` reemplaza `match` y descarta rutas al primer match; `reg-exp-router/router.js:50` construye matchers y descarta estructuras iniciales. Es mutación compartida de configuración, no evidencia de compartir datos de petición. La compilación inicial es síncrona; no registrar rutas después del primer fetch. Verificar aislamiento concurrente además de secuencial y reevaluar al actualizar Hono. U-3 y ADR-0035 autorizan expresamente esta mutación de configuración, sin datos de petición.

## Diseño

1. Memoizar perezosamente en un helper exportado de `packages/server/src/app.ts` una única `ReturnType<typeof createApp>` por isolate, compartida por el hook y el export default `fetch`. Crear la app sin `env` ni request y pasar siempre request, `env` y `ctx` por petición a `fetch`. Cada isolate crea su propia instancia; no hay singleton global entre isolates ni despliegues. Exportar el helper desde `packages/server/src/index.ts` para el hook. Conservar `createApp()` como factory pública independiente y `AppType` como su retorno, sin alterar firmas. Probar el camino real del hook y el export default, además del aislamiento secuencial y concurrente; las pruebas que usan `createApp()` siguen aisladas. No registrar rutas después del primer fetch (U-3 y ADR-0035).
2. Sustituir el middleware universal de sesión por registros sobre `/api/admin/*` y `/api/auth/*`, conservando orden antes de handler/auth y `requireRole`/gates. Mantener la propia comprobación de lista blanca y `disableRefresh: isAuth`, y propagar todas las cookies de renovación admin sin alteración (`auth/session.ts:10`). `/api/health`, `/media/*`, API desconocida no admin y auth cerrada no crean auth ni consultan sesión; estas últimas conservan 404 y formato propio. `/api/admin/*` desconocida debe seguir pasando sesión y gates antes de 404 (401/403 según actor). Probar también variantes de ruta, método y barras para evitar diferencias de matching; no mover `notFound`, `onError`, `noStore`, seguridad ni errorBoundary. Por U-4, `/api/health` y las demás `/api/*` fuera de admin y auth dejan de renovar la cookie; este es el único cambio de cabeceras permitido. Admin, incluidas rutas inexistentes, y auth abierta conservan su comportamiento de sesión y cookies: auth mantiene `disableRefresh` y la gestión propia del handler, sin añadir una renovación nueva.
3. Crear en `dependencies()` un getter perezoso de auth asociado a **cada objeto deps**, accesible por parámetro al servicio; evitar dependencia inversa de capas mediante interfaz tipada/capacidad y composición en HTTP. Por ejemplo `getAuth(): Auth` opcional en `Deps` con helper central que use fallback por objeto deps para consumidores no HTTP, sin caché global; preferible hacer obligatorio el proveedor y adaptar fixtures y consumidores no HTTP con una factory de deps explícita. Resolver ciclo de tipos con `import type` y construir closure `let auth` dentro de cada creación de deps; `getAuth` llama `createAuth(deps)` una sola vez. No colocar auth directamente en rutas ni introducir imports de repository entre módulos. Session, handler y las cinco llamadas de users usan el mismo getter, sin construir en la creación de deps; `createAuth` sigue recibiendo deps y los hooks siguen registrando auditoría. Revisar todos los constructores de `Deps` y scripts para evitar una instancia persistente en llamadas fuera de HTTP. Si se desea mantener tipo de dominio independiente de Better Auth, inyectar una interfaz mínima de operaciones tipadas; evaluar coste frente al getter tipado completo.
4. Instrumentación: espiar `createAuth` con `vi.spyOn` en pool (patrón existente `test/auth/allowlist.test.ts:94`), iniciar espía tras crear fixtures; restaurarlo por prueba. Espiar también `api.getSession` en la instancia real que devuelve la factory, o envolver D1 preparado para contar SQL sobre session/user; sin reemplazar funcionalidad de auth ni introducir contadores globales en producción. Si el pool no permite espiar bindings ESM, inyectar una factory opcional en `createApp` que se captura como configuración estática y se invoca solo desde el getter por petición; no introducirla en API HTTP ni crear singletons de test. Una aserción de cero construcciones demuestra que no hubo consulta **por middleware auth**, y el espía de D1 debe comprobar cero consultas session/user para toda la petición. Restablecer espías y distinguir consultas de setup. En CA-3 comprobar identidad de instancias y contador por petición, incluso una operación de users que usa API interna.

## Decisiones

| # | Decisión | Alternativa descartada | Motivo |
|---|----------|------------------------|--------|
| 1 | Router perezoso por isolate, autorizado por ADR-0035 | Crear por petición | Reduce reconstrucción y preserva aislamiento conforme a II.4 enmendada. |
| 2 | Sesión solo admin/auth permitida | Toda API | Evita costo en health/404; mantiene barreras admin y pre-sesión auth. |
| 3 | Getter perezoso por deps | Better Auth por isolate o por cada llamada | Evita fuga de bindings y duplicación, mantiene inyección por parámetro. |
| 4 | Espías y pruebas reales de pool | Medir tiempos como test | Los contadores son deterministas y verifican semántica. |

## Archivos

| Archivo | Cambio previsto |
|---------|-----------------|
| `apps/web/src/hooks.server.ts`, `scripts/deploy-http.test.mjs` | Usar router perezoso y probar reutilización/camino real. |
| `packages/server/src/app.ts`, `packages/server/src/index.ts`, `packages/server/src/auth/session.ts` | Helper perezoso compartido y alcance de sesión; mantener composición y contratos. |
| `packages/server/src/env.ts`, `packages/server/src/http/dependencies.ts`, `packages/server/src/auth/{handler,session}.ts`, `packages/server/src/modules/users/service.ts` | Getter por petición, llamadas compartidas, tipos; adaptar creadores de deps/fixtures que lo requieran. |
| `packages/server/test/core/*`, `packages/server/test/auth/*`, `packages/server/test/helpers/*`, tests de users según necesidad | Aislamiento, contadores, permisos, cookies y regresión. |
| Coordinador: `specs/003-rendimiento-plan-gratuito/checkpoint.md`, ADR | Medición y decisiones; fuera del encargo del implementer. |

## Pruebas por criterio

| CA | Prueba | Comando |
|----|--------|---------|
| 1 | Una misma app y camino hook: dos env/bindings distintos y peticiones concurrentes/secuenciales con usuarios, DB, deps e IDs distintos; comprobar respuestas/logs sin cruces y una construcción por isolate; nueva instancia por isolate simulado. | `pnpm --filter @fo/server test`; `pnpm build && node --test scripts/deploy-http.test.mjs` |
| 2 | Espía factory y D1: health, media existente/inexistente, API 404 no admin y auth cerrada con/sin cookies, cero construcciones y consultas session/user; con cookie renovable verificar que health y API desconocida no envían renovación (U-4); fixtures fuera del conteo. | `pnpm --filter @fo/server test` |
| 3 | Auth permitido y admin, incluso acción users: una construcción máxima, identidades distintas entre peticiones, cero para rutas cerradas; espía getSession y restauración. | `pnpm --filter @fo/server test` |
| 4 | Suite existente sin debilitar aserciones; matriz 401/403/404, lista blanca/métodos, cookies deslizantes en admin y comportamiento previo de auth abierta, ausencia de renovación en rutas U-4, audit, ETag/304, noindex, 404 y errores; para admin inexistente verificar sesión y gates antes del 404. | `pnpm test` |
| 5 | Medición antes/después por coordinador según protocolo abajo. | Workers Logs, agrupación por método/ruta |
| 6 | Diff de hash y config sin cambios; smoke completo con admin de prueba nuevo. | `git diff <base> -- packages/server/src/auth/better-auth.ts pnpm-lock.yaml`; `pnpm api:smoke` en staging por coordinador |
| 7 | Calidad completa y CI deploy smoke tras merge. | `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm audit --prod --audit-level high && bash scripts/check-workflows.sh`; CI por coordinador |

**Protocolo CA-5 (coordinador):** antes de cambios desplegados y después, en ventanas identificadas con misma versión de entorno y condiciones comparables, lanzar al menos 20 GET cada uno de `/api/health`, `/media/<objeto-existente>` y `/`; además ≥20 GET autenticados de `/api/admin/categories` y `/api/admin/settings` (rutas del smoke, `scripts/api-smoke.mjs:227`, `:327`), con la misma cuenta/estado y sin registrar credenciales. Ejecutar smoke completo por separado con admin nuevo: tiene escrituras y 2FA, no repetirlo 20 veces. Consultar Workers Logs de staging por intervalo y servicio, filtrar método y ruta exactos, agrupar eventos por método/ruta y calcular cantidad, mediana y máximo de `$workers.cpuTimeMs`, incluyendo estado/errores 1102; excluir otros eventos identificadamente y registrar filtro, ventana, muestras y tabla antes/después en checkpoint del coordinador. Si la interfaz no calcula mediana, exportar únicamente método, ruta, estado y CPU y calcularla localmente. No registrar cookies, cabeceras ni tokens. Comprobar mediana ≤10 ms de las tres rutas públicas y descenso admin frente a línea base; si falta n o no se cumple, CA-5 no pasa. La línea base histórica es agregada (`specs/002-despliegue-cloudflare/checkpoint.md:16`), por lo que se requiere línea base por ruta para comparación justa.

## Riesgos

- Una closure con bindings, usuario o auth filtraría datos y permisos entre peticiones; pruebas con entornos y concurrencia son obligatorias. No compartir deps ni `ctx`.
- Pool usa Miniflare y bindings locales (`packages/server/vitest.config.ts:7`); no prueba aislamiento real ni CPU en workerd desplegado. Complementar con build/deploy smoke y staging del coordinador.
- Hay múltiples isolates y su vida es efímera: la construcción se repite por isolate; el primer match compila router. La inicialización perezosa traslada trabajo al primer request, no elimina el límite de arranque de 1 s ni garantiza CPU ≤10 ms; medir arranques fríos y calientes y revisar errores.
- Revertir U-3 resta CA-1 y puede empeorar CPU; no revierte scope de sesión ni getter por petición. No afirmar CA-5 sin medición.
- U-4 autoriza la ausencia de renovación de cookies en health y API no admin/auth; vigilar que no se extienda a admin o auth abierta. Hono modifica internamente el router solo como configuración, conforme a ADR-0035.

## Desglose propuesto

| ID | Tarea | Depende de | Archivos previstos | Criterios | Independiente |
|----|-------|------------|--------------------|-----------|---------------|
| T01 | Getter de auth por deps, compartir en session/handler/users y pruebas de conteo/aislamiento de instancias; adaptar fixtures. | Ninguna | `env.ts`, `http/dependencies.ts`, `auth/session.ts`, `auth/handler.ts`, `modules/users/service.ts`, tests auth/helpers/users | CA-2, 3, 4 | No con T02: comparten session/tests. |
| T02 | Restringir sesión, probar matriz de rutas, cookies, errores y consultas D1. | T01 | `app.ts`, `auth/session.ts` si preciso, tests core/auth | CA-2, 4 | No con T01. |
| T03 | Router perezoso compartido por hook y export default; pruebas de aislamiento/camino empaquetado. | T02 | `packages/server/src/app.ts`, `packages/server/src/index.ts`, `apps/web/src/hooks.server.ts`, `scripts/deploy-http.test.mjs`, test nuevo de aislamiento server | CA-1, 4 | No con T02: comparten `app.ts`. |

Cada tarea se prevé ≤1 día; revisión independiente e integración y calidad completa por coordinador. Medición, deploy, actualización de ADR y smoke remoto son actividades del coordinador, no tareas de implementer.

## Preguntas

- Ninguna. U-3 quedó resuelta mediante la enmienda de II.4 y ADR-0035 aceptada; U-4 precisa la excepción de renovación de cookies y CA-4 (`specs/003-rendimiento-plan-gratuito/spec.md:39`).
