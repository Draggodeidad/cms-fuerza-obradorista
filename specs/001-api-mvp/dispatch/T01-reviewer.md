# Encargo T01 — reviewer

- Feature: 001-api-mvp
- ID: T01
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `f626b8b2b1ae8887dc91336ce269396d2726a6e7`
- Rama: `feat/001-t01-db-schema`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T01`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T01**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T01-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T01.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T01-review.md`
- Pruebas esperadas:
  - `pnpm --filter @fo/db test` → verde
  - `pnpm db:generate && git status --short packages/db` → vacío
  - `rm -rf apps/web/.wrangler && pnpm db:migrate:local` → aplica 0000 y 0001 desde cero; repetir → sin migraciones pendientes
  - `pnpm db:seed` → OK (sin usuarios)
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T01-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `f626b8b..HEAD` de `feat/001-t01-db-schema` contra la tarjeta T01, **CA-2** (S-7, P-2, D-A9), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. Equivalencia **tabla por tabla** con `database.sql`: columnas, tipos, `DEFAULT`, `NOT NULL`, `UNIQUE`/`COLLATE NOCASE`, `CHECK`, índices (incluidos parciales/DESC) y FKs con `ON DELETE`. Compara tú mismo la migración `0000_*.sql` con `database.sql` (no te fíes solo de la lista del checkpoint).
2. S-7: `user.must_change_password INTEGER NOT NULL DEFAULT 0 CHECK (… IN (0,1))` en Drizzle, migración y `database.sql`.
3. Cambio adicional en `database.sql`: `NOT NULL` explícito en las PK simples. Valora si mantiene la equivalencia y si es aceptable (en SQLite una PK TEXT sin `NOT NULL` admite NULL); señala cualquier otro cambio de `database.sql` no justificado.
4. `0001_*.sql`: 3 categorías y `site_settings` id 1 coherentes con `PROYECTO.md`/`database.sql`; registrada en el journal; `db:generate` no la regenera.
5. `createDb(d1)` sin estado global; esquema exportado para `@fo/server`; `timestamp_ms` en las fechas.
6. La prueba de integración aplica las migraciones reales y comprueba tablas, `CHECK`, FKs y datos fijos (p. ej., `post` publicado sin `published_at` rechazado).
7. `seed.sql` sin usuarios ni secretos.
8. Solo archivos de `packages/db/**` (sin `package.json`) y `database.sql`.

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
- Al terminar: `hc send t1y "T01 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T01-review.md"`.
