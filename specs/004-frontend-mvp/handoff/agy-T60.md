# Handoff T60 — implementer (Antigravity)

- Fecha: 2026-12-05 00:25 CST (America/Mexico_City)
- Feature: `004-frontend-mvp` · Tarea: **T60** · Criterio: CA-54
- Rama: `feat/004-t60-dev-cold-start` · Commit base: `e3f1a97`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T60`

## Archivos cambiados

- `apps/web/vite.config.ts`: se agregó `optimizeDeps: { rolldownOptions: { tsconfig: false } }` y `ssr: { optimizeDeps: { rolldownOptions: { tsconfig: false } } }` para que el escáner de dependencias de Rolldown no falle al iniciar en frío.
- `scripts/frontend/check-cold-start.mjs`: script de verificación que borra `apps/web/node_modules/.vite` antes de cada intento, arranca `scripts/frontend/dev.sh`, lanza una ráfaga concurrente sobre rutas públicas (`/`, `/notas`, `/galeria`, `/aviso-de-privacidad`), del panel (`/admin/login`, `/admin/inicio`, `/admin/notas`) y `/dev/ui`, y valida HTTP 200 y ausencia de trazas `TypeError`, `TSCONFIG_ERROR`, `500 GET` en el log del servidor.
- `specs/004-frontend-mvp/checkpoints/T60.md` y `specs/004-frontend-mvp/handoff/agy-T60.md`.

## Causa confirmada y comprobación

### Reproducción previa a la corrección

Al borrar `apps/web/node_modules/.vite`, arrancar `scripts/frontend/dev.sh T60` con salida redirigida tipo `FO_E2E_SERVER_LOG` y enviar una ráfaga concurrente (`Promise.all(fetch(...))`) apenas abre el puerto `5260`, el servidor devolvió `500` en 5 de las 7 rutas (`/`, `/notas`, `/galeria`, `/aviso-de-privacidad` y `/dev/ui`; solo `/admin/login` y `/admin/inicio` respondieron `200` antes de la recarga).

Fragmento de la traza del servidor antes de la corrección:

```text
(!) Failed to run dependency scan. Skipping dependency pre-bundling. Error:   Failed to scan for dependencies from entries:
  /home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T60/apps/web/src/hooks.server.ts
...
[TSCONFIG_ERROR] Failed to load tsconfig '$app/tsconfig': Tsconfig not found
    at aggregateBindingErrorsIntoJsError (.../rolldown@1.3.4/...)
...
12:18:20 AM [vite] (ssr) dependency optimized: @lucide/svelte/icons/circle-alert
12:18:20 AM [vite] (ssr) optimized dependencies changed. reloading
TypeError: Cannot read properties of null (reading 'function')
    at eval (src/routes/+layout.svelte:12:16)
    at Renderer.child (.../svelte@5.59.2.../svelte/src/internal/server/renderer.js:305:18)
    at eval (.../svelte@5.59.2.../svelte/src/internal/server/index.js:87:12)
    at Renderer.child (.../svelte@5.59.2.../svelte/src/internal/server/renderer.js:305:18)
    at Renderer.head (.../svelte@5.59.2.../svelte/src/internal/server/renderer.js:200:8)
    at Module.head (.../svelte@5.59.2.../svelte/src/internal/server/index.js:85:11)
    at eval (src/routes/+layout.svelte:3:19)
500 GET /dev/ui
```

### Causa raíz

1. `vite@8.4.0` usa `rolldown@1.3.4` para el escaneo previo de dependencias (`prepareRolldownScanner`). Al leer `apps/web/tsconfig.json`, que extiende `"$app/tsconfig"` (`@sveltejs/kit@3.4.1`), Rolldown falla con `[TSCONFIG_ERROR] Failed to load tsconfig '$app/tsconfig': Tsconfig not found` y omite el pre-bundling inicial.
2. Sin pre-bundling inicial, `@sveltejs/adapter-cloudflare@9.0.1` (entorno `ssr`) optimiza dependencias bajo demanda cuando llegan las primeras peticiones (`hono`, `zod`, `drizzle-orm`, `better-auth`, `@lucide/svelte/icons/*`) y emite `[vite] (ssr) optimized dependencies changed. reloading`.
3. Esa recarga del grafo de módulos SSR en medio de renders concurrentes deja `ssr_context` en `null` dentro de `svelte/src/internal/server/dev.js:58` (`push_element` → `context.function[FILENAME]`), provocando `TypeError: Cannot read properties of null (reading 'function')` en `src/routes/+layout.svelte:12:16`.

### Comprobación tras la corrección

Con `tsconfig: false` en `optimizeDeps.rolldownOptions` (cliente y `ssr`) dentro de `apps/web/vite.config.ts`, Rolldown completa el escaneo y ejecuta `[vite] (ssr) [optimizer] bundling dependencies...` **antes** de que Vite anuncie que está listo (`VITE v8.4.0 ready`). No ocurre `[TSCONFIG_ERROR]` ni `[vite] (ssr) optimized dependencies changed. reloading`, y tanto la ráfaga inicial de 16 rutas como 5 arranques en frío consecutivos y las pruebas E2E (`t54-`, `t05-`, `t09-` con `--workers=3`) pasaron sin errores.

## Verificación

| Comando | Resultado | Hora |
|---------|-----------|------|
| `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T60` | Correcto | 00:17 CST |
| Reproducción inicial en frío (ráfaga concurrente de 7 rutas tras borrar `.vite`) | Falló: 5 rutas en 500 (`TypeError` en `+layout.svelte:12:16`) | 00:18 CST |
| `node scripts/frontend/check-cold-start.mjs T60 --attempts=5` | Correcto: 5/5 arranques en frío con 8 rutas en 200 | 00:23 CST |
| `FO_TASK=T60 FO_E2E_SERVER_LOG=... pnpm --filter @fo/web test:e2e t54- t05- t09- --workers=3` (desde arranque en frío) | Correcto: 62 aprobadas; log del servidor limpio | 00:24 CST |
| `pnpm exec eslint scripts/frontend/check-cold-start.mjs apps/web/vite.config.ts && pnpm lint && pnpm typecheck && scripts/sdd/check.sh` | Correcto: 0 errores y 0 advertencias | 00:25 CST |

## Dudas abiertas

Ninguna.
