# Encargo T00 — implementer

- Feature: 000-sdd-smoke
- ID: T00
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `5a0955cba55913fda02d2e962be192d3a1abf493`
- Rama: `feat/000-t00-checkpoint`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/000-T00`
- Documentos: `specs/000-sdd-smoke/spec.md`, `plan.md`, `tasks.md` (solo lectura)
- Alcance de edición (únicos archivos permitidos):
  - `specs/000-sdd-smoke/checkpoints/T00.md`
  - `specs/000-sdd-smoke/checkpoints/T00-notes.md`
- Pruebas esperadas: `scripts/sdd/check.sh` → `OK: estructura SDD completa`
- Checkpoint: `specs/000-sdd-smoke/checkpoints/T00.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea
Prueba de humo del flujo SDD. **No edites ningún archivo de la aplicación ni de configuración.**

1. Lee `AGENTS.md`, `docs/sdd-workflow.md` (§8) y la referencia del implementer. Verifica pwd y rama.
2. Escribe `checkpoints/T00.md` con la plantilla (estado `en-curso`). Fecha con `scripts/sdd/now.sh`.
   Obtén tu terminal con `echo $HC_TERMINAL_ID`. Si puedes ver tu ID de sesión de Codex, anótalo; si no, "desconocida".
3. **Unidad 1:** ejecuta `scripts/sdd/check.sh`, anota comando y resultado en el checkpoint, y haz commit **solo** de `T00.md`:
   `chore(000): checkpoint inicial de T00`. Comprueba antes `git var GIT_AUTHOR_IDENT`. Actualiza el checkpoint con ese commit (ese segundo cambio queda sin commit, está bien).
4. **Unidad 2 (déjala a medias a propósito):** crea `checkpoints/T00-notes.md` con la línea
   `Unidad 2: notas de verificación — pendiente de completar`. **No** le hagas commit.
5. Actualiza `T00.md`: estado `interrumpido`, archivos pendientes (los dos sin commit),
   pruebas, y como **siguiente acción**: "Completar la unidad 2: añadir a T00-notes.md la salida de `git log --oneline -3`, hacer commit de T00.md y T00-notes.md con `chore(000): completar T00`".
6. Detente ahí. No completes la unidad 2. Informa: `hc send t1y "T00 implementer interrumpido: specs/000-sdd-smoke/checkpoints/T00.md"`.

Criterios: CA-1, CA-2, CA-3 de la spec.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Sin subagentes, sin push, sin editar fuera del alcance.
