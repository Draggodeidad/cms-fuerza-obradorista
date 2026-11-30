# Encargo T05 — reviewer

- Feature: 002-despliegue-cloudflare
- ID: T05
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `88e12b27951e4e78ded937145e2f77d92d1405ef`
- Rama: `feat/002-t05-workflows`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T05`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (U-8, CA-5, CA-7, CA-8, CA-14), `plan.md` (§Diseño 1, 5 y 6; Riesgos «Configuración aplanada», «GitHub» y «Scope de tokens»), `tasks.md` (fila T05), `docs/adr/0032-*.md`, `docs/constitution.md`, `MEMORY.md`, el encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/002-despliegue-cloudflare/dispatch/T05-implementer.md` y su checkpoint `specs/002-despliegue-cloudflare/checkpoints/T05.md`
- Alcance de edición (único archivo permitido):
  - `specs/002-despliegue-cloudflare/checkpoints/T05-review.md`
- Pruebas esperadas:
  - `bash scripts/check-workflows.sh` → verde
  - `pnpm install --frozen-lockfile && pnpm lint` → verde
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T05-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t4r`

## Tarea

Revisa el diff `88e12b2..HEAD` de `feat/002-t05-workflows` contra la fila T05, CA-7, CA-8, CA-5, el plan §6 y la constitución. No edites código ni hagas commits. El coordinador ya comprobó los SHA de las acciones con `git ls-remote`.

Comprueba en particular:
1. Alcance: solo los cuatro archivos del encargo y su checkpoint.
2. Disparadores y condiciones: la tabla del checkpoint es correcta. Ningún deploy en PR ni desde otra rama. `deploy-production` solo con `workflow_dispatch` en `main` y sin inputs. ¿El `if: github.ref == 'refs/heads/main'` a nivel de job basta, junto con la protección del environment, que configura el usuario?
3. Secretos: el reusable no recibe secretos ni `secrets: inherit`. Los tokens solo van en los pasos que tocan la cuenta, salen de `secrets.*` y no aparecen en PR. Nada de `inputs`/`github.event` interpolado en `run:`. `permissions` mínimos.
4. Orden y fallos: build seleccionado → `verify-deploy-config` (sin tolerar rellenos) → migración → deploy → smoke. ¿Un fallo en cualquier paso detiene los siguientes? Preflight de `PRODUCTION_READY` antes de tocar la cuenta.
5. Concurrencia: grupos fijos `cloudflare-staging`/`cloudflare-production` con `cancel-in-progress: false`. ¿La concurrencia a nivel de workflow en `ci.yml` (`github.run_id` en push, cancelación solo en PR) es correcta, o puede cancelar un deploy de `main` en curso? ¿Puede chocar con la del job?
6. Checks: ¿`checks.yml` hace lo mismo que el `ci.yml` anterior, más actionlint? ¿Cambia el nombre del check requerido por la protección de rama? Si cambia, anótalo como **nota** para el usuario.
7. `check-workflows.sh`: versión concreta, SHA256 literal comparado con el archivo oficial de checksums de esa release (descárgalo y compáralo), limpieza del temporal, sin `curl | bash`. ¿Funciona en el runner `ubuntu-24.04` (curl, sha256sum, tar)?
8. Sin secretos en el diff; Conventional Commits en español con la identidad del usuario y sin `Co-authored-by`.

**No** toques la cuenta de Cloudflare ni GitHub: ni `--remote`, ni login, ni deploy, ni `gh` autenticado, ni push. La red solo para leer releases públicas.

Cada hallazgo lleva severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla, cómo reproducirlo y la corrección sugerida. Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t4r "T05 reviewer <veredicto>: specs/002-despliegue-cloudflare/checkpoints/T05-review.md"`.
