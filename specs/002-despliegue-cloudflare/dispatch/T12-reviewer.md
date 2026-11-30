# Encargo T12 — reviewer

- Feature: 002-despliegue-cloudflare
- ID: T12
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `6e507890ce29dea1c728cad6d86e5093c3695584`
- Rama: `feat/002-t12-health-wait`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T12`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (U-9, CA-7, CA-8, CA-13), el encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/002-despliegue-cloudflare/dispatch/T12-implementer.md` y su checkpoint `specs/002-despliegue-cloudflare/checkpoints/T12.md`
- Alcance de edición (único archivo permitido):
  - `specs/002-despliegue-cloudflare/checkpoints/T12-review.md`
- Pruebas esperadas:
  - `bash scripts/check-workflows.sh` → verde
  - `pnpm install --frozen-lockfile && pnpm lint` → verde
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T12-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t4r`

## Tarea

Revisión breve del diff `6e50789..HEAD`. El coordinador ya probó el bloque contra producción (sale 0 en 0.5 s) y contra un puerto cerrado (sale 1 en ~60 s).
1. ¿El paso está **entre** «Desplegar Worker» y «Verificar despliegue» en los dos jobs, idéntico, solo con GET a `/api/health`, sin seguir redirecciones, sin secretos, con `DEPLOY_BASE_URL` por `env:` y sin `set -x`? ¿No toca ningún otro paso, condición, permiso ni concurrencia?
2. Lógica: ¿puede `--max-time` recibir 0 o un valor negativo? ¿Se cumple el tope de 60 s? ¿Un 3xx o un 200 con un cuerpo inesperado se tratan bien (el smoke valida el cuerpo después)? ¿Qué pasa si `curl` no está, en `ubuntu-24.04`?
3. ¿El diff se limita a los tres archivos, con la identidad del usuario y sin `Co-authored-by`?

No edites nada salvo tu checkpoint ni hagas commits. **No** toques la cuenta de Cloudflare ni GitHub.

Cada hallazgo lleva severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla y la corrección sugerida. Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t4r "T12 reviewer <veredicto>: specs/002-despliegue-cloudflare/checkpoints/T12-review.md"`.
