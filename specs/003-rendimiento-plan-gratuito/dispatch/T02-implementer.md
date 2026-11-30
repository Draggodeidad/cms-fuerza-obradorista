# Encargo T02 — implementer

- Feature: 003-rendimiento-plan-gratuito
- ID: T02
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `2de4e6528c5da620832987ed3d207f1d5f7cc0cd`
- Rama: `feat/003-t02-sesion-acotada`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/003-T02`
- Documentos (solo lectura): `specs/003-rendimiento-plan-gratuito/spec.md` (U-4, CA-2, CA-4), `plan.md` (§Diseño 2 y 4, §Pruebas CA-2/CA-4), `tasks.md` (fila **T02**), `docs/constitution.md` (III.2, IV.2), `MEMORY.md` (S-13, lista blanca de `/api/auth/*`), `specs/003-rendimiento-plan-gratuito/checkpoints/T01.md`
- Alcance de edición (únicos archivos permitidos):
  - `packages/server/src/app.ts`
  - `packages/server/src/auth/session.ts` (solo si hace falta)
  - `packages/server/test/core/**`, `packages/server/test/auth/**` (solo para adaptar; cada aserción que cambies, justificada en el checkpoint)
  - `packages/server/test/core/session-scope.test.ts` (nuevo)
  - `packages/server/test/hardening/permissions-matrix.test.ts` (**ampliación del coordinador, 2026-11-29 22:41**: solo el inventario de middlewares de la prueba «lists every mounted endpoint…», para reflejar el nuevo reparto de `sessionMiddleware`)
  - `specs/003-rendimiento-plan-gratuito/checkpoints/T02.md`
- Criterios de aceptación: CA-2 y CA-4 (con U-4).
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- test/core/session-scope.test.ts` → verde
  - `pnpm --filter @fo/server test` → verde
  - `pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
- Checkpoint: `specs/003-rendimiento-plan-gratuito/checkpoints/T02.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t4r`

## Tarea

Implementa la fila **T02** según `plan.md` §Diseño 2 y 4:

1. En `app.ts`, cambia `app.use('/api/*', sessionMiddleware())` por registros solo sobre `/api/admin/*` y `/api/auth/*`, **en el mismo orden**: antes de `authHandler`, `requireRole` y `accountGates`. No muevas `onError`, `notFound`, `requestId`, `logger`, `securityHeaders`, `noStore`, `errorBoundary` ni `dependencies`.
2. Se conserva: las rutas de `/api/admin/*` **inexistentes** siguen pasando por sesión y gates antes del 404 (sin sesión → 401; según el actor → 403). En `/api/auth/*`, las rutas cerradas por la lista blanca siguen sin resolver sesión (404), y las abiertas conservan `disableRefresh: true` y la gestión de cookies de su handler.
3. Cambio permitido (U-4): `/api/health`, `/media/*` y las `/api/*` que no son admin ni auth (p. ej. `/api/no-existe`) **no** resuelven la sesión, así que no construyen Better Auth ni consultan `session`/`user`, y **no** renuevan la cookie. Es el único cambio de cabeceras.
4. **Pruebas** (`test/core/session-scope.test.ts`): con un espía de `createAuth` (como en `test/core/auth-instance.test.ts`) y, si es posible, un conteo de consultas SQL a `session`/`user` (envolviendo el D1 de la prueba), demuestra:
   - **cero** construcciones y **cero** consultas de sesión en `GET /api/health`, `GET /media/<existe>`, `GET /media/<no existe>`, `GET /api/no-existe` y una ruta de auth cerrada, con y sin cookie de sesión válida;
   - **una** construcción en `/api/admin/*` (existente e inexistente) y en una ruta de auth abierta;
   - la matriz de `/api/admin/*`: sin sesión 401, editor en una ruta solo de admin 403, admin 200, ruta inexistente 401 sin sesión y 404 con sesión de admin;
   - variantes de ruta (`/api/admin`, `/api/admin/`, `/api/adminx`, mayúsculas si Hono las distingue) y métodos, para que ningún matching deje una ruta de admin sin sesión;
   - con cookie válida, `/api/health` no devuelve `Set-Cookie` y `/api/admin/*` sí la renueva cuando corresponde (como hoy).
   Restaura espías y envoltorios en cada prueba.

No toques `hooks.server.ts` ni la creación de la app (eso es T03), ni nada del hash (U-2).

## Instrucciones adicionales del coordinador
- Corre `pnpm install --frozen-lockfile` al empezar. No agregues dependencias. **No** toques la cuenta de Cloudflare.
- Checkpoint al iniciar y tras cada avance verificable, con hora (`scripts/sdd/now.sh`), tu terminal (`echo $HC_TERMINAL_ID`) y la cuota de Codex. Confírmalo en un commit al terminar.
- Commits en Conventional Commits en español, con la identidad del usuario, **sin push y sin `Co-authored-by`**.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t4r "T02 implementer <estado>: specs/003-rendimiento-plan-gratuito/checkpoints/T02.md"`.
