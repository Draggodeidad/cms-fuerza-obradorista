# ADR-0027 — Observabilidad con logs JSON estructurados

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §16.5)
- Fuentes: `PROYECTO.md` §14 (errores), §16.5 · constitución III.3

## Contexto

Cuando algo falla en producción hay que poder rastrearlo sin exponer detalles
al usuario y sin filtrar credenciales a los logs.

## Decisión

- **Workers Logs** activado (`observability` en `wrangler.jsonc`).
- Una línea de log JSON por petición: `requestId`, `method`, `path`, `status`, `durationMs` y `userId` si hay sesión.
- Los errores se registran con `requestId` y la traza **solo en el log**. La respuesta lleva `x-request-id` para que el usuario pueda reportarlo.
- **Nunca** se registran contraseñas, tokens, cookies, la cabecera `Authorization` ni los cuerpos de las peticiones.
- Alertas básicas de Cloudflare ante errores 5xx. Sentry queda como opción después del MVP.

## Alternativas descartadas

- **Sentry desde el inicio:** costo, otra integración y riesgo de enviar datos personales.
- **Logs de texto libre:** no se pueden filtrar ni consultar.

## Consecuencias

- El logger vive en `packages/server/src/http/` y es el único que escribe en la consola.

## Verificación

CA-5 y CA-18 de la feature 001: una prueba envía una contraseña, una cookie y un token conocidos y comprueba que no aparecen en ninguna línea de log.
