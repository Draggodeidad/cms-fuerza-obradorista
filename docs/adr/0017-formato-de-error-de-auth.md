# ADR-0017 — `/api/auth/*` conserva el formato de error de Better Auth

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (confirmado el 2026-11-26 23:45 CST (America/Mexico_City)); propuesta del coordinador (P-7, feature 001)
- Fuentes: `PROYECTO.md` §10.2, §11.1 · plan 001 P-7

## Contexto

ADR-0016 fija un envelope propio. Las rutas `/api/auth/*` las responde Better
Auth con su propio formato (`{ code, message }`, con mensajes en inglés).
Normalizarlas exige interceptar cada respuesta de la librería.

## Decisión

- `/api/auth/*` responde con el formato de Better Auth. El panel usa el cliente oficial (`better-auth/svelte`) para login, 2FA, sesión, cambio de contraseña y cierre de sesiones.
- El panel traduce los `code` de Better Auth a mensajes en español en su archivo de textos (ADR-0030); nunca muestra el `message` de la librería.
- El envelope de ADR-0016 aplica a `/api/admin/*`, `/api/health` y `/media/*`.
- `docs/api/auth.md` documenta los dos formatos y los códigos que el panel debe traducir.

## Alternativas descartadas

- **Normalizar con hooks `after` de Better Auth:** frágil ante actualizaciones de la librería y fácil de dejar incompleto.

## Consecuencias

- Hay dos formatos de error, cada uno con su cliente.
- Las respuestas propias de los gates (`TWO_FACTOR_REQUIRED`, `PASSWORD_CHANGE_REQUIRED`) se dan en `/api/admin/*`, con el envelope propio.

## Cómo revertir

Agregar un hook `after` global que convierta los errores de Better Auth al envelope y actualizar `docs/api/auth.md`.
