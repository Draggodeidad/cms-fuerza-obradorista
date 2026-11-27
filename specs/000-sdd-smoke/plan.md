# 000 — Prueba de humo del flujo SDD · Plan

- Fecha: 2026-11-26 22:53 CST (America/Mexico_City)
- Autor: coordinador (plan trivial; no se despacha planner)
- Spec: `specs/000-sdd-smoke/spec.md`

## Diseño
Una sola tarea T00 en un worktree propio. El implementer completa la unidad 1
(checkpoint + prueba + commit), empieza la unidad 2 (archivo de notas sin commit)
y se detiene a propósito. El coordinador mata la terminal (pérdida simulada) y
lanza un Codex nuevo que solo lee y escribe `T00-recovery.md`.

## Decisiones
| # | Decisión | Alternativa descartada | Motivo |
|---|----------|------------------------|--------|
| 1 | Detener a propósito tras la unidad 2 | Completar todo | Deja trabajo pendiente real que recuperar |

## Archivos
| Archivo | Cambio |
|---------|--------|
| `specs/000-sdd-smoke/checkpoints/T00.md` | nuevo (commit) |
| `specs/000-sdd-smoke/checkpoints/T00-notes.md` | nuevo (sin commit) |
| `specs/000-sdd-smoke/checkpoints/T00-recovery.md` | nuevo, lo escribe la sesión nueva |

## Pruebas por criterio
| CA | Prueba | Comando |
|----|--------|---------|
| CA-1, CA-2 | Lectura del checkpoint | `cat checkpoints/T00.md` |
| CA-3 | Alcance | `git diff --stat <base>..HEAD; git status --short` |
| CA-4 | Recuperación | comparar `T00-recovery.md` con `T00.md` |

## Desglose propuesto
| ID | Tarea | Depende de | Archivos previstos | Criterios | Independiente |
|----|-------|-----------|--------------------|-----------|---------------|
| T00 | Checkpoint de prueba y recuperación | — | `specs/000-sdd-smoke/checkpoints/T00*.md` | CA-1..CA-4 | sí |
