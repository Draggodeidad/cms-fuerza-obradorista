# Encargo T20d — reviewer

- Feature: 001-api-mvp
- ID: T20d
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `fdfe03a`
- Rama: `feat/001-t20d-media-audit`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T20d`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T20d**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T20d-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T20d.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T20d-review.md`
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- audit-atomic/media` → verde
  - `pnpm --filter @fo/server test -- media` → verde
  - `pnpm --filter @fo/server test` → verde
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T20d-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `fdfe03a..HEAD` de `feat/001-t20d-media-audit` contra la tarjeta T20d, CA-19 (parte de medios), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. **Batch y adyacencia:** en `uploadMedia`, `patchMedia` y `deleteMedia`, la mutación y `auditInsert(..., { onlyIfChanged: true })` van en un solo `db.batch`, sin DML intermedio; el resultado se decide con el RETURNING del mismo batch.
2. **`patchMedia`:** CAS interno con el `updatedAt` leído, versión monótona (¿`max(now, anterior + 1 ms)`?), `EDIT_CONFLICT` sin auditoría si pierde. ¿Qué pasa si el medio se borra entre `find` y el batch? (¿404 o 409?; ¿está documentado y probado?). El contrato del cliente no cambia (no se le exige `updatedAt`).
3. **`uploadMedia`:** orden put original → put miniatura → batch. En cualquier fallo se espera la compensación de R2 y se conserva el error original. Se quitó la compensación manual de la fila. El log del fallo de limpieza no serializa errores de R2 ni datos sensibles. `rows[0]!`: ¿puede ser `undefined` en algún camino?
4. **`deleteMedia`:** usos → `R2.delete` → batch `[DELETE RETURNING, audit]`. Fallo de R2: D1 intacta y sin evento. Fallo de auditoría: fila conservada y sin evento. El reintento completa el borrado. `MEDIA_IN_USE` sin cambios.
5. **Pruebas:** el *trigger* por función con petición HTTP real → 500, *snapshot* D1 igual y sin evento; carreras forzadas tras validar; trigger borrado en `finally`; las regresiones de `test/media/**` no se relajaron (revisa el diff de esos archivos, si existe).
6. **Repositorio:** `getMediaByIds` y las consultas de uso siguen igual; ningún import de repositorios ajenos.
7. **Docs:** `docs/api/media.md` explica que el rollback solo cubre D1 y el comportamiento ante cada fallo.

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
- Al terminar: `hc send t1y "T20d reviewer <veredicto>: specs/001-api-mvp/checkpoints/T20d-review.md"`.
