# Encargo T03 — implementer

- Feature: 003-rendimiento-plan-gratuito
- ID: T03
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `0d2e4a71d994437f979ce4df8d9fd981df5b7c9e`
- Rama: `feat/003-t03-app-por-isolate`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/003-T03`
- Documentos (solo lectura): `specs/003-rendimiento-plan-gratuito/spec.md` (U-3, CA-1, CA-4), `plan.md` (§Contexto, auditoría de closures; §Diseño 1; §Riesgos), `tasks.md` (fila **T03**), `docs/constitution.md` (II.4 enmendada), `docs/adr/0035-router-hono-por-isolate.md`, `specs/003-rendimiento-plan-gratuito/checkpoints/T01.md` y `T02.md`
- Alcance de edición (únicos archivos permitidos):
  - `packages/server/src/app.ts`
  - `packages/server/src/index.ts`
  - `apps/web/src/hooks.server.ts`
  - `scripts/deploy-http.test.mjs`
  - `packages/server/test/core/app-isolation.test.ts` (nuevo)
  - `specs/003-rendimiento-plan-gratuito/checkpoints/T03.md`
- Criterios de aceptación: CA-1 y CA-4.
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- test/core/app-isolation.test.ts` → verde
  - `CLOUDFLARE_ENV= pnpm build && node --import tsx --test scripts/deploy-http.test.mjs` → verde
  - `pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
- Checkpoint: `specs/003-rendimiento-plan-gratuito/checkpoints/T03.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t4r`

## Tarea

Implementa la fila **T03** según `plan.md` §Diseño 1 y ADR-0035:

1. En `app.ts`, un helper exportado (p. ej. `getApp()`) que crea **perezosamente una sola** app con `createApp()` por isolate y la devuelve en cada llamada. La app no recibe ni guarda `env`, `deps`, request ni `ctx`. `createApp()` sigue siendo una factory pública **independiente** (cada llamada, una app nueva), y `AppType` no cambia. El `default export { fetch }` de `app.ts` usa el helper.
2. Expórtalo desde `packages/server/src/index.ts`. En `apps/web/src/hooks.server.ts`, `createApp().fetch(...)` pasa a `getApp().fetch(event.request, env, ctx)`, y `ctx` se sigue creando **por petición**, como ahora.
3. **Pruebas** (`test/core/app-isolation.test.ts`), sobre **la misma instancia** devuelta por el helper:
   - el helper devuelve la misma instancia en llamadas sucesivas, y `createApp()` devuelve instancias distintas;
   - **secuencial**: dos peticiones seguidas con `env` distintos (p. ej. dos bindings D1 o R2 distintos del pool, o un `env` con vars distintas) ven cada una su propio `env`, sus `deps`, su usuario (una con sesión de admin y otra anónima) y su `x-request-id`, y la segunda no ve nada de la primera (anónima después de autenticada → 401 en `/api/admin/*`);
   - **concurrente**: varias peticiones en paralelo (`Promise.all`) con actores distintos (anónimo, editor, admin) sobre la misma instancia devuelven cada una su propio estado y su propio `requestId`, sin cruces;
   - el primer `fetch` compila el router y los siguientes reutilizan la app (no se registran rutas después).
4. En `scripts/deploy-http.test.mjs`, una comprobación por el camino real del bundle: varias peticiones seguidas al Worker construido (p. ej. `/api/health` y `/media/<no existe>`) siguen respondiendo bien y con `x-request-id` distintos.

No cambies middlewares, rutas ni la sesión (T01/T02). Nada del hash (U-2).

## Instrucciones adicionales del coordinador
- Corre `pnpm install --frozen-lockfile` al empezar. No agregues dependencias. **No** toques la cuenta de Cloudflare.
- Checkpoint al iniciar y tras cada avance verificable, con hora (`scripts/sdd/now.sh`), tu terminal (`echo $HC_TERMINAL_ID`) y la cuota de Codex. Confírmalo en un commit al terminar.
- Commits en Conventional Commits en español, con la identidad del usuario, **sin push y sin `Co-authored-by`**.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t4r "T03 implementer <estado>: specs/003-rendimiento-plan-gratuito/checkpoints/T03.md"`.
