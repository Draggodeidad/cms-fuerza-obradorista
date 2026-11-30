# 003 — Rendimiento en el plan gratuito · Tareas

> Tablero del coordinador. **Solo Claude edita este archivo.**
> Commit base: el commit `docs(003): plan y tareas` · Rama de integración: `feat/003-rendimiento-plan-gratuito`
> Worktree: `scripts/sdd/new-worktree.sh 003-rendimiento-plan-gratuito TNN <slug> feat/003-rendimiento-plan-gratuito` → `../fuerza-obradorista.worktrees/003-TNN`, rama `feat/003-tNN-<slug>`.
> Diseño: `plan.md`. T01 → T02 → T03 van en serie porque comparten `auth/session.ts`, `app.ts` y las pruebas.

Estados: pendiente · lista · en-curso · en-revision · cambios · integrando · hecha · bloqueada

| ID | Tarea | Depende de | Archivos previstos | Criterios | Estado | Rama | Worker |
|----|-------|-----------|--------------------|-----------|--------|------|--------|
| T01 | Getter perezoso de Better Auth por objeto `deps` (como mucho una instancia por petición, nunca compartida), usado por `sessionMiddleware`, `authHandler` y las cinco llamadas de `modules/users/service.ts`; adaptar los creadores de `deps` y los fixtures; pruebas de conteo e identidad de instancias | — | `packages/server/src/env.ts`, `http/dependencies.ts`, `auth/session.ts`, `auth/handler.ts`, `modules/users/service.ts`, `packages/server/test/{auth,helpers,users}/**`, test nuevo `test/core/auth-instance.test.ts` | CA-3, CA-4 | hecha | `feat/003-t01-auth-por-peticion` | `f003-t01-rev` (Codex) |
| T02 | `sessionMiddleware` solo en `/api/admin/*` y `/api/auth/*` (U-4); matriz de rutas, métodos y barras, 401/403/404, cookies y conteo de consultas `session`/`user` en D1 | T01 | `packages/server/src/app.ts`, `auth/session.ts` (si hace falta), `packages/server/test/{core,auth}/**`, test nuevo `test/core/session-scope.test.ts` | CA-2, CA-4 | hecha | `feat/003-t02-sesion-acotada` | `f003-t02-rev` (Codex) |
| T03 | App de Hono perezosa por isolate (ADR-0035) compartida por el hook y el `fetch` por defecto; exportada desde `@fo/server`; pruebas de aislamiento secuencial y concurrente con entornos distintos y por el camino del bundle | T02 | `packages/server/src/app.ts`, `packages/server/src/index.ts`, `apps/web/src/hooks.server.ts`, `scripts/deploy-http.test.mjs`, test nuevo `test/core/app-isolation.test.ts` | CA-1, CA-4 | hecha | `feat/003-t03-app-por-isolate` | `f003-t03-rev` (Codex, R1) |

## Acciones del coordinador (no son tareas de Codex)

| ID | Acción | Desbloquea | Estado |
|----|--------|-----------|--------|
| M0 | Línea base por ruta en staging (versión actual, antes de los cambios): ≥ 20 GET de `/api/health`, `/media/<existe>` y `/`, y ≥ 20 GET autenticados de `/api/admin/categories` y `/api/admin/settings`, más la consulta de Workers Logs (método, ruta, estado y `$workers.cpuTimeMs`; mediana y máximo) | CA-5 (comparación) | hecha (ventana 22:23–22:24, ver checkpoint) |
| M1 | Tras integrar T01–T03: PR, merge solo cuando el usuario lo pida (o con su autorización vigente), deploy de staging por CI, la misma medición que M0, `api:smoke` con un admin de prueba nuevo y la tabla antes/después | CA-5, CA-6, CA-7 | hecha: PR #7 (`03e75c8`), run 46358169463, `api:smoke` OK y tabla antes/después en el checkpoint |
