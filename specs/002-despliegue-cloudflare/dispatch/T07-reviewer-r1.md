# Encargo T07 — reviewer (re-revisión R1)

- Feature: 002-despliegue-cloudflare
- ID: T07
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `49780cb827a8558fe76f2aedaab3d8ee1cdb327d` (diff de R1: `87a1869..a987768`)
- Rama: `feat/002-t07-guias`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T07`
- Documentos (solo lectura): la revisión previa `specs/002-despliegue-cloudflare/checkpoints/T07-review.md` (sin commit), el encargo de cambios `/home/dragodeidad/Documents/fuerza-obradorista/specs/002-despliegue-cloudflare/dispatch/T07-implementer-r1.md` y el checkpoint `specs/002-despliegue-cloudflare/checkpoints/T07.md`
- Alcance de edición (único archivo permitido):
  - `specs/002-despliegue-cloudflare/checkpoints/T07-review-r1.md` (nuevo; **no** edites `T07-review.md`)
- Pruebas esperadas:
  - `pnpm lint` → verde
  - Contrasta los comandos cambiados con `apps/web/node_modules/wrangler/wrangler-dist/cli.js` (Wrangler 4.169.0) y `--help`
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T07-review-r1.md` (plantilla `specs/_templates/checkpoint-worker.md` + *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t4r`

## Tarea

Re-revisa **solo** el cambio R1 (`git diff 87a1869..a987768`): ¿corrige los cuatro hallazgos de `T07-review.md` sin abrir otros?
1. `d1 info fuerza-obradorista-staging` sin `--env`: ¿lo resuelve por API aunque el bloque local tenga otro `DB`?
2. `d1 execute <nombre-nuevo> --remote --env staging --command "SELECT …"`: ¿encuentra la D1 nueva por nombre con `--env staging`? ¿Admite dos sentencias en `--command` y no imprime datos personales?
3. El bloque con `mktemp`/`umask 077`/`trap`: ¿se copia y ejecuta tal cual (subshell, `set -e`, señales)? ¿Limpia el SQL en claro en todos los casos?
4. El uso del `previous_bookmark` devuelto, con B0 como evidencia aparte, y la advertencia del binding de relleno antes de T10/T09.
5. Diff limitado a los tres archivos del encargo, con la identidad del usuario y sin `Co-authored-by`.

No repitas la revisión completa de T07. No edites nada salvo tu checkpoint ni hagas commits. **No** toques la cuenta de Cloudflare ni GitHub: solo `--help` y lectura de código.

Cada hallazgo lleva severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla, cómo comprobarlo y la corrección sugerida. Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t4r "T07 reviewer <veredicto> (R1): specs/002-despliegue-cloudflare/checkpoints/T07-review-r1.md"`.
