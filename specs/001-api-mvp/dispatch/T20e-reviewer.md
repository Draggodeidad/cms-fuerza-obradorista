# Encargo T20e — reviewer

- Feature: 001-api-mvp
- ID: T20e
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `967dd27`
- Rama: `feat/001-t20e-social-settings-audit`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T20e`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T20e**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T20e-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T20e.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T20e-review.md`
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- audit-atomic/social-settings` → verde
  - `pnpm --filter @fo/server test -- social` y `-- settings` → verde
  - `pnpm --filter @fo/server test` → verde
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T20e-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `967dd27..HEAD` de `feat/001-t20e-social-settings-audit` contra la tarjeta T20e, CA-19 (parte de redes y ajustes), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. **Batch y adyacencia** en `create/update/delete/reorderSocialLinks` y `updateSettings`: un solo `db.batch` cada una, con la auditoría condicional justo después de la mutación decisiva; sin `record`/`waitUntil`.
2. **Reorder con `json_each`:** el `UPDATE … FROM json_each(?) AS ordering` es SQL válido en D1/SQLite (UPDATE-FROM, SQLite ≥ 3.33) y la lista va como **un** parámetro (no interpolada); el WHERE restringe a los IDs de la lista; `CAST(ordering.key AS INTEGER)` da el orden correcto; un evento global con `metadata.change = "order"` e `ids`. ¿Qué pasa con 0 filas afectadas (todos borrados) y con IDs parcialmente borrados?
3. **Lista vacía:** `{ ids: [] }` sin escritura ni auditoría. El cambio de la regresión `test/social/social.test.ts` (de 1 evento a 0) sigue a la decisión del plan (CA-19: cero mutaciones, cero filas). Comprueba que ninguna prueba de `test/hardening/**` esperaba ese evento.
4. **`updateSettings`:** render antes del batch; CAS por `updatedAt`; un CAS perdido → `EDIT_CONFLICT` sin fila; trigger → 500 sin cambios.
5. **Repositorio:** constructores sin `async`/`await` (salvo lecturas); tipos reales de Drizzle; sin `any`/casts nuevos; sin imports cruzados.
6. **Pruebas:** trigger por función vía HTTP → 500, snapshot D1 igual, sin evento; reorder fallido con todos los órdenes intactos; carreras; triggers borrados en `finally`.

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
- Al terminar: `hc send t1y "T20e reviewer <veredicto>: specs/001-api-mvp/checkpoints/T20e-review.md"`.
