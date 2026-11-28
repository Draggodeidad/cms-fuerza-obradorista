# ADR-0012 — 2FA obligatorio para admins, opcional para editores

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §17 D-A3)
- Fuentes: `PROYECTO.md` §3, §11.1, §14, §21 · spec 001 S-6

## Contexto

Una cuenta admin robada puede crear usuarios, cambiar roles y borrar
contenido. Los editores publican desde el celular durante eventos, y un segundo
factor obligatorio les agrega fricción.

## Decisión

- TOTP con app autenticadora y códigos de respaldo (plugin `twoFactor`).
- **Admin:** el 2FA es obligatorio. Un admin sin 2FA solo puede usar `/admin/cuenta`. En la API, `/api/auth/*` sigue disponible para activarlo, pero **todo** `/api/admin/*` responde 403 `TWO_FACTOR_REQUIRED`.
- Un admin no puede desactivar su propio 2FA, porque eso dejaría de cumplir la regla.
- **Editor:** el 2FA es opcional; puede activarlo y desactivarlo.

## Alternativas descartadas

- **2FA para todos:** fricción para los editores en campo.
- **2FA opcional para todos:** deja sin protección a las cuentas de mayor impacto.
- **WebAuthn / passkeys:** mejor experiencia, pero más complejo; queda para después del MVP.

## Consecuencias

- El primer admin (`db:seed-admin`) nace sin 2FA: su primer paso es configurarlo.
- Si un admin pierde el dispositivo, usa un código de respaldo. Si pierde todo y es el único admin, la recuperación exige operar la BD. Por eso **se recomienda tener al menos dos admins**.
- Las pruebas distinguen `asAdmin()` (con 2FA) de `asAdminWithout2FA()` (feature 001, T05).
