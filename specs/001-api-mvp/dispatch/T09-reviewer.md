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

Revisa el diff `7d4604b..HEAD` de `feat/001-t09-media` contra la tarjeta T09, **CA-11** — **re-revisión acotada** de H1 y H3 de la primera revisión (`/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/checkpoints/T09-review-r1.md`). El resto ya se revisó; céntrate en `git diff c80a987..HEAD` (commits `b652916`, `22068a5`, `d82f886`), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. H1: repite tus sondas de la primera revisión (JPEG de 3 bytes, PNG de 24, WebP de 20, AVIF solo `ftyp`, prefijo JPEG + SVG) en imagen **y** miniatura, con y sin `width`/`height` del cliente → 415. Las dimensiones se leen de la cabecera; comprueba que el recorrido de segmentos JPEG / cajas AVIF no puede entrar en bucle infinito ni leer fuera de rango con longitudes manipuladas (0, enormes, negativas).
2. Imágenes válidas mínimas de los 4 formatos siguen aceptándose con sus dimensiones correctas.
3. H3: R2 se borra antes que la fila; un fallo de R2 deja la fila y un reintento completa el borrado (regresión).
4. H2 fue **descartado** por el coordinador para T09 (decisión transversal pendiente): no lo cuentes.
5. Sin cambios fuera de `modules/media/**`, `test/media/**`, `docs/api/media.md` y el checkpoint.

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
