# Decisiones de arquitectura (ADR)

Formato, estados y reglas: [ADR-0001](./0001-registrar-decisiones-con-adr.md) ·
plantilla: [`_plantilla.md`](./_plantilla.md).

- **aceptada:** confirmada por el usuario o derivada directamente de `PROYECTO.md` §17 o de la constitución.
- **supuesto:** decisión reversible del coordinador. **Se aplica igual que una aceptada** hasta que el usuario la confirme o la reemplace.
- Precedencia: constitución > ADR aceptada > ADR supuesto > `plan.md` de una feature. Solo el coordinador escribe ADR; un worker que necesite una decisión nueva la reporta como bloqueo.

## Índice

| ADR | Decisión | Estado | Origen |
|-----|----------|--------|--------|
| [0001](./0001-registrar-decisiones-con-adr.md) | Registrar las decisiones de arquitectura con ADR | aceptada | constitución V.5 |
| [0002](./0002-una-app-sveltekit-en-un-worker-con-hono.md) | Una app SvelteKit en un Worker, con Hono en `/api` | aceptada | D-1 |
| [0003](./0003-monorepo-pnpm-y-monolito-modular.md) | Monorepo pnpm y monolito modular por capas | aceptada | D-1, §7.3, §8 |
| [0004](./0004-cloudflare-como-plataforma-unica.md) | Cloudflare como plataforma única; Workers Paid en producción | aceptada · Paid suspendido por ADR-0034 | D-A8, §6, §19 |
| [0005](./0005-mvp-en-workers-dev.md) | MVP en `workers.dev` hasta tener dominio | aceptada | D-7 |
| [0006](./0006-entornos-separados-y-despliegue-desde-ci.md) | Entornos separados y despliegue desde CI | aceptada · flujo reemplazado en parte por ADR-0032 | §16.4, §18.1 |
| [0007](./0007-drizzle-fuente-de-verdad-y-migraciones.md) | Drizzle como fuente de verdad; migraciones con drizzle-kit | aceptada | §9.4 |
| [0008](./0008-convenciones-del-modelo-de-datos.md) | Convenciones del modelo de datos | aceptada | §9.3 |
| [0009](./0009-sin-kv-ni-cache-de-edge-en-el-mvp.md) | Sin KV ni caché de edge en el MVP | aceptada | D-A2, §13 |
| [0010](./0010-autenticacion-con-better-auth.md) | Autenticación con Better Auth y sesiones en D1 | aceptada · detalle S-11 | §11.1 |
| [0011](./0011-sin-registro-publico-ni-correo.md) | Sin registro público ni correo; contraseña temporal | aceptada · detalle S-7 | D-3, D-A4 |
| [0012](./0012-2fa-obligatorio-para-admin.md) | 2FA obligatorio para admin, opcional para editores | aceptada | D-A3 |
| [0013](./0013-turnstile-en-login-y-auth.md) | Turnstile en el login y endpoints sensibles | aceptada · detalle S-6 | D-A5 |
| [0014](./0014-autorizacion-en-tres-capas.md) | Autorización en tres capas; `requireRole` es la barrera | aceptada | §3, §11.2 |
| [0015](./0015-usuarios-por-api-propia-sobre-better-auth.md) | Usuarios por `/api/admin/users` sobre Better Auth | aceptada | S-2 / P-4 |
| [0016](./0016-convenciones-de-la-api-http.md) | Convenciones de la API HTTP | aceptada · detalle S-5 | §10.2 |
| [0017](./0017-formato-de-error-de-auth.md) | `/api/auth/*` conserva el formato de Better Auth | aceptada | P-7 |
| [0018](./0018-contenido-tiptap-json-y-html-en-servidor.md) | Tiptap: JSON + HTML generado en el servidor | aceptada | D-4 |
| [0019](./0019-render-html-a-mano-sobre-lista-cerrada.md) | Render de HTML escrito a mano sobre la lista cerrada | aceptada | P-6 |
| [0020](./0020-embeds-lista-cerrada-con-fachada.md) | Embeds de lista cerrada con fachada | aceptada · detalle S-10 | D-A6 |
| [0021](./0021-imagenes-compresion-en-navegador-y-r2.md) | Imágenes: compresión en el navegador, R2 y `/media/*` | aceptada · detalle S-11 | D-6, §12 |
| [0022](./0022-uso-de-medios-en-el-repositorio-de-media.md) | Uso de medios resuelto en el repositorio de `media` | aceptada | S-9 / P-5 |
| [0023](./0023-borrado-logico-y-borrado-definitivo-solo-admin.md) | Borrado lógico; definitivo solo admin | aceptada | §3, §9.3 |
| [0024](./0024-bitacora-append-only-escrita-por-servicios.md) | Bitácora *append-only* escrita por los servicios | aceptada · detalle S-8 | §7.3, §14 |
| [0025](./0025-lectura-publica-en-servicios-separados.md) | Lectura pública en servicios `public-*` | aceptada | P-8 |
| [0026](./0026-csp-y-cabeceras-de-seguridad.md) | CSP estricta y cabeceras de seguridad | aceptada | §14 |
| [0027](./0027-observabilidad-con-logs-json.md) | Observabilidad con logs JSON estructurados | aceptada | §16.5 |
| [0028](./0028-estrategia-de-pruebas.md) | Estrategia de pruebas | aceptada | §16.2 |
| [0029](./0029-respaldos-y-recuperacion.md) | Respaldos y recuperación | aceptada · token y almacenamiento en ADR-0033 | §18.2 |
| [0030](./0030-solo-espanol-sin-i18n.md) | Solo español (México), sin i18n | aceptada | D-9 |
| [0031](./0031-interfaz-tailwind-v4-y-shadcn-svelte.md) | Svelte 5, Tailwind v4 y shadcn-svelte con tokens de marca | aceptada | §6, D-8 |
| [0032](./0032-staging-automatico-y-produccion-manual.md) | Staging automático desde `main`; producción con disparo manual | aceptada | spec 002 U-8 |
| [0033](./0033-respaldo-d1-cifrado-con-age-en-artifacts.md) | Respaldo D1 cifrado con `age` en artifacts y token propio | aceptada | spec 002 U-3, U-10 |
| [0034](./0034-plan-gratuito-temporal-de-workers.md) | Plan gratuito de Workers por ahora | aceptada | spec 002 U-2 |
| [0035](./0035-router-hono-por-isolate.md) | Router de Hono reutilizado por isolate; estado de petición, por petición | aceptada | spec 003 U-3 |
| [0036](./0036-panel-sin-ssr-y-csp-por-superficie.md) | Panel sin SSR, guardia por layouts y CSP por superficie | supuesto | plan 004 P-7, P-8 |
| [0037](./0037-detalle-de-nota-sin-hidratacion.md) | Detalle de nota sin hidratación, con un script de mejora propio | aceptada | usuario, bloqueo de T31 (004) |
| [0038](./0038-lectura-de-sesion-sin-limite-de-intentos.md) | La lectura de sesión queda fuera del límite de intentos de Better Auth | supuesto | coordinador, T55 (004) |

