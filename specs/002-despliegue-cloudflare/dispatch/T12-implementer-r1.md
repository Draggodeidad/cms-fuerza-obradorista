# Encargo T12 — implementer (cambios R1)

- Feature: 002-despliegue-cloudflare
- ID: T12
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `6e507890ce29dea1c728cad6d86e5093c3695584`
- Rama: `feat/002-t12-health-wait`
- Punta al encargar: 22988ef
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T12`
- Documentos (solo lectura): el encargo original `/home/dragodeidad/Documents/fuerza-obradorista/specs/002-despliegue-cloudflare/dispatch/T12-implementer.md`, tu checkpoint y la revisión `specs/002-despliegue-cloudflare/checkpoints/T12-review.md` (sin commit: **no** la edites ni la incluyas en un commit)
- Alcance de edición (únicos archivos permitidos):
  - `.github/workflows/ci.yml`
  - `.github/workflows/deploy-production.yml`
  - `specs/002-despliegue-cloudflare/checkpoints/T12.md`
- Pruebas esperadas: `bash scripts/check-workflows.sh` → verde; repite las tres corridas del bloque extraído (staging → 0; 503 y luego 200 → 0; siempre 503 → 1 en ≤ ~61 s)
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T12.md` (añade una sección «Cambios R1»)
- Coordinador: terminal `t4r`

## Tarea

Corrige el hallazgo de la revisión, que el coordinador verificó. Entre `while (( SECONDS < deadline ))` y el cálculo de `remaining`, `SECONDS` puede alcanzar el deadline y dejar `timeout=0`; para curl, `--max-time 0` significa **sin límite**, así que una petición colgada rompería el tope de 60 s.

Justo después de calcular `remaining`, si `(( remaining <= 0 ))`, sal del bucle con `break` antes de llamar a `curl`, para que llegue al mensaje fijo y a `exit 1`. Aplica el cambio **idéntico** en los dos workflows y no toques nada más. Un commit `ci(deploy): …` con la identidad del usuario, sin push y sin `Co-authored-by`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t4r "T12 implementer <estado> (R1): specs/002-despliegue-cloudflare/checkpoints/T12.md"`.
