# ADR-0014 — Autorización en tres capas; `requireRole` es la barrera real

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §3, §11.2; §17 D-3, D-A1)
- Fuentes: `PROYECTO.md` §3, §11.2, §14 (mínimo privilegio) · constitución III.2, IV.2

## Contexto

Hay dos roles. El editor publica directamente (D-A1), pero no borra ni toca la
configuración. Ocultar botones en la UI no protege nada.

## Decisión

1. **`hooks.server.ts`:** quien entra a `/admin/*` sin sesión es redirigido a `/admin/login`. Es comodidad, **no** seguridad.
2. **Middleware de Hono `requireRole('editor' | 'admin')`:** cada endpoint `/api/admin/*` declara su rol mínimo. **Esta es la barrera real.** Sin sesión → 401 `UNAUTHENTICATED`; sin rol suficiente → 403 `FORBIDDEN`. Aquí también aplican los gates de 2FA (ADR-0012) y de contraseña temporal (ADR-0011).
3. **Servicios:** las reglas de negocio. Siempre queda al menos un admin activo (409 `LAST_ADMIN`) y nadie cambia su propio rol ni se bloquea a sí mismo (403 `SELF_ACTION_FORBIDDEN`).

La matriz de permisos es la de `PROYECTO.md` §3. Solo admin puede:
- borrar notas, álbumes e imágenes;
- gestionar redes, datos del sitio, categorías y usuarios;
- ver la bitácora.

## Alternativas descartadas

- **Autorizar solo en la UI o en el hook:** cualquiera con una herramienta HTTP la salta.
- **ACL por recurso:** demasiado para dos roles fijos.

## Consecuencias

- Todo endpoint nuevo trae su prueba de permisos: sin sesión, editor y admin (constitución IV.2).
- El endurecimiento verifica una matriz completa de todas las rutas de `AppType` (feature 001, T16).
