# ADR-0015 — Gestión de usuarios por `/api/admin/users` sobre Better Auth

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (confirmado el 2026-11-26 23:45 CST (America/Mexico_City)); propuesta del coordinador (supuesto S-2 / P-4, feature 001)
- Fuentes: `PROYECTO.md` §3, §7.3, §10.1, §11.2 · spec y plan de la feature 001

## Contexto

El plugin `admin` de Better Auth expone por HTTP `/api/auth/admin/*` (crear
usuario, cambiar rol, bloquear, listar, poner contraseña). Pero no conoce las
reglas de "último admin" ni "no cambiar el rol propio", y no escribe en
`audit_log`. `PROYECTO.md` §7.3 sí incluye un módulo `users` y pide que las
reglas vivan en servicios (§11.2, capa 3).

## Decisión

- El módulo `users` expone:
  - `GET` y `POST /api/admin/users`;
  - `PUT /api/admin/users/:id/role`;
  - `POST /api/admin/users/:id/{ban,unban,password}`.
- Su servicio aplica las reglas y la auditoría, y llama **internamente** a `auth.api.*` de Better Auth (hash correcto, sesiones y bloqueo).
- `/api/auth/admin/*` queda **bloqueado por HTTP** con un hook `before` de Better Auth.
- Bloquear a un usuario revoca todas sus sesiones.

## Alternativas descartadas

- **Usar los endpoints del plugin y poner las reglas en hooks de Better Auth:** las reglas quedan repartidas fuera de los servicios, son difíciles de probar y la auditoría queda fuera de la capa que la debe llamar.
- **Implementación propia sin el plugin:** duplica hashing, bloqueo y revocación de sesiones.

## Consecuencias

- El panel usa `hc` para administrar usuarios y el cliente de Better Auth solo para la cuenta propia (ADR-0017).
- `PROYECTO.md` §10.1 menciona `/api/auth/*` para la gestión de usuarios: este supuesto la precisa. Si se confirma, se actualiza esa fila.

## Cómo revertir

Desbloquear `/api/auth/admin/*`, mover las reglas a hooks `before` del plugin y la auditoría a hooks `after`. El panel cambia de cliente para esas pantallas.
