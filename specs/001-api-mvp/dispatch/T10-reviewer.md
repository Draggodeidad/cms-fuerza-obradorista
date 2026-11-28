# Encargo T10 — reviewer

- Feature: 001-api-mvp
- ID: T10
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `7d4604bda9fe00a17197b582ffd539b5c1b4ddf6`
- Rama: `feat/001-t10-posts`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T10`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T10**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T10-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T10.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T10-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm --filter @fo/server test -- posts && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T10-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `7d4604b..HEAD` de `feat/001-t10-posts` contra la tarjeta T10, **CA-12** (S-3; ADR-0018, ADR-0019, ADR-0024; constitución II.3, III.1, III.2, IV.2), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. Rutas exactamente las de la spec para T10 (`GET /api/admin/categories`, `PATCH /api/admin/categories/:id`, `GET · POST /api/admin/posts`, `GET · PATCH /api/admin/posts/:id`); **sin** transiciones ni `DELETE` (son de T11). Roles: categorías `GET` E+ y `PATCH` A; notas E+. Prueba de permisos sin sesión/editor/admin en **cada** ruta.
2. Zod en params, query y body; `pageSize` ≤ 50; filtros `q`, `status`, `category`.
3. Slug: `slugify`, sufijo único sin carreras evidentes; explícito duplicado → 409 `SLUG_TAKEN`; cambio de slug de una publicada guarda `post_slug_redirect` (¿y si el nuevo slug coincide con un redirect existente o con el slug anterior?).
4. Concurrencia: `PATCH` con `updatedAt` no vigente → 409 `EDIT_CONFLICT` (comparación atómica, no leer-y-luego-escribir sin condición). Categorías también con `updatedAt`.
5. `content_json` validado con el esquema de T03; `content_html` generado en servidor con `renderContent` + `getMediaByIds`; el cliente nunca envía HTML (¿se ignora o rechaza un `content_html` en el body?). Portada e imágenes del cuerpo deben existir.
6. DTO de detalle con `cover`, `author: UserSummary | null` (lectura de solo lectura de la tabla `user`, autorizada por el coordinador), `category`; sin campos sensibles del autor.
7. Bitácora `create` y `update` (y `update` de `category`) con `user_email` del actor.
8. Capas y alcance: `modules/posts/{routes,service,repository}.ts`, `categories.{service,repository}.ts`, `schemas/posts.ts`, `test/posts/**`, `docs/api/posts.md`; no se tocó `app.ts`.
9. `docs/api/posts.md` documenta cada ruta, rol, ejemplos y errores.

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
- Al terminar: `hc send t1y "T10 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T10-review.md"`.
