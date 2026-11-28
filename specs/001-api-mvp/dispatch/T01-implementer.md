# Encargo T01 — implementer

- Feature: 001-api-mvp
- ID: T01
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `f626b8b2b1ae8887dc91336ce269396d2726a6e7`
- Rama: `feat/001-t01-db-schema`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T01`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T01 — Esquema Drizzle, migraciones y datos base**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, `database.sql` (referencia), `PROYECTO.md` §9
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T01):
  - `packages/db/**` (excepto `packages/db/package.json`)
  - `database.sql`
  - `specs/001-api-mvp/checkpoints/T01.md`
- Criterios de aceptación: **CA-2** de la spec; S-7; lista de comprobación tabla por tabla (ver abajo).
- Pruebas esperadas:
  - `pnpm --filter @fo/db test` → verde
  - `pnpm db:generate && git status --short packages/db` → vacío (sin cambios sobre la migración comprometida)
  - `rm -rf apps/web/.wrangler && pnpm db:migrate:local` → aplica desde cero (estado local limpio); repetirlo → "No migrations to apply" o equivalente
  - `pnpm db:seed` → carga datos de demostración (si creas `src/seed.sql`)
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T01.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T01** de `specs/001-api-mvp/tasks.md` (plan §Paquetes, P-2).

Entregable:
- `packages/db/src/schema/{auth,media,posts,albums,social,settings,audit}.ts` equivalentes a `database.sql`: `timestamp_ms`, `CHECK`, índices y FKs iguales. Incluye la columna de **S-7**: `user.must_change_password INTEGER NOT NULL DEFAULT 0 CHECK (must_change_password IN (0,1))`.
- `createDb(d1)` en `packages/db/src/index.ts` (exporta también el esquema), `packages/db/drizzle.config.ts` (el script raíz `db:generate` corre `drizzle-kit generate --config=drizzle.config.ts` dentro de `packages/db`).
- `packages/db/migrations/0000_*.sql` (esquema, generado con drizzle-kit) y `0001_*.sql` (datos fijos: las 3 categorías y `site_settings` id 1, D-A9; usa `drizzle-kit generate --custom` o equivalente para que quede en el journal y `db:generate` no produzca cambios).
- `packages/db/src/seed.sql` de demostración (opcional, **sin usuarios**; lo carga `pnpm db:seed`).
- `database.sql` actualizado con la columna de S-7 (y nada más salvo que encuentres una discrepancia, que anotas).
- Prueba de integración del esquema en `packages/db/test/**` con D1 de Miniflare: aplica las migraciones (`applyD1Migrations`/`readD1Migrations` del pool; ajusta `packages/db/vitest.config.ts` y añade un setup en `packages/db/test/` si hace falta) y comprueba tablas, `CHECK`, FKs y los datos fijos (p. ej., un `post` publicado sin `published_at` es rechazado; las 3 categorías y `site_settings.id = 1` existen).

Criterios observables (CA-2): esquema Drizzle equivalente a `database.sql` + S-7; `pnpm db:generate` sin cambios; `pnpm db:migrate:local` aplica desde cero; las migraciones dejan las 3 categorías y `site_settings.id = 1`; `pnpm db:seed` carga demo; la prueba de integración comprueba tablas, `CHECK` y FKs. En tu checkpoint deja una **lista de comprobación** con cada tabla, índice y `CHECK` de `database.sql` y su equivalente.

Nota: `packages/db/vitest.config.ts` hoy apunta a `../server/wrangler.test.jsonc` (de T00, fuera de tu alcance, no lo edites). Si necesitas otra config de wrangler para las pruebas de db, créala dentro de `packages/db/`. T04 aplicará estas mismas migraciones en las pruebas de `packages/server` (`migrations_dir` → `../db/migrations`), así que no cambies su ubicación.

## Instrucciones adicionales del coordinador
- T00 ya creó el lockfile: corre `pnpm install --frozen-lockfile` al empezar (store de pnpm compartido).
- **No edites** `package.json` (raíz ni de paquetes), `pnpm-lock.yaml`, `pnpm-workspace.yaml` ni configs fuera de tu alcance (`tsconfig*`, `eslint.config.*`, `wrangler*.jsonc`, `apps/web/**`, `scripts/check-architecture.mjs`…). Si los necesitas, marca bloqueo en tu checkpoint y avisa; el coordinador decide.
- No edites `docs/adr/**`, `PROYECTO.md`, `specs/**` (salvo tu checkpoint) ni archivos de otras tareas.
- Escribe el checkpoint **al iniciar** y después de cada avance verificable: rama, último commit, archivos sin commit, pruebas con resultado y hora (`scripts/sdd/now.sh`), bloqueo y siguiente acción concreta. Anota tu terminal (`echo $HC_TERMINAL_ID`) y el ID de sesión de Codex si lo ves.
- Commits locales acotados a tu alcance (Conventional Commits en español), identidad Git del usuario, **sin push y sin `Co-authored-by`**.
- No levantes servidores dev.
- Sin secretos en checkpoints, encargos ni commits; `.dev.vars` nunca se sube.
- Antes de avisar que terminaste, corre también `pnpm lint && pnpm typecheck` en tu worktree.
- Si `scripts/sdd/check.sh` aplica, usa la versión del worktree (ya corregida).

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t1y "T01 implementer <estado>: specs/001-api-mvp/checkpoints/T01.md"`.
