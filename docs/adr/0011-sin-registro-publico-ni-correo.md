# ADR-0011 — Sin registro público ni correo: el admin crea cuentas con contraseña temporal

- Estado: aceptada (con un detalle en supuesto, S-7)
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §17 D-3 y D-A4)
- Fuentes: `PROYECTO.md` §3, §11.1, §22 · spec 001 S-7

## Contexto

Solo el equipo del partido usa el panel. Sin dominio no hay correo
transaccional, así que no hay invitaciones ni "olvidé mi contraseña".

## Decisión

- El registro público está desactivado (`disableSignUp`) y la ruta de registro queda bloqueada por HTTP.
- El admin crea cada cuenta con una **contraseña temporal** y la comunica por un canal seguro. El usuario **debe cambiarla en su primer inicio de sesión**.
- *(Supuesto S-7)* Ese "debe" se guarda en la columna `user.must_change_password` (0/1). Se marca al crear la cuenta y al restablecer la contraseña. Mientras valga 1, `/api/admin/*` responde 403 `PASSWORD_CHANGE_REQUIRED`. `change-password` la limpia.
- No hay recuperación por correo. Si alguien olvida su contraseña, un admin la restablece (queda en la bitácora).
- Con dominio y correo se agregan invitaciones y recuperación (`PROYECTO.md` §22).

## Alternativas descartadas

- **Registro público con aprobación:** expone una superficie de ataque que no hace falta.
- **Enlaces mágicos:** requieren correo.
- **Contraseñas definitivas puestas por el admin:** el admin conocería la contraseña de los demás.

## Consecuencias

- `database.sql` y la migración inicial incluyen `must_change_password` (feature 001, T01). No estaba en el esquema de referencia original.
- El panel debe llevar al usuario a `/admin/cuenta` cuando reciba `PASSWORD_CHANGE_REQUIRED`.

## Cómo revertir (S-7)

Reemplazar la columna por otro mecanismo (por ejemplo, la fecha del último cambio de contraseña) con una migración en dos pasos.
