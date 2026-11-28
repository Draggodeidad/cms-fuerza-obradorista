# Encargo T02 — reviewer

- Feature: 001-api-mvp
- ID: T02
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `f626b8b2b1ae8887dc91336ce269396d2726a6e7`
- Rama: `feat/001-t02-contracts`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T02`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T02**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T02-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T02.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T02-review.md`
- Pruebas esperadas:
  - `pnpm --filter @fo/shared test && pnpm typecheck && pnpm lint` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T02-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `f626b8b..HEAD` de `feat/001-t02-contracts` contra la tarjeta T02, **CA-3** (S-5, S-8, S-11; ADR-0008, ADR-0016, ADR-0017), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. Catálogo de errores: **todos** los códigos de la spec §Convenciones con su HTTP exacto y mensaje por defecto en español mostrable; envelope `{ error: { code, message, details? } }`.
2. Paginación: `page` ≥ 1 (def. 1), `pageSize` 1–50 (def. 20), coerción desde query string; respuesta `{ items, page, pageSize, total }`.
3. Enums iguales a los `CHECK` de `database.sql` (compara tú mismo con `database.sql`, no solo con la copia de la prueba): roles, estados de nota y álbum, plataformas, acciones y entidades de bitácora; proveedores de embed (5).
4. `slugify`: "Asamblea en Tabasco" → `asamblea-en-tabasco`; acentos, ñ, signos, espacios dobles, cadena vacía; comportamiento razonable con guiones repetidos y extremos.
5. `ids.ts` UUID v7; `media.ts` (`mediaUrl(key, baseUrl)` sin dobles barras; MIME permitidos WebP/JPEG/PNG/AVIF, sin SVG); `dto.ts` (`MediaItem`, `UserSummary`, `isoDate` ISO 8601 UTC con ms); `auth.ts` (`AuthUser` con los 6 campos); `limits.ts` (S-11).
6. `docs/api/README.md`: convenciones con ejemplos de error, paginación, concurrencia (`updatedAt` → 409 `EDIT_CONFLICT`), cabeceras (`x-request-id`, `no-store`) y uso de `hc`; excepción de formato en `/api/auth/*` (ADR-0017). Coherente con la spec.
7. No se tocó `packages/shared/src/index.ts`, `package.json` ni nada fuera del alcance.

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
- Al terminar: `hc send t1y "T02 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T02-review.md"`.
