---
description: Despacha a un planner Codex para escribir plan.md y revísalo
argument-hint: <NNN-slug>
---

Feature: $ARGUMENTS

Sigue `docs/sdd-workflow.md` §4 y §6 con rol **planner**:
encargo `dispatch/PLAN-planner.md`, checkpoint `checkpoints/PLAN.md`, terminal `fNNN-plan`,
cwd = raíz del repo en `feat/NNN-slug`. Lanza con `scripts/sdd/dispatch.sh`.
Si Codex está pausado por límite, escribe el plan tú y anótalo en `checkpoint.md`.
Revisa el plan contra la spec y la constitución antes de aceptarlo.
