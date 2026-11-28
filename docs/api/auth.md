# Autenticación y cuenta

Better Auth **1.7.28** atiende `/api/auth/*`; el panel usa su cliente oficial.
Los errores de auth son `{ code, message }`, con la excepción del limitador de
la versión instalada, que devuelve 429 `{ message }` y `X-Retry-After` (segundos).
La UI traduce `code` a español y trata 429 por estado HTTP; no muestra los textos
en inglés. Los gates de `/api/admin/*` conservan `{ error: { code, message } }`.
Todas las respuestas API llevan `x-request-id`, cabeceras de seguridad y
`Cache-Control: private, no-store`.

## Endpoints disponibles por HTTP

La lista blanca comprueba el método y la ruta exactos antes de invocar Better
Auth. Estas son las únicas combinaciones disponibles bajo `/api/auth`:

| Método | Ruta                             |
| ------ | -------------------------------- |
| POST   | `/sign-in/email`                 |
| POST   | `/sign-out`                      |
| GET    | `/get-session`                   |
| POST   | `/two-factor/enable`             |
| POST   | `/two-factor/disable`            |
| POST   | `/two-factor/verify-totp`        |
| POST   | `/two-factor/verify-backup-code` |
| POST   | `/change-password`               |
| POST   | `/revoke-other-sessions`         |

Cualquier otra combinación devuelve 404
`{ code: 'NOT_FOUND', message: 'Not found' }`, sin auditoría ni llamada a Better
Auth. También se rechazan mayúsculas, barra final, dobles barras, segmentos
`.`/`..` y rutas codificadas (incluidos `%2e` y `%2F`); no se normalizan para
habilitar rutas alternativas. Los parámetros de consulta no cambian la ruta.

## Primer admin local

Desde la raíz, ejecuta `pnpm db:migrate:local` y después `pnpm db:seed-admin`.
Crea antes `apps/web/.dev.vars` copiando `.dev.vars.example` de la raíz y
sustituye `BETTER_AUTH_SECRET` por un secreto aleatorio local de al menos 32
caracteres. El archivo está ignorado y nunca debe subirse.

El seed lee `ADMIN_EMAIL` y `ADMIN_PASSWORD` del entorno o los solicita de forma
interactiva (contraseña oculta); no acepta argumentos. Exige correo válido y
contraseña de 12–128 caracteres. Solo escribe en la D1 local del worktree, con
la misma persistencia que Vite/Wrangler en `apps/web/.wrangler/state/v3`;
`remoteBindings: false`. Una cuenta existente produce un error claro y no se
cambia. La cuenta nueva tiene `role = admin`, `mustChangePassword = true` y
2FA desactivado. El hash lo genera la API interna de Better Auth con scrypt.

Para empezar desde cero, elimina únicamente el estado local de desarrollo
(`apps/web/.wrangler`) antes de migrar; esto borra sus datos locales.
Para la comprobación del worker T05, el puerto es **5315**:

```sh
cd apps/web
pnpm exec vite dev --host 127.0.0.1 --port 5315 --strictPort
```

Si se cambia el puerto, ajusta `BETTER_AUTH_URL` en el archivo local al origen
usado (por ejemplo `http://127.0.0.1:5315`). El mismo origen debe enviarse en
`Origin`. Las claves públicas de prueba de Turnstile solo son para desarrollo.
Detén Vite al terminar la comprobación.

## Login y primer ingreso

1. Obtén un token nuevo del widget Turnstile y envíalo como
   `x-captcha-response` a `POST /api/auth/sign-in/email` con `{ email, password }`.
2. Sin 2FA, la respuesta crea la cookie de sesión. Con 2FA responde
   `{ twoFactorRedirect: true, twoFactorMethods: [...] }`; todavía **no hay sesión**.
3. Completa `POST /api/auth/two-factor/verify-totp` con `{ code }` o
   `/two-factor/verify-backup-code` con `{ code }`. El código de respaldo se
   consume y no puede reutilizarse. Solo entonces se registra el login final.
