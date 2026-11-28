# ADR-0013 — Turnstile en el login y en los endpoints sensibles de auth

- Estado: aceptada (lista de endpoints en supuesto, S-6)
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §17 D-A5)
- Fuentes: `PROYECTO.md` §11.3, §14 · spec 001 S-6

## Contexto

El login es el blanco principal de bots y de ataques de diccionario. En el MVP
no hay formularios públicos.

## Decisión

- Widget de Turnstile visible (modo *managed*) en `/admin/login`.
- **La verificación se hace en el servidor** contra `siteverify`, mediante el plugin `captcha` de Better Auth. El token llega en la cabecera `x-captcha-response`. Un token sin verificar no vale nada.
- *(Supuesto S-6)* Endpoints protegidos: `sign-in/email` y `change-password`. Los endpoints `two-factor/*` quedan cubiertos por el límite de intentos (ADR-0010).
- Hay claves de prueba de Cloudflare para desarrollo y E2E. Las reales van como var (`TURNSTILE_SITE_KEY`) y secreto (`TURNSTILE_SECRET_KEY`).
- Cualquier formulario público futuro (contacto, afiliación) lleva Turnstile desde el inicio.

## Alternativas descartadas

- **reCAPTCHA:** rastreo de Google y peor privacidad.
- **hCaptcha:** otro proveedor más; Turnstile ya viene con la plataforma (ADR-0004).
- **Solo límite de intentos:** no detiene ataques distribuidos desde muchas IPs.

## Consecuencias

- Las pruebas no llaman a la red: `siteverify` se intercepta (ADR-0028).
- La CSP debe permitir `challenges.cloudflare.com` (ADR-0026).

## Cómo revertir (S-6)

Ajustar la lista de `endpoints` del plugin `captcha`.
