# ADR-0002 — Una sola app SvelteKit en un Worker, con Hono en `/api`

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §17 D-1)
- Fuentes: `PROYECTO.md` §6, §7.1, §7.2, §13.3 · constitución II.1, II.5

## Contexto

El portal tiene tres superficies: el sitio público, el panel `/admin` y una API
para el panel. El costo debe ser casi cero (constitución I.5) y el sitio debe
ser rápido en el celular (I.2). Un despliegue y una sola cookie de sesión
simplifican la operación.

## Decisión

- Una app SvelteKit (`apps/web`) con `@sveltejs/adapter-cloudflare` se despliega como **un** Worker con Static Assets.
- `hooks.server.ts` pasa `/api/*` y `/media/*` a la app de Hono (`packages/server`) antes del ruteo de SvelteKit, con `platform.env` y el contexto de ejecución.
- Las páginas públicas **no** llaman a la API por HTTP: sus `load` del servidor llaman directo a la capa de servicios (ADR-0025).
- El panel lee y escribe por la API de Hono con el cliente RPC tipado `hc` (`AppType`), sin duplicar tipos.
- Las páginas públicas llevan el mínimo de JavaScript; Tiptap y el código del panel solo se cargan en `/admin`.

## Alternativas descartadas

- **Dos Workers (sitio y API):** dos despliegues, cookies entre orígenes y CORS.
- **Solo endpoints de SvelteKit (`+server.ts`):** se pierden los middlewares de Hono y el cliente `hc` tipado.
- **Panel como SPA aparte:** más JavaScript, dos sesiones y dos despliegues.

## Consecuencias

- Un solo `wrangler.jsonc` con todos los bindings. El sitio y la API comparten el límite de CPU por petición (ADR-0004).
- La API se puede probar sola (`app.request`) sin levantar SvelteKit.
- Al conectar el dominio hay un solo *custom domain* que configurar (ADR-0005).

## Verificación

CA-1 de la feature 001: `GET /api/health` responde a través de `hooks.server.ts`.

## Nota de implementación (2026-11-28, coordinador)

Desde SvelteKit 3 / `@sveltejs/adapter-cloudflare` ≥ 8 ya no existe `platform`: el hook obtiene
los bindings con `env` de `cloudflare:workers` y el contexto con `waitUntil` del mismo módulo, y
crea un objeto `ctx` nuevo en cada petición para Hono (feature 001, T17; guía oficial de migración a
SvelteKit 3). La decisión no cambia: los bindings y el contexto de ejecución llegan a Hono **por
petición** y sin estado de petición a nivel de módulo (constitución II.4).
