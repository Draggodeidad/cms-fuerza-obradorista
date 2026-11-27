---
description: Abre una feature SDD y prepara spec, plan y tasks; continúa a implementación si la petición lo autoriza
argument-hint: <descripción de la feature> [implementar]
---

Abre una feature para: $ARGUMENTS

Sigue `docs/sdd-workflow.md` §2–§4:

1. Siguiente `NNN` libre en `specs/` y slug corto. Rama `feat/NNN-slug` desde `main` (o la rama que indique el usuario).
2. `/sdd-spec` → `/sdd-plan` → `/sdd-tasks`, respetando las puertas de §2.
3. Commit de spec+plan+tasks+checkpoint (será el commit base).
4. Si la petición **autoriza implementar** y el alcance está definido, continúa con `/sdd-implement`. Si no, detente y resume qué falta decidir.
