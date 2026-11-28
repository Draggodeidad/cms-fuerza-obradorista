# ADR-0016 — Convenciones de la API HTTP

- Estado: aceptada (formato de fechas en supuesto, S-5)
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §10.2)
- Fuentes: `PROYECTO.md` §10, §14 (errores) · constitución III.1 · spec 001 §Convenciones, S-5

## Contexto

El panel y, en el futuro, otros clientes necesitan respuestas predecibles. Los
mensajes deben poder mostrarse tal cual al usuario no técnico. Dos editores
pueden abrir la misma nota.

## Decisión

- Base `/api`. Todo es JSON, salvo la subida de imágenes (`multipart/form-data`).
- **Validación:** toda entrada (params, query y body) pasa por Zod con `@hono/zod-validator`. Sin excepciones.
- **Errores:** forma única `{ "error": { "code", "message", "details"? } }`.
  - `code` es estable y legible por máquina; el catálogo vive en `@fo/shared/errors` con su estado HTTP.
  - `message` va en español y se puede mostrar.
  - En producción nunca se exponen trazas.
- **Estados HTTP:** 200/201/204 · 400 validación · 401 sin sesión · 403 sin permiso · 404 · 409 conflicto · 413 archivo grande · 415 tipo no permitido · 429 límite · 500 genérico.
- **Paginación:** `page` y `pageSize` (máximo 50). Respuesta `{ items, page, pageSize, total }`.
- **Concurrencia optimista:** los `PATCH`/`PUT` de recursos editables reciben el `updatedAt` leído. Si no coincide → 409 `EDIT_CONFLICT` ("Otra persona modificó esta nota").
- **Middleware común:** request-id, logging estructurado (ADR-0027), `secureHeaders`, sesión, `requireRole` (ADR-0014) y manejo central de errores. Toda respuesta de `/api/*` lleva `Cache-Control: private, no-store`.
- *(Supuesto S-5)* Las fechas en JSON van como cadenas ISO 8601 UTC con milisegundos; los IDs, como cadenas.
- El tipo `AppType` de la app de Hono es el contrato tipado del cliente `hc`.

## Alternativas descartadas

- **`application/problem+json` (RFC 9457):** válido, pero `PROYECTO.md` ya fijó un envelope más simple y el panel es el único cliente.
- **GraphQL o tRPC:** `hc` ya da RPC tipado sin otra capa.
- **`ETag` / `If-Match` para concurrencia:** equivalente, pero `updatedAt` en el formulario es más simple para el panel.

## Consecuencias

- Todo código de error nuevo entra al catálogo compartido antes de usarse.
- `/api/auth/*` es la excepción documentada al envelope (ADR-0017).
- Los contratos y ejemplos por módulo viven en `docs/api/`.

## Cómo revertir (S-5)

Cambiar el serializador de fechas en `packages/shared` (números en milisegundos) y los esquemas de respuesta.
