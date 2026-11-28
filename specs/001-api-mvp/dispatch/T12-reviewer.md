# Encargo T12 — reviewer

- Feature: 001-api-mvp
- ID: T12
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `6597e3bc391012496e1a1b69f73dc13ce4373fac`
- Rama: `feat/001-t12-albums`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T12`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T12**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T12-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T12.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T12-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm --filter @fo/server test -- albums && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T12-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `6597e3b..HEAD` de `feat/001-t12-albums` contra la tarjeta T12, **CA-14** (S-4, S-8; ADR-0023, ADR-0024), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. Rutas y roles de la spec (álbumes E+, `DELETE` A, transiciones E+, fotos E+); prueba de permisos sin sesión/editor/admin en cada ruta; `photos/order` registrada antes de `photos/:mediaId` (prueba que `PATCH .../photos/order` no cae en la ruta del pie).
2. CRUD con slug (sufijo ≤ máximo del esquema; explícito duplicado → 409), fecha y lugar; `PATCH` con `updatedAt` → 409 `EDIT_CONFLICT` atómico.
3. Fotos: solo medios existentes (vía `getMediaByIds`); agregar al final sin duplicados (¿qué pasa al agregar una foto que ya está?); reordenar exige exactamente el conjunto actual (faltantes, extra, duplicados → 400); pie; quitar; al quitar la portada → `null`; portada solo un medio del álbum.
4. Transiciones como en notas; publicar exige ≥ 1 foto y alt en todas → 400 `PUBLISH_REQUIREMENTS`; `published_at` la primera vez; resto → 409 `INVALID_TRANSITION`.
5. Bitácora en todo, restaurar = `update` con `metadata.transition = "restore"`.
6. Coherencia con la lectura pública (T06): fotos ordenadas, solo publicados.
7. Capas: ningún import de repositorios ajenos; lecturas de otras tablas solo de lectura.
8. Alcance: `modules/albums/{routes,service,repository}.ts`, `schemas/albums.ts`, `test/albums/**`, `docs/api/albums.md`.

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
- Al terminar: `hc send t1y "T12 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T12-review.md"`.
