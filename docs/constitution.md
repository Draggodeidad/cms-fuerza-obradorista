# Constitución del proyecto

Principios que toda spec, plan, tarea y revisión deben respetar. Resume las
decisiones confirmadas de `PROYECTO.md` (§17); si hay duda, manda `PROYECTO.md`.
Solo se cambia con decisión explícita del usuario, registrada en `MEMORY.md`.

Vigente desde: 2026-11-26 (America/Mexico_City). Enmienda II.4: 2026-11-29, decisión del usuario (`MEMORY.md`, feature 003).

## I. Producto

1. **Simple de administrar:** cada acción del panel se aprende en minutos; textos en español sin jerga.
2. **Rápido en el celular:** mínimo JavaScript en páginas públicas; Lighthouse móvil ≥ 90 (§2.3, §13.3).
3. **Se ve bien al compartir:** cada nota con URL propia y Open Graph correcto (§15.1).
4. **Seguro y auditable:** cada acción del panel queda en `audit_log` con su autor (§14).
5. **Costo casi cero:** todo corre en Cloudflare (Workers, D1, R2, Turnstile). Sin KV en el MVP (D-A2).
6. **Solo español (México):** `es-MX`, fechas locales, zona `America/Mexico_City` (§2.4).

## II. Arquitectura

1. Una app SvelteKit (público + `/admin`) en un Worker; Hono en `/api/*` (D-1).
2. Monorepo pnpm: `apps/web`, `packages/{db,shared,server,config}` (§8).
3. Capas `routes → service → repository → db`, nunca al revés. Un módulo no importa el repository de otro (§7.3).
4. Dependencias por parámetro (env por petición); sin estado de petición en el módulo (§7.4). `env`, Drizzle, Better Auth, el usuario y todo dato de una petición se crean en cada petición. Solo puede vivir a nivel de módulo, una vez por isolate, una estructura sin `env` ni datos de petición, como el router de Hono con sus middlewares y validadores (ADR-0035).
5. Las páginas públicas llaman a servicios directo; el panel usa la API con `hc` tipado (§7.2).
6. Esquema Drizzle = fuente de verdad; `database.sql` debe mantenerse equivalente. Nunca se edita una migración aplicada (§9.4).

## III. Seguridad (no negociable)

1. Toda entrada pasa por Zod. El cliente nunca envía HTML; el HTML se genera y sanea en el servidor (§10.2, §14).
2. `requireRole` en cada endpoint `/api/admin/*` es la barrera real (§11.2).
3. Secretos solo en `wrangler secret`/`.dev.vars`; nunca en el repo, logs ni checkpoints.
4. Embeds solo de las 5 plataformas, guardados como `{ provider, id, url }`, con fachada (§5.4).
5. Subidas: MIME en lista cerrada, magic bytes, límite de tamaño, sin SVG de usuarios (§12, §14).

## IV. Calidad

1. TypeScript estricto, sin `any`; Svelte 5 con runes (§16.1).
2. Todo endpoint nuevo trae prueba de permisos: sin sesión, editor y admin (§16.2).
3. Cada criterio de aceptación tiene una prueba o un comando que lo verifica.
4. Código en inglés; UI y URLs públicas en español.
5. Accesibilidad WCAG 2.2 AA (§15.2).

## V. Proceso

1. SDD obligatorio: spec → plan → tasks → implementación → revisión → validación integrada (`docs/sdd-workflow.md`).
2. Sin código de aplicación sin tarea en `tasks.md` comprometida en Git.
3. Conventional Commits; ramas `feat/`, `fix/`, `docs/`, `chore/`; a `main` solo por PR.
4. Sin push ni publicación desde agentes. Identidad Git del usuario; sin coautoría de agentes.
5. Decisiones de arquitectura como ADR en `docs/adr/`; decisiones operativas vigentes en `MEMORY.md`.
