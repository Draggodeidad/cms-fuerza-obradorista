# 000 — Prueba de humo del flujo SDD · Spec

- Fecha: 2026-11-26 22:53 CST (America/Mexico_City)
- Estado: aprobada
- Rama: `feat/000-sdd-smoke`

## Problema
Antes de la primera feature real hay que comprobar que un Codex real en Herdr
lee las instrucciones del repo, escribe su checkpoint y que una sesión nueva
puede retomar solo con lo que quedó en disco.

## Usuarios
Coordinador (Claude Code) y workers (Codex CLI).

## Alcance
**Dentro:** checkpoint de prueba, una prueba de estructura, un commit acotado,
un archivo pendiente sin commit, pérdida simulada de la sesión y lectura desde una sesión nueva.

**Fuera:** cualquier archivo de la aplicación (`apps/`, `packages/`, `PROYECTO.md`, `database.sql`).

## Criterios de aceptación
- **CA-1** — El worker escribe `checkpoints/T00.md` con todos los campos de `docs/sdd-workflow.md` §8. · Verificación: lectura del archivo.
- **CA-2** — El worker ejecuta `scripts/sdd/check.sh` y registra el resultado. · Verificación: tabla de pruebas del checkpoint.
- **CA-3** — Solo cambian archivos bajo `specs/000-sdd-smoke/checkpoints/`. · Verificación: `git diff --stat <base>..HEAD` y `git status`.
- **CA-4** — Una sesión de Codex nueva, sin contexto previo, identifica worktree, avance y siguiente acción solo con el checkpoint. · Verificación: `checkpoints/T00-recovery.md` coincide con el checkpoint.

## Restricciones de la constitución que aplican
V.2 (sin código de aplicación sin tarea), V.4 (sin push, identidad del usuario).

## Preguntas abiertas
- (ninguna)
