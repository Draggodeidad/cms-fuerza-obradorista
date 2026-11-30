# ADR-0035 — Reutilizar el router de Hono por isolate; todo lo de la petición sigue por petición

- Estado: aceptada
- Fecha: 2026-11-29
- Decidida por: usuario (feature 003, AskUserQuestion: «Sí, aclara II.4»)
- Fuentes: constitución II.4 (enmendada) · ADR-0003 · `PROYECTO.md` §7.4 · spec 003 U-3 · medición de CPU en `specs/002-despliegue-cloudflare/checkpoint.md` (22:14)

## Contexto
El sitio corre en Workers Free (10 ms de CPU por petición, ADR-0034). `apps/web/src/hooks.server.ts` llamaba a `createApp()` en cada petición a `/api/*` y `/media/*`, y reconstruía el árbol de Hono. Hono compila su router en el primer match. En Node, construir y hacer el primer match cuesta ~0.9 ms, frente a ~0.12 ms con la app ya creada. En workerd, con isolates poco calientes, la diferencia es mayor. `/media/*` es la ruta pública frecuente y está cerca del límite. La redacción original de II.4 («sin estado global de módulo») lo impedía.

## Decisión
- La app de Hono (rutas, middlewares, validadores) se crea **una vez por isolate**, de forma perezosa, y se reutiliza en cada `fetch`. No captura `env`, bindings, `deps`, usuario, `requestId` ni nada de una petición.
- Siguen **por petición**: `env`, el cliente de Drizzle, Better Auth (como mucho una instancia por petición, nunca compartida entre peticiones), `deps`, `ctx` y el usuario.
- Ninguna ruta ni middleware guarda en su closure datos de una petición. No se registran rutas después del primer `fetch`. La mutación interna de Hono al compilar su router es configuración, no datos de petición.
- (Aclaración del 2026-11-29, revisión de T03.) El `TrieRouter` de Hono 4.13.23 deja en sus nodos (`#params`, `handlerSet.params`) los parámetros del **último** match. Es estado interno del router. No se considera dato de petición compartido porque `search()` es síncrona y entrega a cada match un objeto de parámetros **nuevo**, que los matches posteriores no modifican: comprobado con 300 peticiones concurrentes, sin cruces. Una prueba de regresión sobre el router real lo vigila al actualizar Hono.

## Alternativas descartadas
- **Crear la app en cada petición:** paga la compilación del router en cada imagen y en cada llamada a la API.
- **Compartir también Better Auth o Drizzle por isolate:** capturan `env` y `deps` (hooks de auditoría): filtrarían bindings y datos entre peticiones.

## Consecuencias
- Menos CPU por petición en `/api/*` y `/media/*`.
- Queda **obligado** a partir de aquí: cada middleware o ruta nueva se revisa para que no guarde estado de petición en su closure. Las pruebas de la feature 003 (dos peticiones con entornos distintos y concurrencia sobre la misma instancia) deben seguir en verde.
- Al actualizar Hono, se revalida que `app.fetch` no comparta datos de petición entre llamadas.

## Verificación
CA-1 de la spec 003: prueba automatizada de aislamiento entre peticiones (secuencial y concurrente) sobre la instancia que devuelve `getApp()`, la misma que usa el hook. `deploy-http.test.mjs` comprueba que el hook usa `getApp()` con un `ctx` nuevo en cada petición. Prueba de regresión: los parámetros que devuelve un match del router real no cambian con matches posteriores. CA-5: medición de CPU antes y después en staging.
