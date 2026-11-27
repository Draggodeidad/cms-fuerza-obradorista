# Encargo T00 — recuperación (sesión nueva)

- Feature: 000-sdd-smoke
- ID: T00
- Rol: implementer (recuperación tras pérdida de sesión)
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `5a0955cba55913fda02d2e962be192d3a1abf493`
- Rama: `feat/000-t00-checkpoint`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/000-T00`
- Documentos: `specs/000-sdd-smoke/spec.md`, `plan.md`, `tasks.md` (solo lectura)
- Alcance de edición (únicos archivos permitidos):
  - `specs/000-sdd-smoke/checkpoints/T00-recovery.md`
- Pruebas esperadas: ninguna nueva
- Checkpoint: `specs/000-sdd-smoke/checkpoints/T00.md` (**solo lectura** en este encargo)
- Coordinador: terminal `t1y`

## Tarea
La sesión anterior de esta tarea se perdió. No tienes su contexto. Usa **solo** lo que hay en disco.

1. Lee `AGENTS.md` y `docs/sdd-workflow.md` §8 y §10.
2. Lee `specs/000-sdd-smoke/checkpoints/T00.md`, ejecuta `git status --short`, `git log --oneline 5a0955c..HEAD` y `git diff`.
3. Escribe `checkpoints/T00-recovery.md` con: fecha (`scripts/sdd/now.sh`), tu terminal (`$HC_TERMINAL_ID`), y tres apartados:
   **Worktree y rama** (según el checkpoint y según Git, ¿coinciden?), **Avance** (qué está hecho con evidencia y qué falta),
   **Siguiente acción** (la que dice el checkpoint, citada). Añade **Discrepancias** entre checkpoint y Git (o "ninguna").
4. **No ejecutes la siguiente acción**, no edites otros archivos, no hagas commits.
5. Informa: `hc send t1y "T00 recuperación hecho: specs/000-sdd-smoke/checkpoints/T00-recovery.md"`.
