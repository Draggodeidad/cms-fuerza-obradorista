---
description: Toma la siguiente tarea lista, la despacha a Codex, la revisa, integra y valida
argument-hint: <NNN-slug> [ID]
---

Feature: $ARGUMENTS

Sigue `docs/sdd-workflow.md` §6–§8:

1. Siguiente tarea `lista` (o el ID indicado). Paralelo solo si es independiente y sin archivos en común.
2. `scripts/sdd/new-worktree.sh` y verificación de directorio, rama y base.
3. Encargo en `dispatch/ID-implementer.md`, `checkpoint.md` y `tasks.md` **antes** de lanzar.
4. `scripts/sdd/dispatch.sh`; espera acotada con `hc wait`; verifica en disco.
5. Reviewer Codex distinto → verifica hallazgos → cambios si hacen falta.
6. Integra en serie, pruebas integradas, `hecha`, commit del tablero.
