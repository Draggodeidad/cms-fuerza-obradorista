# Usuarios

Base `/api/admin/users`. Todos los endpoints requieren **admin**, sesión válida,
2FA activo y contraseña definitiva. Se usa el envelope y la paginación de
[convenciones](./README.md). Las cuentas se gestionan internamente mediante
Better Auth; `/api/auth/admin/*` permanece cerrado por HTTP.

El DTO de usuario contiene únicamente `id`, `name`, `email`, `role`, `banned`,
`twoFactorEnabled`, `mustChangePassword`, `createdAt` y `updatedAt`. Nunca contiene
hashes, contraseñas, secretos de 2FA ni tokens. Los IDs de Better Auth son opacos;
no se exige UUID para `:id`. Las fechas se serializan con `isoDate` (UTC).

Ejemplo de usuario (fechas ilustradas mediante `isoDate(0)`):

```json
{
  "id": "better-auth-user-id",
  "name": "María López",
  "email": "maria@example.test",
  "role": "editor",
  "banned": false,
  "twoFactorEnabled": false,
  "mustChangePassword": true,
  "createdAt": "1970-01-01T00:00:00.000Z",
  "updatedAt": "1970-01-01T00:00:00.000Z"
}
```

Los cuerpos son estrictos: campos desconocidos producen 400 `VALIDATION_ERROR`.
Los endpoints que reciben JSON exigen `Content-Type: application/json`.
Los errores comunes de **cada endpoint** son:

| HTTP | Código                     | Condición                                 |
| ---- | -------------------------- | ----------------------------------------- |
| 400  | `VALIDATION_ERROR`         | Parámetros, query o JSON inválidos.       |
| 401  | `UNAUTHENTICATED`          | No hay sesión vigente.                    |
| 403  | `FORBIDDEN`                | La sesión pertenece a un editor.          |
| 403  | `TWO_FACTOR_REQUIRED`      | Admin sin 2FA.                            |
| 403  | `PASSWORD_CHANGE_REQUIRED` | Contraseña temporal pendiente de cambiar. |
| 500  | `INTERNAL_ERROR`           | Fallo inesperado, sin detalles internos.  |

## GET /api/admin/users

Rol: **admin**. Sin cuerpo. Query opcional:

| Campo      | Validación / efecto                                                                             |
| ---------- | ----------------------------------------------------------------------------------------------- |
| `q`        | Hasta 200 caracteres; busca una subcadena literal en nombre o correo sin distinguir mayúsculas. |
| `role`     | `admin` o `editor`.                                                                             |
| `banned`   | `true` o `false`, sin coerción de otras cadenas.                                                |
| `page`     | Entero ≥ 1, predeterminado 1.                                                                   |
| `pageSize` | Entero 1–50, predeterminado 20.                                                                 |

Los filtros se combinan. Orden: creación descendente, después ID descendente.
`total` cuenta coincidencias antes de paginar; una página fuera de rango está vacía.
Query desconocida produce 400 `VALIDATION_ERROR`.

```http
GET /api/admin/users?q=maria&role=editor&banned=false&page=1&pageSize=20
```

Respuesta **200** (cada elemento usa el DTO completo anterior):

```json
{ "items": [], "page": 1, "pageSize": 20, "total": 0 }
```

Errores: los comunes. El listado no genera una acción de modificación en bitácora.

## POST /api/admin/users

Rol: **admin**. Sin query. Cuerpo:

```json
{
  "name": "María López",
  "email": "maria@example.test",
  "role": "editor",
  "password": "TEMPORAL_SOLO_EJEMPLO_123"
}
```

`name`: 1–200 caracteres tras recortar extremos. Correo válido, máximo 254;
se convierte a minúsculas. `role`: `admin` o `editor`. `password`: temporal de
12–128 caracteres; se entrega por un canal seguro al destinatario. No se envía
correo automático. Los campos son obligatorios.

Respuesta **201**: DTO completo del ejemplo, con `mustChangePassword: true` y
`twoFactorEnabled: false`, incluso al crear un admin. La contraseña se guarda
mediante el hash de Better Auth y no se devuelve.

Errores: los comunes y **409 `CONFLICT`** si el correo ya existe, sin distinguir
mayúsculas. Bitácora: `create` sobre `user`.

## PUT /api/admin/users/:id/role

Rol: **admin**. Sin query. Cuerpo:

```json
{ "role": "admin" }
```

Respuesta **200**: DTO del usuario con `role: "admin"`. No exige `updatedAt`.
La cuenta propia no puede cambiar de rol. Quitar el rol al último admin activo
produce `LAST_ADMIN`; la comprobación final se hace junto al UPDATE en D1 para
cubrir operaciones concurrentes. Un admin bloqueado no cuenta como activo.

Errores: los comunes, **404 `NOT_FOUND`**, **403 `SELF_ACTION_FORBIDDEN`**,
**409 `LAST_ADMIN`**. La prohibición de cuenta propia se comprueba primero, incluso
si es el último admin. Bitácora: `role_change`, con roles anterior y nuevo.

## POST /api/admin/users/:id/ban

Rol: **admin**. Sin query. Cuerpo JSON vacío:

```json
{}
```

Respuesta **200**: DTO del usuario con `banned: true`. El bloqueo es indefinido;
Better Auth revoca todas sus sesiones. Sus cookies dejan de permitir acceso y
un nuevo login se rechaza hasta desbloquear la cuenta. No se permite bloquear
la cuenta propia ni al último admin activo, también bajo concurrencia.

Errores: los comunes, **404 `NOT_FOUND`**, **403 `SELF_ACTION_FORBIDDEN`**,
**409 `LAST_ADMIN`**. Bitácora: `ban` sobre `user`.

## POST /api/admin/users/:id/unban

Rol: **admin**. Sin query. Cuerpo JSON vacío:

```json
{}
```

Respuesta **200**: DTO del usuario con `banned: false`. No recupera sesiones
revocadas; el usuario debe iniciar sesión de nuevo.

Errores: los comunes y **404 `NOT_FOUND`**. Bitácora: `unban` sobre `user`.

## POST /api/admin/users/:id/password

Rol: **admin**. Sin query. Cuerpo:

```json
{ "password": "OTRA_TEMPORAL_SOLO_EJEMPLO_456" }
```

Contraseña temporal nueva de 12–128 caracteres. Respuesta **200**: DTO del usuario
con `mustChangePassword: true`. Se reemplaza el hash mediante Better Auth y se
revocan todas las sesiones. La contraseña anterior deja de funcionar; tras el
siguiente login, debe cambiar la temporal en `/api/auth/change-password`.
El restablecimiento de la cuenta propia también revoca la sesión actual.

Errores: los comunes y **404 `NOT_FOUND`**. Bitácora: `update` sobre `user`, con
`metadata: { "change": "password_reset" }`.

Todas las acciones auditadas incluyen `user_id` y la instantánea `user_email`
del admin actor. Ningún metadata incluye contraseñas, hashes, cookies ni tokens.
Los errores de negocio usan el envelope, por ejemplo:

```json
{
  "error": {
    "code": "LAST_ADMIN",
    "message": "Debe quedar al menos una cuenta administradora activa."
  }
}
```
