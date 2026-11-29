# Encargo T04 — reviewer (re-revisión R1)

- Feature: 002-despliegue-cloudflare
- ID: T04
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `f197aaccae43920640b7d172157e0363405b4553` (diff de R1: `e003c39..bb3d92e`)
- Rama: `feat/002-t04-deploy-smoke`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T04`
- Documentos (solo lectura): la revisión previa `specs/002-despliegue-cloudflare/checkpoints/T04-review.md` (sin commit), el encargo de cambios `/home/dragodeidad/Documents/fuerza-obradorista/specs/002-despliegue-cloudflare/dispatch/T04-implementer-r1.md` y el checkpoint `specs/002-despliegue-cloudflare/checkpoints/T04.md`
- Alcance de edición (único archivo permitido):
  - `specs/002-despliegue-cloudflare/checkpoints/T04-review-r1.md` (nuevo; **no** edites `T04-review.md`)
- Pruebas esperadas:
  - `node --test scripts/deploy-smoke.test.mjs` → verde
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T04-review-r1.md` (plantilla `specs/_templates/checkpoint-worker.md` + *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t4r`

## Tarea

Re-revisa **solo** el cambio R1 (`git diff e003c39..bb3d92e`): ¿corrige el falso positivo del grupo específico permisivo de `robots.txt` sin abrir otro? ¿Las pruebas nuevas cubren grupo específico con `Allow: /`, grupo sin `Disallow: /`, varios agentes en un grupo cerrado y el `robots.txt` real del repo? ¿El diff se limita a los tres archivos del encargo, sin `Co-authored-by` y con la identidad del usuario?

No repitas la revisión completa de T04 (ya aprobada salvo R1). No edites código ni hagas commits. **No** toques la cuenta de Cloudflare.

Cada hallazgo lleva severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla, cómo reproducirlo y la corrección sugerida. Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t4r "T04 reviewer <veredicto> (R1): specs/002-despliegue-cloudflare/checkpoints/T04-review-r1.md"`.
