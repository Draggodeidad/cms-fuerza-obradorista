# ADR-0010 — Autenticación con Better Auth y sesiones en D1

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §6, §11.1)
- Fuentes: `PROYECTO.md` §11.1, §14 (cuentas, sesiones), §21 · constitución III

## Contexto

Hacen falta sesiones seguras, dos roles, bloqueo de cuentas, 2FA, captcha y
límite de intentos en un entorno sin memoria compartida entre instancias. Una
cuenta robada permite publicar contenido falso (riesgo alto, §21).

## Decisión

- **Better Auth** con correo y contraseña, y los plugins `admin` (roles, bloqueo), `twoFactor` (ADR-0012) y `captcha` (ADR-0013).
- La instancia se crea **por petición** con una *factory* que recibe `env`, sobre el adaptador Drizzle y D1.
- **Sesiones** en D1:
  - cookie `HttpOnly`, `Secure` y `SameSite=Lax`;
  - duran 7 días, con renovación deslizante;
  - se puede cerrar sesión en todos los dispositivos.
  `trustedOrigins` desde `BETTER_AUTH_URL` protege contra CSRF.
- **Contraseñas:** mínimo 12 caracteres; el hash lo hace Better Auth (scrypt).
- **Límite de intentos:** el de Better Auth, con `storage: "database"` (tabla `rate_limit`), habilitado en todos los entornos y con la IP tomada de `cf-connecting-ip`. Con dominio se suma el Rate Limiting de Cloudflare sobre `/api/auth/*`. *(Supuesto S-11: 5 intentos por minuto por IP en `sign-in`.)*
- El **primer admin** se crea con `pnpm db:seed-admin`, que usa la API de Better Auth para que el hash sea correcto. El script lee las credenciales del entorno o de un prompt, nunca de argumentos.

## Alternativas descartadas

- **Lucia:** discontinuada como librería.
- **Auth.js:** orientada a OAuth; su soporte de credenciales y D1 es limitado.
- **Implementación propia:** demasiado riesgo en hashing, sesiones y TOTP.
- **Cloudflare Access:** protege el acceso, pero no da roles de aplicación ni bitácora por usuario.

## Consecuencias

- Las tablas de auth siguen lo que pide la librería (ADR-0007).
- El costo de CPU de scrypt justifica Workers Paid en producción (ADR-0004).
- Las actualizaciones de Better Auth se fijan por versión y pasan por pruebas de integración (§21).
- La gestión de usuarios usa la API interna de la librería detrás de reglas propias (ADR-0015).