4. Lee `GET /api/auth/get-session`: contiene `user.role`,
   `user.twoFactorEnabled` y `user.mustChangePassword`.
5. Con contraseña temporal, cambia la contraseña en la pantalla de cuenta.
   Un admin también debe activar 2FA antes de entrar al panel.

Sin token se responde 400 `MISSING_RESPONSE`; con token rechazado,
403 `VERIFICATION_FAILED`. Credenciales inválidas: 401
`INVALID_EMAIL_OR_PASSWORD`; cuenta bloqueada: 403 `BANNED_USER`.
Una verificación incorrecta de TOTP responde `INVALID_CODE`.

```ts
import { createAuthClient } from 'better-auth/svelte';
import { twoFactorClient } from 'better-auth/client/plugins';

const auth = createAuthClient({ plugins: [twoFactorClient()] });

const result = await auth.signIn.email({
  email,
  password,
  fetchOptions: { headers: { 'x-captcha-response': turnstileToken } },
});
if (result.data && 'twoFactorRedirect' in result.data) {
  // Mostrar el formulario de segundo factor.
  await auth.twoFactor.verifyTotp({ code });
  // Alternativa: await auth.twoFactor.verifyBackupCode({ code: backupCode });
}
const session = await auth.getSession();
```

Cookies `HttpOnly`, `SameSite=Lax`, `Secure` en HTTPS (HTTP local permitido).
Sesiones en D1 por siete días, con renovación diaria durante el uso. Los cambios
de rol, bloqueo y contraseña temporal se consultan desde D1, sin caché de cookie.
Los orígenes confiables se obtienen solo de `BETTER_AUTH_URL`.

## Cambio de contraseña y 2FA

`POST /api/auth/change-password` exige sesión, contraseña actual y Turnstile.
Solo al tener éxito limpia `mustChangePassword`; un fallo conserva el gate.
Obtén un token Turnstile nuevo por operación; no reutilices el del login.

```ts
await auth.changePassword({
  currentPassword,
  newPassword, // 12–128 caracteres
  revokeOtherSessions: true,
  fetchOptions: { headers: { 'x-captcha-response': freshTurnstileToken } },
});

const enrollment = await auth.twoFactor.enable({ password: newPassword });
// Mostrar enrollment.data.totpURI como QR y guardar backupCodes en lugar seguro.
// La activación no está completa hasta verificar un código de la app:
await auth.twoFactor.verifyTotp({ code });
```

El admin no puede usar `/two-factor/disable`: recibe 403 `TWO_FACTOR_REQUIRED`,
incluso si conoce su contraseña. El editor puede desactivar su 2FA con
`auth.twoFactor.disable({ password })`. No hay envío de códigos por correo.

## Sesiones y permisos

```ts
await auth.revokeOtherSessions();
await auth.signOut();
```

Todo `/api/admin/*` exige globalmente al menos editor y aplica, en este orden:
401 `UNAUTHENTICATED`; admin sin 2FA → 403 `TWO_FACTOR_REQUIRED`; contraseña
temporal → 403 `PASSWORD_CHANGE_REQUIRED`. Si ambas condiciones coinciden,
2FA tiene prioridad; la cuenta puede cambiar contraseña y configurar 2FA en
`/api/auth/*`, fuera de los gates. Cada endpoint de módulo **debe** declarar
además `requireRole('editor')` o `requireRole('admin')`; editor en ruta solo admin
recibe 403 `FORBIDDEN`. Un rol desconocido no se convierte en editor.

El limitador de Better Auth está activo en todos los entornos y usa D1
(`rate_limit`). Permite cinco peticiones por minuto por IP y por endpoint en
`sign-in/*` y `two-factor/*`; cubre también intentos con captcha inválido.
Solo confía en `cf-connecting-ip`, que Cloudflare sobrescribe. Si falta esa
cabecera, la librería usa un contador compartido por endpoint; no confía en
`x-forwarded-for` aportado por el cliente. El plugin aplica además sus límites
por desafío y por cuenta de 2FA. No se usa memoria de módulo para persistencia.

