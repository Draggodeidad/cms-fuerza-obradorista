# Encargo T04 — reviewer

- Feature: 001-api-mvp
- ID: T04
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `5b64a7c9689b921a94913783d9f923e91d694c22`
- Rama: `feat/001-t04-core`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T04`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T04**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T04-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T04.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T04-review.md`
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- core` → verde
  - `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T04-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `5b64a7c..HEAD` de `feat/001-t04-core` contra la tarjeta T04, **CA-5** (ADR-0014, ADR-0016, ADR-0024, ADR-0027; constitución II.3, II.4, III.1, III.3), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. Toda respuesta de `/api/*` — también 400, 404, 500 y errores lanzados antes de llegar a una ruta — lleva `x-request-id`, `Cache-Control: private, no-store` y las cabeceras de `secureHeaders`. Comprueba el orden de middlewares en `app.ts` y reprodúcelo con una petición.
2. 400 `VALIDATION_ERROR` con `details` vía `http/validator.ts`; 404 `NOT_FOUND` con envelope; 500 `INTERNAL_ERROR` sin traza ni mensaje interno en el cuerpo.
3. Logger: una línea JSON por petición con `requestId`, `method`, `path`, `status`, `durationMs`, `userId`; **sin** query, cuerpos, cookies ni `authorization`; la prueba captura el log con una cookie conocida. Valora si la `stack` registrada en 500 puede filtrar datos sensibles.
4. `x-request-id` entrante: se valida antes de reutilizarlo (sin inyección en logs/cabeceras).
5. Sin estado global de módulo; `deps` por petición (`db`, `media`, `env`, `now`, `ctx`).
6. Routers vacíos de los 7 módulos montados (`/api/admin/{users,media,posts,categories,albums,social-links,settings,audit-log}` y `/media`), y `AppType` infiere rutas añadidas en un router (prueba `app-type.test.ts`); las tareas de módulo no necesitarán tocar `app.ts`.
7. `audit.record()` inserta en `audit_log` con `user_email` y `metadata` JSON; `getMediaByIds(deps, ids)` → `MediaItem[]` con `mediaUrl` y `MEDIA_BASE_URL`.
8. Setup de pruebas: aplica las migraciones reales de `packages/db/migrations`; helpers de BD y peticiones reutilizables por otras tareas.
9. Ampliaciones autorizadas por el coordinador: `packages/server/{vitest.config.ts,wrangler.test.jsonc,src/index.ts}`, `test/env.d.ts`, y en `apps/web` **solo** `MEDIA_BASE_URL` → raíz en `wrangler.jsonc` y `worker-configuration.d.ts` regenerado. Comprueba que no hay otros cambios en `apps/web`.
10. Capas: rutas → servicio → repositorio; ningún módulo importa el repositorio de otro (`pnpm lint` incluye `check-architecture`).

Revisión general obligatoria: alcance (solo archivos de la tarjeta + su checkpoint); capas
`routes → service → repository → db` y ningún módulo importa el repository de otro; Zod en toda
entrada; `requireRole` en cada `/api/admin/*` y prueba de permisos sin sesión / editor / admin
cuando la tarea crea endpoints; TypeScript estricto sin `any`; secretos fuera de código, logs,
checkpoints y commits; Conventional Commits con identidad del usuario y sin `Co-authored-by`.

Cada hallazgo con severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla, cómo
reproducirlo y corrección sugerida. Sin hallazgos inventados; si no puedes verificar algo, dilo.
Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar y al terminar.
- Sin subagentes, sin push, sin commits, sin editar nada salvo tu checkpoint. No levantes servidores dev. Deja `git status` limpio salvo tu checkpoint.
- Al terminar: `hc send t1y "T04 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T04-review.md"`.