## Trazabilidad con `PROYECTO.md` §17

| Decisión | Dónde queda |
|----------|-------------|
| D-1 | ADR-0002, ADR-0003 |
| D-2 (4 tipos de contenido) | Producto: `PROYECTO.md` §2.1 (no requiere ADR) |
| D-3 (roles, sin registro público) | ADR-0011, ADR-0014 |
| D-4 (Tiptap) | ADR-0018 |
| D-5 (rutas públicas) | Producto: `PROYECTO.md` §4; URLs en español en ADR-0030 |
| D-6 (compresión en el navegador) | ADR-0021 |
| D-7 (`workers.dev`) | ADR-0005 |
| D-8 (identidad visual) | ADR-0031 |
| D-9 (solo español) | ADR-0030 |
| D-A1 (el editor publica directo) | Producto: `PROYECTO.md` §3; permisos en ADR-0014 |
| D-A2 (sin KV) | ADR-0009 |
| D-A3 (2FA de admin) | ADR-0012 |
| D-A4 (sin correo) | ADR-0011 |
| D-A5 (Turnstile) | ADR-0013 |
| D-A6 (embeds) | ADR-0020 |
| D-A7 (notas destacadas) | Producto: `PROYECTO.md` §17 (no requiere ADR) |
| D-A8 (Workers Paid) | ADR-0004 |
| D-A9 (categorías fijas) | Producto: `PROYECTO.md` §17; alcance de la API en spec 001 S-3 |

## Supuestos de la feature 001 (`specs/001-api-mvp/spec.md`)

| Supuesto | Dónde queda |
|----------|-------------|
| S-1 (rama desde `chore/sdd-bootstrap`) | Operativo: `MEMORY.md` |
| S-2 | ADR-0015 |
| S-3 (categorías: listar y renombrar) | Alcance de producto: spec 001 |
| S-4 (transiciones de álbum) | Diseño de API: spec 001 |
| S-5 | ADR-0016 |
| S-6 | ADR-0012, ADR-0013 |
| S-7 | ADR-0011 |
| S-8 | ADR-0024 |
| S-9 | ADR-0022 |
| S-10 | ADR-0020 |
| S-11 | ADR-0010, ADR-0021 |
| S-12 (dependencias solo en T00) | Operativo: `MEMORY.md`, plan 001 |

## Pendientes de decisión (no bloquean la API)

- ~~Almacenamiento externo y clave de cifrado de los respaldos (ADR-0029)~~ → ADR-0033.
- Copia de R2 con `rclone` (ADR-0029, ADR-0033).
- Paso a Workers Paid (ADR-0034).
- WebAuthn / passkeys después del MVP (ADR-0012).
