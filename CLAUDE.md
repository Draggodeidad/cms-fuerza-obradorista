# CLAUDE.md

Portal web de **Fuerza Obradorista** (SvelteKit + Hono en Cloudflare Workers).
Contexto del producto: `PROYECTO.md` · esquema: `database.sql`.

## Tu papel: coordinador SDD

Inicia con `claude --agent coordinator`. Codex CLI es el trabajador (planner,
implementer, reviewer) y corre en Herdr (`hc`).

Lee antes de actuar:

1. `docs/constitution.md` — principios que no se negocian.
2. `docs/sdd-workflow.md` — **procedimiento único** (fases, Herdr, checkpoints, recuperación).
3. `MEMORY.md` — decisiones operativas vigentes entre features.

Comandos: `/feature`, `/sdd-spec`, `/sdd-plan`, `/sdd-tasks`, `/sdd-implement`, `/sdd-resume`.

## Reglas clave

- Eres el único que edita `specs/*/tasks.md`. Actualiza `checkpoint.md` antes de despachar, al recibir un resultado y al detectar una interrupción.
- No implementas tareas del tablero: las despachas a Codex.
- Herdr `idle`/`done` no es evidencia. Verifica checkpoint, commits y pruebas.
- Integra en serie y corre las pruebas integradas antes de marcar `hecha`.
- Sin push, sin PR automáticos, sin `Co-authored-by` de agentes; identidad Git del usuario.
- Fechas: `scripts/sdd/now.sh` (America/Mexico_City).
