# ADR-0038 — La lectura de sesión queda fuera del límite de intentos de Better Auth

- Estado: supuesto
- Fecha: 2026-12-04
- Decidida por: coordinador (feature 004, T55)
- Fuentes: revisión `checkpoints/T55-review.md` (hallazgos verificados por el coordinador), ADR-0010 (límite de intentos con `storage: "database"`), ADR-0013, ADR-0036 (guardia por layouts) · `specs/004-frontend-mvp/checkpoints/T55.md` y `T55-review.md`

## Contexto
ADR-0010 activa el límite de intentos de Better Auth en todos los entornos. Además de las reglas propias de `/sign-in/*` y `/two-factor/*`, Better Auth aplica una regla por defecto a **todas** las rutas de `/api/auth/*`, también a `/get-session`. El panel lee la sesión en el `load` del servidor en cada navegación (ADR-0036); con una IP compartida (la suite E2E, o una oficina detrás de una misma salida), la lectura recibía 429 y `readSession` lo convertía en un 500 del panel (T55: 150 lecturas desde una IP reproducen el 429). `hooks.server.ts` (`handleFetch`) reenvía la IP del cliente en las peticiones internas, así que toda la suite E2E comparte la cubeta `IP|/get-session`.

## Decisión
- `customRules['/get-session'] = false` en `packages/server/src/auth/better-auth.ts`: la lectura de sesión no consume ni comprueba el límite de intentos.
- `/sign-in/*` y `/two-factor/*` conservan su límite (5 intentos por ventana, supuesto S-11); el resto de rutas de `/api/auth/*` sigue con la regla por defecto.
- `readSession` incluye el código HTTP en su error para que un fallo futuro sea diagnosticable.

## Alternativas descartadas
- **Reintentar la lectura en el cliente o en el `load`:** oculta el 429 y multiplica las peticiones.
- **Subir el límite por defecto para todo `/api/auth/*`:** debilita la protección de rutas que sí verifican credenciales.
- **Desactivar el límite en desarrollo:** la suite dejaría de probar la configuración real.

## Consecuencias
- `get-session` no verifica credenciales: solo valida la cookie existente. Sin cookie firmada responde sin consultar D1; con cookie firmada hace una lectura de sesión.
- El límite no protegía el coste de D1: con `storage: "database"`, Better Auth 1.7.28 lee la fila de `rate_limit` en **cada** petición (también en las que rechaza con 429) y la crea o actualiza en las admitidas (`dist/api/rate-limiter/index.mjs`). Quitarlo de `get-session` reduce las operaciones en D1 por petición: elimina la fila de `rate_limit` y deja solo la lectura de la sesión.
- La protección contra el abuso por volumen (un titular de sesión o una cookie robada repitiendo lecturas) corresponde al perímetro: la regla de Rate Limiting de Cloudflare sobre `/api/auth/*` prevista en ADR-0010, que se verifica en la feature de despliegue.
- Las rutas que verifican credenciales siguen igual de protegidas.

## Verificación
`pnpm --filter @fo/server test -- auth` (110 lecturas desde una IP → 200; límites de inicio de sesión y 2FA intactos) y `apps/web/e2e/t55-session.e2e.ts`.

## Cómo revertir
Quitar la regla `'/get-session': false`; entonces la lectura de sesión del panel debe tolerar el 429 de otra forma (p. ej. redirigir al inicio de sesión con aviso) y la suite E2E necesita IPs distintas por prueba.
