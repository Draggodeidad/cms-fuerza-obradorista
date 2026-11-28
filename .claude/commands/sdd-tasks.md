---
description: Convierte el desglose del plan en el tablero tasks.md y crea el commit base
argument-hint: <NNN-slug>
---

Feature: $ARGUMENTS

Escribe `specs/NNN-slug/tasks.md` con `specs/_templates/tasks.md` (`docs/sdd-workflow.md` §4).
Cada tarea: ID, dependencias, archivos previstos, criterios, estado (`pendiente`/`lista`).
Marca independientes las que no comparten archivos.
Commit `docs(NNN): spec, plan y tareas` en `feat/NNN-slug`: ese es el commit base. Anótalo en `checkpoint.md`.
