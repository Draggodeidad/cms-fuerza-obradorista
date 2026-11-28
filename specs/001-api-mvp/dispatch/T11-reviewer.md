# Encargo T11 — reviewer

- Feature: 001-api-mvp
- ID: T11
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `6597e3bc391012496e1a1b69f73dc13ce4373fac`
- Rama: `feat/001-t11-posts-state`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T11`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T11**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T11-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T11.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T11-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm --filter @fo/server test -- posts-state && pnpm --filter @fo/server test -- posts && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T11-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `6597e3b..HEAD` de `feat/001-t11-posts-state` contra la tarjeta T11, **CA-13** (S-8; ADR-0023, ADR-0024) y la corrección del H1 menor de la revisión de T10 (slug ≤ 300 con sufijo), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. Rutas `POST /api/admin/posts/:id/{publish,unpublish,archive,restore}` (E+) y `DELETE /api/admin/posts/:id` (A); prueba de permisos sin sesión/editor/admin en cada una; las rutas de T10 siguen intactas.
2. Transiciones: borrador→publicada, publicada→borrador, publicada/borrador→archivada, archivada→borrador; el resto → 409 `INVALID_TRANSITION`. Actualización condicionada al estado leído (sin carreras).
3. `publish`: título, resumen, categoría, portada con alt y alt en **todas** las imágenes del cuerpo (incluidas anidadas) → 400 `PUBLISH_REQUIREMENTS` con lista de faltantes; `published_at` solo la primera vez y conservado al republicar; `PATCH publishedAt` con su regla documentada.
4. `DELETE`: borra nota y redirecciones, no medios; auditado.
5. Bitácora `publish`, `unpublish`, `archive`, `update` con `metadata.transition = "restore"`, `delete`.
6. H1 de T10: `availableSlug` nunca supera 300 caracteres; prueba con título de 300 repetido.
7. Coherencia con la lectura pública (T06): una nota despublicada o archivada deja de salir; su slug anterior no redirige a contenido no publicado.
8. `docs/api/posts.md`: rutas nuevas, errores y diagrama de estados.
9. Alcance: `modules/posts/{routes,service,repository}.ts`, `schemas/posts.ts`, `test/posts-state/**`, `docs/api/posts.md`.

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
- Al terminar: `hc send t1y "T11 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T11-review.md"`.