## Auditoría

`POST /api/auth/sign-out` registra `logout`; `login` se registra al completar la
autenticación y `login_failed` incluye el correo intentado (también para rechazos
de captcha o límite de intentos), sin contraseñas ni tokens.
Los rechazos de ambos verificadores durante un login pendiente registran también
`login_failed`, incluso un 429, con `metadata: { step: "two_factor" }`. El usuario
y correo se resuelven desde el desafío firmado y vigente; si no se puede validar,
quedan en null. Los códigos y cookies no se guardan. La configuración de 2FA con
sesión activa no se considera un intento de login.

Las siguientes mutaciones con sesión dejan exactamente una fila `update` en
`audit_log` cuando responden 2xx. Se conserva el ID y una copia del correo del
actor, su IP y un resumen en español. La escritura se espera en la misma petición.

| POST `/api/auth/…`                            | Entidad              | `metadata.change`               |
| --------------------------------------------- | -------------------- | ------------------------------- |
| `two-factor/enable`                           | `user`, ID del actor | `two_factor_enrollment_started` |
| `two-factor/verify-totp` al confirmar el alta | `user`, ID del actor | `two_factor_enabled`            |
| `two-factor/disable`                          | `user`, ID del actor | `two_factor_disabled`           |
| `change-password`                             | `user`, ID del actor | `password_changed`              |
| `revoke-other-sessions`                       | `session`            | `revoke_other_sessions`         |

La confirmación exige sesión previa y 2FA aún desactivado; una comprobación
posterior de TOTP no vuelve a registrar el alta. Un intento fallido no genera
`update`. Los metadatos solo contienen el valor fijo de `change`: nunca cuerpos
de petición o respuesta, contraseñas, secretos, URI TOTP ni códigos de respaldo.

## Rutas cerradas y gestión de usuarios

Solo los nueve endpoints de la lista blanca están disponibles por HTTP. Esto
excluye `sign-up/*`, `admin/*`, recuperación y verificación por correo,
`list-sessions`, `revoke-session`, `revoke-sessions`, `update-user`, `change-email`,
`delete-user` y `two-factor/generate-backup-codes`, entre otros endpoints internos
de la librería: todos responden 404. No hay registro público ni recuperación por
correo. Además `disableSignUp` impide registro por API interna.

El módulo users (T08) usa la API **interna** `createAuth(deps).api.*`, disponible
para crear cuentas, aplicar roles, bloqueo y restablecer contraseñas detrás de
sus reglas de negocio. Las llamadas internas no usan el handler HTTP ni su
limitador/captcha. Deben validar entradas (incluida longitud mínima de contraseña:
`admin.createUser` no la comprueba), imponer permisos, reglas de último admin y
auditar la acción. Deben marcar `mustChangePassword: true` al crear/restablecer,
y revocar sesiones al bloquear/restablecer; nunca habilitar el plugin admin por
HTTP. No se deben retener instancias de auth o bindings entre peticiones.

## Pruebas y compatibilidad del esquema

`pnpm --filter @fo/server test -- auth` usa D1 y logins reales, incluido TOTP.
`test/helpers/auth.ts` documenta fixtures reutilizables: instala el interceptor
estricto de siteverify y crea una sesión por rol en `beforeAll`; restáuralo en
`afterAll`. Toda otra llamada fetch inesperada falla, sin tráfico externo.

El generador instalado (`@better-auth/cli` 1.4.21) lee la configuración del
runtime 1.7.28. Su salida pide `verified`, `failedVerificationCount` y
`lockedUntil` en `two_factor` e índice sobre `secret`; se incorporaron en la
migración aditiva `0002_auth_two_factor.sql` y en `database.sql`. Se conservan los
checks y defaults de negocio de Drizzle. La librería no requiere relaciones de
Drizzle para este adaptador, que se usa sin joins ni transacciones SQL de D1.
