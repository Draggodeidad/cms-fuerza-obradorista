# MEMORY.md — decisiones operativas vigentes

Decisiones que siguen vigentes entre features. Una línea por decisión, con fecha
(America/Mexico_City). Si una deja de valer, se tacha y se anota la que la reemplaza.
Decisiones de producto y arquitectura: `PROYECTO.md` §17 y `docs/adr/`.

## Flujo SDD

- **2026-11-26** — Git se inicializó en esta fecha; `main` tiene solo el commit con `PROYECTO.md` y `database.sql`. Todo lo demás entra por rama y PR.
- **2026-11-26** — Claude Code coordina (`claude --agent coordinator`); Codex CLI es el worker (planner, implementer, reviewer).
- **2026-11-26** — Herdr instalado = `hc` 0.1.22 (herdr-core) + `herdr-app`. No hay binario `herdr`: `herdr agent start/prompt/get/wait/read` y `pane split` se traducen según `docs/sdd-workflow.md` §5.
- **2026-11-26** — Codex se lanza con `codex --no-daemon` dentro de `hc run --bg --outlive-parent` y la config habitual del usuario (`~/.codex/config.toml`). No se cambian permisos.
- **2026-11-26** — Worktrees de tareas en `../fuerza-obradorista.worktrees/NNN-ID`, rama `feat/NNN-id-slug`; integración por `git cherry-pick` en serie sobre `feat/NNN-slug`.
- **2026-11-26** — Sin push ni PR automáticos. Sin `Co-authored-by` de agentes (preferencia del usuario en su `AGENTS.md` global de Codex).
- **2026-11-26** — El reviewer trabaja en el worktree del implementer, con este ya detenido, y solo escribe `checkpoints/ID-review.md`.
- **2026-11-26** — `specs/000-sdd-smoke/` es la prueba de humo del flujo (sin código de aplicación).
- **2026-11-26** — No había OpenCode en el repo al arrancar (`.opencode/`, `opencode.json[c]` ausentes); la integración global de OpenCode del usuario no se tocó.
- **2026-11-26** — Prueba de humo verificada con Codex real (`codex-cli 0.169.0`) en Herdr: checkpoint, pérdida simulada (`hc kill`) y recuperación desde sesión nueva sin discrepancias (`specs/000-sdd-smoke/`).
- **2026-11-26** — Los workers Codex usan también Concord por su configuración global (registran `start_work`/`finish_work`); no sustituye al checkpoint ni al tablero.
