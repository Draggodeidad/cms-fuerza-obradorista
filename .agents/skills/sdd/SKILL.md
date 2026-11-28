---
name: sdd
description: Worker SDD de este repo (planner, implementer o reviewer). Úsala cuando recibas un encargo de specs/NNN-slug/dispatch/ID-rol.md o te pidan trabajar una tarea de specs/.
---

# SDD — worker Codex

Procedimiento: `docs/sdd-workflow.md` (§1 roles, §7 revisión y commits, §8 checkpoints).
Principios: `docs/constitution.md`.

1. Lee tu encargo completo.
2. Lee la referencia de tu rol:
   - planner → `references/planner.md`
   - implementer → `references/implementer.md`
   - reviewer → `references/reviewer.md`
3. Verifica worktree y rama antes de editar.
4. Checkpoint al iniciar, tras cada unidad, prueba o bloqueo (`specs/_templates/checkpoint-worker.md`).
5. Informa con `hc send <coordinador> "..."` al terminar o al bloquearte.
