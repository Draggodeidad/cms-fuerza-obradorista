# Encargo PLAN — planner

- Feature: 003-rendimiento-plan-gratuito
- ID: PLAN
- Rol: planner
- Instrucciones del rol: `.agents/skills/sdd/references/planner.md`
- Commit base: el commit `docs(003): spec` del coordinador (punta de la rama al despachar)
- Rama: `feat/003-rendimiento-plan-gratuito`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista`
- Documentos (solo lectura): `specs/003-rendimiento-plan-gratuito/spec.md` (U-1…U-3, CA-1…CA-7), `docs/constitution.md`, `MEMORY.md`, `PROYECTO.md` §7.2–§7.4, `docs/adr/0002-*.md`, `0003-*.md`, `0010-*.md`, `0022-*.md`, `0024-*.md`, `0027-*.md`, `0034-*.md`, la medición de CPU en `specs/002-despliegue-cloudflare/checkpoint.md` (entrada de las 22:14), `apps/web/src/hooks.server.ts`, `packages/server/src/**` (en especial `app.ts`, `http/**`, `auth/**`, `modules/*/routes.ts`, `modules/users/service.ts`), `packages/server/test/**`, `packages/server/vitest.config.ts`, `scripts/deploy-http.test.mjs`
- Alcance de edición (únicos archivos permitidos):
  - `specs/003-rendimiento-plan-gratuito/plan.md` (plantilla `specs/_templates/plan.md`)
  - `specs/003-rendimiento-plan-gratuito/checkpoints/PLAN.md`
- Pruebas esperadas: ninguna obligatoria. Puedes correr comandos de solo lectura (`pnpm --filter @fo/server test`, `pnpm build`, lectura de `node_modules/hono` y `node_modules/better-auth`). **No** toques la cuenta de Cloudflare. Deja `git status` limpio salvo los dos archivos del alcance.
- Checkpoint: `specs/003-rendimiento-plan-gratuito/checkpoints/PLAN.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t4r`

## Tarea

Escribe `plan.md` con: contexto del código actual, diseño, decisiones (con alternativa descartada), archivos a crear o cambiar, pruebas por cada CA-1…CA-7, riesgos y **desglose propuesto** (tareas pequeñas, IDs `T01`…, dependencias, archivos previstos y cuáles son independientes). Cita archivo:línea como evidencia.

Puntos que el diseño debe resolver:

1. **App de Hono por isolate (CA-1, U-3).** Dónde vive la instancia reutilizada (`hooks.server.ts` o un helper en `@fo/server`) y cómo se crea de forma perezosa una sola vez. Revisa **cada** middleware y cada `create*Routes()` para comprobar que ninguno guarda estado entre peticiones en su closure (contadores, cachés, `Map`, instancias de `createDb`/`createAuth`, `requestId`, logger). Lista lo que encuentres y cómo se corrige. Que el `default export { fetch }` de `app.ts` y `AppType` sigan funcionando. ¿Hono comparte algo mutable entre llamadas a `app.fetch`? (lee `node_modules/hono`). ¿Afecta a las pruebas que hoy llaman `createApp()`?
2. **Sesión solo donde hace falta (CA-2).** Qué rutas necesitan `sessionMiddleware` (`/api/admin/*`, `/api/auth/*` abiertas en la lista blanca, ¿alguna más?) y cuáles no (`/api/health`, `/media/*`). Cómo se restringe sin cambiar el comportamiento de errores (401/403/404 y el orden de `notFound`/`onError`) ni la rotación de cookies.
3. **Una instancia de Better Auth por petición (CA-3).** Cómo se comparte dentro de la petición (`c.var` perezoso, getter en `deps`, …) entre `sessionMiddleware`, `authHandler` y los servicios que hoy llaman `createAuth(deps)` (`modules/users/service.ts`), **sin** compartirla entre peticiones ni romper las capas (II.3) ni la regla de que los servicios reciben sus dependencias por parámetro (II.4).
4. **Cómo se prueba sin depender de tiempos.** Propón un mecanismo para contar construcciones de Better Auth y consultas de sesión en las pruebas del pool de Workers (p. ej. una factory inyectable en `deps` solo para pruebas, un espía de módulo o contar queries en D1), sin dejar código de prueba en producción más allá de lo mínimo.
5. **Medición (CA-5).** Qué peticiones y cuántas debe lanzar el coordinador contra staging antes y después (rutas, N ≥ 20), y la consulta de Workers Logs (`$workers.cpuTimeMs` por método y ruta). La medición la hace el coordinador, no una tarea.
6. **Riesgos:** fuga de estado entre peticiones (seguridad), diferencias entre el pool de pruebas y workerd real, el aislamiento de isolates en Cloudflare, el impacto en el arranque del isolate (límite de 1 s) y qué pasa si U-3 se revierte.
7. **Desglose.** Pocas tareas, sin archivos en común si se paralelizan. La medición, el deploy y los ADR son del coordinador.

Si algo de la spec es ambiguo o contradice la constitución o un ADR, escríbelo en `plan.md` §Preguntas y márcalo como bloqueo en el checkpoint; no lo inventes.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance. No edites `tasks.md`.
- Al terminar o bloquearte: `hc send t4r "PLAN planner <estado>: specs/003-rendimiento-plan-gratuito/checkpoints/PLAN.md"`.
