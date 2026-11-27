# Encargo <ID> — <rol>

- Feature: NNN-slug
- ID: <ID>
- Rol: planner | implementer | reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/<rol>.md`
- Commit base: `<sha>`
- Rama: `feat/NNN-ID-slug`
- Worktree (cwd): `/ruta/absoluta`
- Documentos: `specs/NNN-slug/spec.md`, `plan.md`, `tasks.md` (solo lectura)
- Alcance de edición (únicos archivos permitidos):
  - `<ruta>`
  - `specs/NNN-slug/checkpoints/<ID>.md`
- Pruebas esperadas: `<comando>` → <resultado esperado>
- Checkpoint: `specs/NNN-slug/checkpoints/<ID>.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `<HC_TERMINAL_ID>`

## Tarea
<descripción y criterios de aceptación de la tarea>

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send <coordinador> "<ID> <rol> <estado>: <checkpoint>"`.
