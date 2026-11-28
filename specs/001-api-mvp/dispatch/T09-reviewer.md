# Encargo T09 — reviewer

- Feature: 001-api-mvp
- ID: T09
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `7d4604bda9fe00a17197b582ffd539b5c1b4ddf6`
- Rama: `feat/001-t09-media`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T09`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T09**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T09-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T09.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T09-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm --filter @fo/server test -- media && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T09-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `7d4604b..HEAD` de `feat/001-t09-media` contra la tarjeta T09, **CA-11** (S-9, S-11; ADR-0021, ADR-0022, ADR-0023; constitución III.5, IV.2), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. Rutas y roles de la spec: `GET · POST /api/admin/media` (E+), `GET · PATCH /api/admin/media/:id` (E+), `GET /api/admin/media/:id/usage` (E+), `DELETE /api/admin/media/:id` (A), `GET /media/*` (público). Prueba de permisos sin sesión/editor/admin en cada ruta de admin.
2. Subida: MIME en lista cerrada **y** magic bytes de WebP/JPEG/PNG/AVIF (prueba tú: PNG renombrado a webp, SVG con `image/svg+xml` y con MIME falso, polyglot, archivo vacío, cabecera truncada) → 415; > 5 MB → 413 sin leer cuerpos enormes a memoria si es evitable (¿se comprueba `Content-Length` o el tamaño del `File`?); imagen y miniatura validadas por separado.
3. Claves `media/AAAA/MM/<uuid>.<ext>` y `_thumb` generadas por el servidor; el nombre del cliente nunca entra en la clave (path traversal).
4. Si falla la BD, se borran los objetos de R2 (prueba simulada).
5. `GET /media/*`: solo sirve claves bajo `media/` (¿`/media/../`, `%2e%2e`, claves de otros prefijos?), `Content-Type` guardado, `ETag`, `public, max-age=31536000, immutable`, `x-content-type-options: nosniff`; 404 con envelope.
6. `usage` (ADR-0022): consultas de solo lectura sobre portada de nota, `content_json` (`"mediaId":"<id>"`), fotos y portada de álbum, hero/about/OG; sin importar otros módulos. `DELETE` → 409 `MEDIA_IN_USE` con usos o 204 borrando R2 y fila.
7. `getMediaByIds` conserva su firma; `PATCH` edita `altText` y `credit` con Zod; bitácora `create`/`update`/`delete`.
8. Ampliación autorizada: en `test/core/http.test.ts` solo el caso `/media/*`. Sin binarios en el repo (bytes generados en la prueba).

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
- Al terminar: `hc send t1y "T09 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T09-review.md"`.
