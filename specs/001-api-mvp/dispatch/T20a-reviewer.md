# Encargo T20a — reviewer

- Feature: 001-api-mvp
- ID: T20a
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `304e7a4`
- Rama: `feat/001-t20a-audit-builders`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T20a`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T20a**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T20a-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T20a.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T20a-review.md`
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- audit-atomic` → verde
  - `pnpm --filter @fo/server test` → verde
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T20a-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `304e7a4..HEAD` de `feat/001-t20a-audit-builders` contra la tarjeta T20a, CA-19 (parte T20a), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. **Mapeo de columnas del `INSERT … SELECT`:** Drizzle puede emparejar las columnas por **posición**, no por nombre. Compara el SQL generado (`.toSQL()`) con el orden de `packages/db/src/schema/audit.ts` y comprueba que una prueba lee la fila insertada por la variante condicional y valida **todos** los campos (id, user_id, user_email, action, entity_type, entity_id, summary, metadata, ip_address, created_at con su codificación en ms).
2. **`changes() > 0`:** la sentencia no tiene `FROM` de entidad y depende de la mutación inmediatamente anterior. Las pruebas cubren: ganador, cero filas tras otro INSERT exitoso, DELETE, *trigger* que revierte todo el batch, DML intermedio (falso positivo documentado) y carrera tipo último admin. Corren sobre D1 real de Miniflare.
3. **Compatibilidad:** `record` conserva su contrato y sus usos (auth/users) siguen en verde; ningún servicio de dominio cambió todavía (eso es T20b–T20e).
4. **Tipos:** `insert` recibe `$inferSelect` en lugar de `$inferInsert`. ¿Es correcto o fuerza campos? Sin `any` ni *casts* indiscriminados; el retorno funciona como elemento de `deps.db.batch` (comprueba que tipa en una tupla).
5. **Triggers de prueba:** se eliminan en `finally` y no se filtran a otras pruebas ni a migraciones.
6. **Docs:** `docs/api/audit.md` describe la atomicidad de los servicios y el riesgo aceptado de Better Auth/users, coherente con ADR-0024 (`d9348e1`).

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
- Al terminar: `hc send t1y "T20a reviewer <veredicto>: specs/001-api-mvp/checkpoints/T20a-review.md"`.
