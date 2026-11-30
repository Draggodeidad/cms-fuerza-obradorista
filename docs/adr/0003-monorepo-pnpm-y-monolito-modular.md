# ADR-0003 — Monorepo pnpm y monolito modular por capas

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §17 D-1)
- Fuentes: `PROYECTO.md` §7.3, §7.4, §8 · constitución II.2, II.3, II.4

## Contexto

Hay una sola app desplegable, pero con siete dominios (notas, álbumes, medios,
redes, ajustes, usuarios y bitácora). El panel necesita importar los esquemas
Zod en el navegador sin arrastrar código del servidor. En Workers, los bindings
solo existen dentro de cada petición.

## Decisión

- Workspaces de pnpm: `apps/web`, `packages/db` (solo Drizzle), `packages/shared` (Zod, tipos y constantes; **sin** dependencias del servidor), `packages/server` (Hono, Better Auth, módulos) y `packages/config` (tsconfig, ESLint, Prettier).
- Módulos en `packages/server/src/modules/{posts,albums,media,social,settings,users,audit}` con capas `routes → service → repository → db`:
  - `routes`: HTTP, validación Zod y rol, sin lógica de negocio;
  - `service`: reglas de negocio y auditoría;
  - `repository`: único lugar con consultas.
- Las dependencias van en un solo sentido. Un módulo **no importa el repository de otro**: llama a su service.
- Los servicios reciben sus dependencias (db, R2, actor, env) por parámetro. No hay estado de petición en el módulo: el cliente de Drizzle y Better Auth se crean por petición. (Aclaración del 2026-11-29, ADR-0035: el router de Hono, sin `env` ni datos de petición, puede reutilizarse por isolate.)
- Sin Turborepo en el MVP: `pnpm -r` y `--filter` bastan.

## Alternativas descartadas

- **Varios repositorios:** versiones cruzadas y tipos duplicados entre la API y el panel.
- **Turborepo o Nx desde el inicio:** complejidad sin necesidad con 1 app y 4 paquetes.
- **Carpetas por tipo técnico** (todas las rutas juntas, todos los servicios juntos): diluye las fronteras entre dominios.

## Consecuencias

- `packages/shared` exporta por subrutas (`@fo/shared/<archivo>`) para que nadie edite un *barrel* compartido.
- Turborepo se puede agregar si los builds se vuelven lentos.

## Verificación

`scripts/check-architecture.mjs` dentro de `pnpm lint` (feature 001, T00): falla si `routes` importa `repository`, si `repository` importa `service` o `routes`, o si un módulo importa el repository de otro.
