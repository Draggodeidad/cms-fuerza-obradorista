# Encargo PLAN2 — planner

- Feature: 001-api-mvp (seguimiento tras la revisión del usuario, 2026-11-28)
- ID: PLAN2
- Rol: planner
- Instrucciones del rol: `.agents/skills/sdd/references/planner.md`
- Commit base: `bf71d41` (spec). La punta de la rama es el commit `chore(001): despachar PLAN2…` del coordinador, que solo agrega este encargo y el checkpoint del coordinador.
- Rama: `feat/001-seguimiento`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md` (**CA-19…CA-22**, S-13, S-14, filas nuevas del *Contrato HTTP*), `specs/001-api-mvp/tasks.md` (tarjetas T20, T21), `MEMORY.md` (últimas 6 entradas), `docs/constitution.md`, `docs/adr/0018-*.md`, `0022-*.md`, `0024-*.md`, `0031-*.md`, `PROYECTO.md` §7.3, §7.4, §9.3, §14, el código de `packages/server/src/**` y `packages/server/test/**`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/plan.md` (solo **agrega** una sección al final; no cambies lo existente)
  - `specs/001-api-mvp/checkpoints/PLAN2.md`
- Pruebas esperadas: ninguna obligatoria. Puedes correr pruebas exploratorias de solo lectura (p. ej. un archivo temporal **fuera del repo** o que borres después) para comprobar el comportamiento de `db.batch` en D1/Miniflare. Deja `git status` limpio salvo los dos archivos del alcance.
- Checkpoint: `specs/001-api-mvp/checkpoints/PLAN2.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Agrega al final de `plan.md` la sección `## Seguimiento 2026-11-28 (T20, T21, T23, T24)` con:
contexto del código actual, diseño, decisiones (con alternativa descartada), archivos, pruebas
por CA-19…CA-22, riesgos y **desglose propuesto** (tareas ≤ 1 día, dependencias, archivos
previstos, cuáles son independientes). Los IDs T20, T21, T23 y T24 ya están reservados; si
divides T20, usa `T20a`, `T20b`…

Puntos que el diseño debe resolver con evidencia del código (cita archivo:línea):

1. **T20 · bitácora atómica (CA-19).**
   - Inventario de cada llamada a `record(...)` en `packages/server/src/**`: módulo, función, mutación previa y si es atómica hoy.
   - API nueva de `audit` para devolver la sentencia (p. ej. `auditInsert(deps, entry)` → elemento de `db.batch`) sin romper `record` donde siga haciendo falta (auth, users).
   - **Mutaciones condicionales:** con `updatedAt` (409 `EDIT_CONFLICT`), los guardas de transición y la carrera del último admin, ¿cómo se evita una fila de auditoría si la mutación no afecta filas, dentro del mismo batch? Evalúa `INSERT … SELECT … WHERE changes() > 0` o `WHERE EXISTS(…)` frente a releer después. **Compruébalo** en D1 de Miniflare (`@cloudflare/vitest-pool-workers`) y anota el resultado.
   - Mutaciones de varias sentencias (álbum con fotos, reordenar, publicar con redirección de slug, medios con R2): qué va en el batch y el orden con R2 (subida y borrado).
   - Cómo probar el fallo de auditoría: p. ej. un *trigger* temporal `BEFORE INSERT ON audit_log … RAISE(ABORT)` en la prueba, y qué asserts (500, mutación no persiste, sin fila).
   - Alcance explícito de lo que **no** se cubre: `auth/handler.ts`, `auth/better-auth.ts` y `modules/users/service.ts` (llamadas a la API de Better Auth). Si alguna de `users` puede hacerse atómica con poco coste (p. ej. reescribir `setRole` como `UPDATE` directo en el batch), propónlo como opción **separada** con su riesgo; por defecto queda como riesgo aceptado.
2. **T21 · re-render por alt (CA-20, S-14).**
   - Consulta en `media/repository.ts` de notas **publicadas** y de ajustes (`about`, `privacy`) cuyo `content_json` contiene el `mediaId` (formato canónico de ADR-0022), y su forma en la respuesta del `PATCH` (`staleContent`), solo si `altText` cambia.
   - `POST /api/admin/posts/rerender` (E+) y `POST /api/admin/settings/rerender` (A): servicios, validación Zod en `@fo/shared`, uso de `getMediaByIds` y del render existente, `updatedAt` nuevo, auditoría `update` con `metadata.change = "content_rerendered"` **en el mismo batch** (depende de T20), `skipped`.
   - Texto nuevo del mensaje de `EDIT_CONFLICT` (en `@fo/shared/errors`).
   - `docs/api/**` a actualizar y pruebas de permisos (sin sesión / editor / admin) de ambos endpoints, más su lugar en la matriz de T16 (`test/hardening/**` o donde esté).
   - Confirma con el texto de ADR-0018/ADR-0022 y `PROYECTO.md` §9.3 que no hay ciclo ni re-render en la lectura.
3. **T23 · spike de frontend (CA-21).** Rama propia, no se integra. Qué paquetes y versiones probar (Tailwind v4, shadcn-svelte, bits-ui, sveltekit-superforms, formsnap) contra SvelteKit 3.4.1 / Svelte 5.59 / Vite 8; qué archivos de `apps/web` tocaría; prueba del formulario; criterio de éxito o bloqueo. No instales nada en esta tarea.
4. **T24 · `pnpm audit --prod` (CA-22).** Explica por qué `better-auth>drizzle-kit` aparece como producción (*peer* opcional resuelto por pnpm 11.4) y propone la corrección mínima **sin silenciar avisos** (p. ej. `overrides` con `"-"`, `peerDependencyRules`, `packageExtensions`, mover `drizzle-kit`). Puedes leer la documentación local de pnpm o probar en una copia **fuera del repo**; no toques `package.json` ni el lockfile del repo.
5. **Paralelismo:** qué tareas pueden correr a la vez sin compartir archivos (tope: 3 implementers). T23 y T24 tocan `package.json`/lockfile: indica cómo evitar conflictos (T23 no se integra).

Si algo de la spec es ambiguo o contradice la constitución o un ADR, escríbelo en la sección como pregunta y márcalo como bloqueo en el checkpoint; no lo inventes.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance. No edites `tasks.md`.
- Al terminar o bloquearte: `hc send t1y "PLAN2 planner <estado>: specs/001-api-mvp/checkpoints/PLAN2.md"`.
