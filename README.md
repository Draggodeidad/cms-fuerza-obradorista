# Fuerza Obradorista — Portal web institucional

Portal oficial con sitio público de noticias y panel de administración (CMS),
sobre SvelteKit + Hono en Cloudflare Workers, D1 y R2.

- Planeación completa: [`PROYECTO.md`](./PROYECTO.md)
- Esquema de base de datos de referencia: [`database.sql`](./database.sql)
- Principios del proyecto: [`docs/constitution.md`](./docs/constitution.md)

Estado: planeación aprobada; el código empieza en la Fase 0 (`PROYECTO.md` §20).

## Desarrollo con SDD

El trabajo se hace con Specification-Driven Development: cada feature pasa por
spec → plan → tasks → implementación → revisión → validación integrada, en
`specs/NNN-slug/`. Procedimiento: [`docs/sdd-workflow.md`](./docs/sdd-workflow.md).

Claude Code coordina; Codex CLI planea, implementa y revisa en terminales de Herdr (`hc`).

```sh
# Requisitos: claude, codex (con sesión iniciada), hc + herdr-app, git
claude --agent coordinator          # dentro de una terminal de Herdr
> /feature Fase 0: monorepo pnpm y hola mundo en Workers   # abrir una feature
> /sdd-implement 001-fase-0                                # siguiente tarea lista
> /sdd-resume 001-fase-0                                   # retomar tras una interrupción
```

Utilidades: `scripts/sdd/status.sh` (estado de ramas, worktrees, checkpoints y
terminales), `scripts/sdd/check.sh` (valida la estructura SDD).

## Desarrollo

Requisitos: Node **26.2.0** (`nvm use`) y pnpm **11.4.0**. No se necesita
una cuenta de Cloudflare para instalar, compilar ni probar: D1 y R2 se emulan
localmente. La app usa SvelteKit **3.4.1** y el adaptador Cloudflare **9.0.1**.
Las versiones de dependencias están fijadas en los manifiestos y
`pnpm-lock.yaml`.

```sh
pnpm install --frozen-lockfile
cp .dev.vars.example apps/web/.dev.vars
# Sustituir el marcador BETTER_AUTH_SECRET por un valor local aleatorio.
pnpm dev
# En otra terminal:
curl -s http://localhost:5310/api/health
# {"status":"ok"}
```

Vite usa el puerto **5310** y el platform proxy del adaptador Cloudflare.
`hooks.server.ts` delega `/api/*` y `/media/*` a Hono con los bindings `env`
y `waitUntil` de `cloudflare:workers`, mediante un contexto creado por petición.
Para detenerlo, usar Ctrl+C. `.dev.vars` se mantiene
fuera de Git; Turnstile usa únicamente claves públicas de prueba en local.
Los IDs D1 y nombres R2 son marcadores locales; staging y producción tienen
bindings separados y requieren su configuración real antes de desplegar.

| Script | Uso |
| --- | --- |
| `pnpm dev` | SvelteKit + API con D1/R2 locales en `http://localhost:5310` |
| `pnpm build` | Compilar el Worker y los assets de SvelteKit |
| `pnpm lint` | ESLint, reglas de capas y formato Prettier |
| `pnpm format` | Aplicar formato al código y configuración |
| `pnpm typecheck` | TypeScript estricto y svelte-check |
| `pnpm test` | Unitarias y pruebas del Worker con Miniflare |
| `pnpm --filter @fo/server test -- health` | Filtrar pruebas por ruta o archivo (también funciona en `@fo/db` y `@fo/shared`) |
| `pnpm --filter @fo/web types` | Regenerar los tipos de bindings tras cambiar Wrangler |
| `pnpm db:generate` | Generar migraciones con `packages/db/drizzle.config.ts` (T01) |
| `pnpm db:migrate:local` | Aplicar migraciones a D1 local (T01) |
| `pnpm db:seed` | Cargar datos locales de demostración (T01) |
| `pnpm db:seed-admin` | Crear el primer admin con `packages/server/scripts/seed-admin.ts` (T05) |
| `pnpm api:smoke` | Verificar la API por HTTP con `scripts/api-smoke.mjs` (T16) |

Verificación desde un clon limpio:

```sh
pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build
scripts/sdd/check.sh
```

Los scripts marcados T01, T05 y T16 quedan declarados para esas tareas;
requieren sus implementaciones. La API inicial solo expone `/api/health`.
