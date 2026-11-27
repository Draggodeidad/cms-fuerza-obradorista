---
description: Reconcilia Git, checkpoints y sesiones de Herdr/Codex y continúa desde la siguiente acción autorizada
argument-hint: [NNN-slug]
---

Feature: $ARGUMENTS (si falta, la de `checkpoint.md` más reciente con trabajo abierto).

Sigue `docs/sdd-workflow.md` §10:

1. `scripts/sdd/status.sh [NNN]`.
2. Lee `checkpoint.md` y los `checkpoints/*.md` de cada worktree.
3. Por tarea: reconecta con la terminal viva, retoma por ID (`codex resume <id>`) o inicia Codex nuevo con encargo + checkpoint + diff. Reusa la rama.
4. No repitas pasos con evidencia. Actualiza `checkpoint.md` y `tasks.md`.
5. Continúa con la siguiente acción autorizada; si no hay autorización para implementar, informa y detente.
