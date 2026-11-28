# Encargo T00 — reviewer

- Feature: 001-api-mvp
- ID: T00
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `bc82fc3633c59c31ee5ac2521aba82d35faf2766`
- Rama: `feat/001-t00-foundation`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T00`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T00**), `docs/constitution.md`, `docs/adr/README.md` (y los ADR que apliquen), encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T00-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T00.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T00-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
  - `pnpm --filter @fo/server test -- health` → solo corre la prueba de health
  - `bash /home/dragodeidad/Documents/fuerza-obradorista/scripts/sdd/check.sh` → OK (versión corregida por el coordinador en `feat/001-api-mvp` @ `d037c82`; la del worktree es la vieja y da falsos positivos en `node_modules`, no la cuentes como hallazgo)
- Checkpoint: `specs/001-api-mvp/checkpoints/T00-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + sección *Hallazgos* + *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `bc82fc3..HEAD` de `feat/001-t00-foundation` (commits `a6c25d4`, `2a5776c`, `e47bbdc`)
contra la tarjeta T00, CA-1, el plan (§Paquetes, §Servidor, §Pruebas, §Propiedad de archivos,
P-1, P-9) y la constitución. No edites código ni hagas commits.

Comprueba en particular:
1. **Alcance:** solo archivos de la tarjeta T00 (+ su checkpoint).
2. **CA-1:** la suite completa en verde; `GET /api/health` 200 `{"status":"ok"}` en la prueba de integración del Worker y a través de `hooks.server.ts`. Si quieres comprobar `pnpm dev`, usa el puerto **5311** y detenlo al terminar.
3. **Dependencias P-1:** todas instaladas en el paquete adecuado; versiones fijadas; `packages/server` puede importar `@fo/shared` y `@fo/db`; las tareas siguientes no necesitarán editar `package.json` ni el lockfile (señala lo que falte).
4. **TS estricto** (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`), ESLint con `no-explicit-any: error`, Prettier.
5. **`scripts/check-architecture.mjs`:** aplica las reglas del plan (routes ↛ repository; repository ↛ service/routes; ningún módulo importa `repository`/`public-repository` de otro). Prueba tú un caso negativo en un archivo temporal **fuera del repo o que borres después** y deja el árbol limpio.
6. **`apps/web`:** Svelte 5, `adapter-cloudflare`, `hooks.server.ts` delega `/api/*` y `/media/*` con `platform.env` y `platform.ctx`; sin estado global de módulo.
7. **`wrangler.jsonc`:** `DB` con `migrations_dir` → `../../packages/db/migrations`, `MEDIA` (R2), vars de `PROYECTO.md` §18.1, `compatibility_date` fijo, `nodejs_compat`, `observability.enabled`.
8. **vitest-pool-workers** con D1 y R2 en `packages/server`; filtro `test -- <nombre>`; `passWithNoTests`.
9. **Scripts raíz** declarados: `dev`, `build`, `lint`, `format`, `typecheck`, `test`, `db:generate`, `db:migrate:local`, `db:seed`, `db:seed-admin`, `api:smoke`, con rutas coherentes con el plan.
10. **Secretos:** `.dev.vars` ignorado; `.dev.vars.example` solo con claves de prueba públicas de Turnstile y un marcador; nada sensible en commits ni checkpoint.
11. Commits: Conventional Commits, identidad del usuario, sin `Co-authored-by`.

Cada hallazgo con severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla, cómo
reproducirlo y corrección sugerida. Sin hallazgos inventados; si no puedes verificar algo, dilo.
Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar y al terminar.
- Sin subagentes, sin push, sin commits, sin editar nada salvo tu checkpoint. Deja `git status` limpio salvo tu checkpoint.
- Al terminar: `hc send t1y "T00 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T00-review.md"`.
