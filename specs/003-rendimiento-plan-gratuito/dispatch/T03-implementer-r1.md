# Encargo T03 — implementer (cambios R1)

- Feature: 003-rendimiento-plan-gratuito
- ID: T03
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `0d2e4a71d994437f979ce4df8d9fd981df5b7c9e`
- Rama: `feat/003-t03-app-por-isolate`
- Punta al encargar: ced8ff6
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/003-T03`
- Documentos (solo lectura): la revisión `specs/003-rendimiento-plan-gratuito/checkpoints/T03-review.md` (sin commit: **no** la edites ni la incluyas en un commit), la decisión del coordinador en `/home/dragodeidad/Documents/fuerza-obradorista/specs/003-rendimiento-plan-gratuito/checkpoint.md` (entrada «revisión T03») y `docs/adr/0035-router-hono-por-isolate.md` en la rama de integración
- Alcance de edición (únicos archivos permitidos):
  - `packages/server/test/core/app-isolation.test.ts`
  - `specs/003-rendimiento-plan-gratuito/checkpoints/T03.md`
- Pruebas esperadas: `pnpm --filter @fo/server test -- test/core/app-isolation.test.ts` → verde; `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/003-rendimiento-plan-gratuito/checkpoints/T03.md` (añade una sección «Cambios R1»)
- Coordinador: terminal `t4r`

## Tarea

El coordinador verificó el hallazgo H1: el `TrieRouter` de Hono 4.13.23 deja en sus nodos los parámetros del último match, pero no los comparte entre peticiones, porque `search()` es síncrona y devuelve un objeto de parámetros nuevo en cada match. Se acepta así, y lo que se pide es una **prueba de regresión** que avise si una actualización de Hono cambia ese comportamiento.

En `app-isolation.test.ts`, sobre la app que devuelve `getApp()`:
1. Comprueba que, tras el primer match, el router activo es el que elige Hono (registra su nombre, p. ej. `SmartRouter + TrieRouter`), sin fijarlo de forma frágil si no hace falta.
2. Haz `app.router.match('GET', '/media/a/uno.webp')` y guarda los parámetros devueltos. Luego haz matches de `/media/b/dos.webp` y `/api/admin/users/<id>`, y comprueba que los parámetros del primero **no cambiaron** (misma clave `a/uno.webp`).
3. Con peticiones concurrentes (`Promise.all`, ≥ 50) a `/media/<claves distintas inexistentes>` por `app.fetch`, comprueba que cada respuesta (404) corresponde a su petición, p. ej. por su `x-request-id` propio enviado en la petición, y que no hay cruces.

H2 se acepta sin cambio. No toques código de producción. Un commit `test(server): …` con la identidad del usuario, sin push y sin `Co-authored-by`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t4r "T03 implementer <estado> (R1): specs/003-rendimiento-plan-gratuito/checkpoints/T03.md"`.
