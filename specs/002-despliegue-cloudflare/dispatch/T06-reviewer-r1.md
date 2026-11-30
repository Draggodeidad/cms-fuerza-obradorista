# Encargo T06 — reviewer (re-revisión R1)

- Feature: 002-despliegue-cloudflare
- ID: T06
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `88e12b27951e4e78ded937145e2f77d92d1405ef` (diff de R1: `9d055f9..de4ac28`)
- Rama: `feat/002-t06-backup`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T06`
- Documentos (solo lectura): la revisión previa `specs/002-despliegue-cloudflare/checkpoints/T06-review.md` (sin commit), el encargo de cambios `/home/dragodeidad/Documents/fuerza-obradorista/specs/002-despliegue-cloudflare/dispatch/T06-implementer-r1.md` y el checkpoint `specs/002-despliegue-cloudflare/checkpoints/T06.md`
- Alcance de edición (único archivo permitido):
  - `specs/002-despliegue-cloudflare/checkpoints/T06-review-r1.md` (nuevo; **no** edites `T06-review.md`)
- Pruebas esperadas:
  - `node --test scripts/backup-d1.test.mjs` → verde
  - `bash /home/dragodeidad/Documents/fuerza-obradorista/scripts/check-workflows.sh` (desde este worktree) → verde
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T06-review-r1.md` (plantilla `specs/_templates/checkpoint-worker.md` + *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t4r`

## Tarea

Re-revisa **solo** el cambio R1 (`git diff 9d055f9..de4ac28`):
1. ¿El job `production_not_ready` corre exactamente con un dispatch de `production` sin `PRODUCTION_READY == 'true'`, falla con un mensaje claro, sin environment ni secretos y sin `inputs.*` en `run:`? ¿Deja intactos `backup` y `disabled`? Evalúa la matriz: schedule con y sin `BACKUP_PRODUCTION_ENABLED`, dispatch de staging y dispatch de producción con y sin `PRODUCTION_READY`.
2. ¿La prueba estructural se omite con motivo si no hay parser y comprueba el job nuevo si lo hay?
3. ¿El diff se limita a los tres archivos del encargo, con la identidad del usuario y sin `Co-authored-by`?

No repitas la revisión completa de T06. No edites código ni hagas commits. **No** toques la cuenta de Cloudflare ni GitHub.

Cada hallazgo lleva severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla, cómo reproducirlo y la corrección sugerida. Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t4r "T06 reviewer <veredicto> (R1): specs/002-despliegue-cloudflare/checkpoints/T06-review-r1.md"`.
