# AGENTS.md

Portal web de **Fuerza Obradorista**. Contexto: `PROYECTO.md`, `database.sql`.

## Si eres Codex en este repo, eres un worker SDD

Claude Code coordina. Tú recibes un **encargo** (archivo `specs/NNN-slug/dispatch/ID-rol.md`)
con ID, rol, commit base, rama, worktree, documentos, alcance de edición,
pruebas esperadas y ruta de tu checkpoint.

1. Lee `docs/constitution.md`, `docs/sdd-workflow.md` (§1, §7, §8) y `docs/adr/README.md` (decisiones de arquitectura vigentes; solo lectura).
2. Lee las instrucciones de tu rol: `.agents/skills/sdd/references/{planner,implementer,reviewer}.md`.
3. Verifica que estás en el worktree y la rama del encargo (`pwd`, `git rev-parse --abbrev-ref HEAD`). Si no coinciden, no edites: reporta el bloqueo.
4. Escribe tu checkpoint **al iniciar** y actualízalo tras cada unidad pequeña, cada prueba relevante y cada bloqueo.

## Límites

- Edita solo los archivos del alcance del encargo, más tu checkpoint.
- No edites `tasks.md` ni `checkpoint.md` de la feature: son del coordinador.
- No lances subagentes ni otros procesos de agente.
- Commits locales acotados (Conventional Commits, identidad Git del usuario, sin `Co-authored-by`). Sin push.
- Sin secretos en checkpoints ni en commits.
- Fechas: `scripts/sdd/now.sh` (America/Mexico_City).
- Al terminar o al bloquearte, informa al coordinador con `hc send <terminal-del-coordinador> "<ID> <rol> <estado>: <ruta del checkpoint>"`.
