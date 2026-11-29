# Encargo T20c — reviewer

- Feature: 001-api-mvp
- ID: T20c
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `fdfe03a`
- Rama: `feat/001-t20c-albums-audit`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T20c`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T20c**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T20c-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T20c.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T20c-review.md`
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- audit-atomic/albums` → verde
  - `pnpm --filter @fo/server test -- albums` → verde
  - `pnpm --filter @fo/server test` → verde
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T20c-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `fdfe03a..HEAD` de `feat/001-t20c-albums-audit` contra la tarjeta T20c, CA-19 (parte de álbumes), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. **Las 8 acciones** (`createAlbum`, `updateAlbum`, `transitionAlbum`, `deleteAlbum`, `addPhotos`, `orderPhotos`, `updatePhoto`, `removePhoto`): un solo `db.batch` cada una, con la auditoría condicional **inmediatamente** después del UPDATE/DELETE decisivo del álbum. Sin `record` ni `waitUntil`.
2. **`mutatePhotos`:** sentencias de fotos guardadas por EXISTS de la versión anterior → UPDATE de versión/portada del álbum al final → auditoría justo después. El servicio lee la posición RETURNING del **álbum**, no el último resultado del batch. ¿Puede alguna sentencia de fotos afectar filas cuando el UPDATE del álbum pierde, y que eso deje fotos cambiadas sin auditoría (escritor perdedor)?
3. **`transitionAlbum`:** el estado va en la guarda SQL; cero filas → `INVALID_TRANSITION`/`EDIT_CONFLICT` según el caso actual y sin auditoría.
4. **Regresión:** el cambio en `test/albums/albums.test.ts` (ahora ejecuta el batch de `mutatePhotos` y mira la última sentencia) sigue al nuevo contrato y no relaja la prueba. ¿Mirar `results[statements.length - 1]` es lo correcto ahí, o debería mirar la posición del álbum?
5. **Pruebas nuevas:** trigger por acción con petición HTTP real → 500 sin cambios en álbum, fotos ni portada, y sin evento; carreras forzadas; triggers borrados en `finally`.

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
- Al terminar: `hc send t1y "T20c reviewer <veredicto>: specs/001-api-mvp/checkpoints/T20c-review.md"`.
