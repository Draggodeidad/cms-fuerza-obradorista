# Encargo T20b — reviewer

- Feature: 001-api-mvp
- ID: T20b
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `fdfe03a`
- Rama: `feat/001-t20b-posts-audit`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T20b`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T20b**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T20b-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T20b.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T20b-review.md`
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- audit-atomic/posts` → verde
  - `pnpm --filter @fo/server test -- posts` → verde (incluye posts-state)
  - `pnpm --filter @fo/server test` → verde
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T20b-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `fdfe03a..HEAD` de `feat/001-t20b-posts-audit` contra la tarjeta T20b, CA-19 (parte de notas y categorías), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. **Batch y adyacencia:** `createPost`, `updatePost`, `transitionPost`, `deletePost` y `renameCategory` usan un solo `db.batch`, con `auditInsert(..., { onlyIfChanged: true })` justo después de la sentencia decisiva. Sin DML intermedio, sin `record`/`waitUntil`.
2. **Slug y redirect:** en `updatePost` de una nota publicada, el orden es INSERT condicional del redirect → UPDATE CAS RETURNING → auditoría. Ojo: el INSERT del redirect es DML **antes** del UPDATE, no entre el UPDATE y la auditoría. ¿Puede ese INSERT hacer que `changes()` dé un falso positivo si el UPDATE no afecta filas? Compruébalo leyendo el SQL. El trigger revierte ambos.
3. **Reintento de slug y `SLUG_TAKEN`:** un fallo de auditoría (trigger) no se confunde con una colisión de slug ni dispara reintentos (cómo se distingue el error de UNIQUE del de RAISE).
4. **Guardas:** CAS por `updatedAt` y estado en las transiciones; versión monótona; cero filas → el 409/404 actual sin auditoría. Lee también los cambios del repositorio (`posts/repository.ts`, `categories.repository.ts`): los constructores no ejecutan SQL.
5. **Regresión:** el cambio en `test/posts-state/posts-state.test.ts` (`toBeNull` → `toEqual([])`) refleja el nuevo contrato del repositorio y no relaja la prueba.
6. **Pruebas nuevas:** trigger por función con petición HTTP real → 500, *snapshot* de D1 igual (incluidos `updatedAt`, estado, HTML y redirect) y sin evento; carreras forzadas tras validar; triggers borrados en `finally`.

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
- Al terminar: `hc send t1y "T20b reviewer <veredicto>: specs/001-api-mvp/checkpoints/T20b-review.md"`.
