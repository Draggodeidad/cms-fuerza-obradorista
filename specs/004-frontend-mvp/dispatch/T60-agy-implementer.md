# Encargo T60 — implementer (Antigravity)

- Feature: 004-frontend-mvp · Spec: `specs/004-frontend-mvp/spec.md` (CA-54) · Tarea: **T60**
- Rol: implementer · Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`, `AGENTS.md`, `apps/web/AGENTS.md` (léelos primero)
- Commit base: `e3f1a97` · Rama: `feat/004-t60-dev-cold-start`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T60` · Puerto: `FO_TASK=T60`
- Contexto: `specs/004-frontend-mvp/checkpoints/T54.md` (D1 y el cambio a `import.meta.glob`), `checkpoints/T37.md` (D1), `checkpoints/T56.md` y `checkpoints/T58.md` en sus worktrees si existen (los avisos), `scripts/frontend/dev.sh`, `apps/web/playwright.config.ts` (`FO_E2E_SERVER_LOG` captura la salida del servidor).

## Tarjeta (copia literal de tasks.md)

### T60 — `fix` serial: 500 intermitente al arrancar en frío el servidor de desarrollo
- **Objetivo:** que la primera carga de cualquier ruta tras arrancar `dev.sh` no responda 500 aunque lleguen varias peticiones a la vez, para que las pruebas E2E no fallen de forma intermitente.
- **Origen:** D1 de T37 (`state_read_outside_render`, corregido en T54) dejó un segundo síntoma: T54 cambió la precarga de fuentes a `import.meta.glob` porque «un import `?url` provocó TypeError en SSR de dev tras el error simulado de T29 bajo concurrencia». El 2026-12-05 T56 vio un 500 en el arranque en frío de `/dev/ui` (atribuido a `+layout.svelte:12`) y T58 un fallo al cargar `/dev/ui` con lint y typecheck en paralelo; ambos pasaron al repetir. Las suites integradas siguen en verde.
- **Rama:** `feat/004-t60-dev-cold-start` · **Tamaño:** M · **Puerto:** 5260
- **Depende de:** T54
- **Criterios:** CA-54
- **Alcance:** `apps/web/vite.config.ts` (solo `server.warmup` u `optimizeDeps`), `apps/web/src/routes/+layout.svelte`, `apps/web/playwright.config.ts` (solo `webServer`), `scripts/frontend/dev.sh`, `apps/web/e2e/t60-*.e2e.ts` o un script en `scripts/frontend/`, `specs/004-frontend-mvp/checkpoints/T60.md`, `specs/004-frontend-mvp/handoff/agy-T60.md`.
- **Entregable:** reproducción con traza del servidor (arranque en frío y ráfaga concurrente de rutas públicas, del panel y `/dev/ui`, con `FO_E2E_SERVER_LOG`), causa confirmada y corrección en su origen. No vale reintentar en las pruebas ni subir tiempos de espera. Si la causa es un error de Vite o del adaptador fuera del alcance, documentarla con la versión y una reproducción mínima y proponer la mitigación.
- **Skills:** no aplica.
- **Verificación:** la reproducción falla antes y pasa después (al menos 5 arranques en frío); `t54-`, `t05-`, `t09-` en verde; `pnpm lint && pnpm typecheck`.

## Archivos que puedes tocar
Los del alcance de la tarjeta y ningún otro. Si la causa está fuera (código de la app, otra configuración), **no lo toques**: bloquéate y explícalo en el handoff con la evidencia.

## Criterio de aceptación
- Reproducción documentada (comando, traza del servidor sin secretos) que falla antes y pasa después en al menos 5 arranques en frío.
- `FO_TASK=T60 pnpm --filter @fo/web test:e2e t54- t05- t09- --workers=3`, `pnpm lint`, `pnpm typecheck` y `scripts/sdd/check.sh` en verde.
- **No** corras la suite E2E completa ni Lighthouse. Filtra salidas largas. Para los arranques en frío, para el servidor entre intentos (y borra la caché de Vite de `apps/web/node_modules/.vite` si forma parte del arranque en frío).
- Commits locales acotados, mensajes en español, **sin** push y **sin** `Co-authored-by`. Árbol limpio al final.

## Handoff obligatorio: `specs/004-frontend-mvp/handoff/agy-T60.md` (inclúyelo en el commit)
Archivos cambiados; causa confirmada y cómo la comprobaste; comandos de verificación con resultado y hora (`scripts/sdd/now.sh`); dudas abiertas.

No imprimas `.dev.vars`, cookies ni contraseñas. Al terminar o si te bloqueas: `hc send t6g "T60 agy implementer <hecho|bloqueado>: specs/004-frontend-mvp/handoff/agy-T60.md"`.
