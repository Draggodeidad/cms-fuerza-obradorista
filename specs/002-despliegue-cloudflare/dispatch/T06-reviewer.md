# Encargo T06 — reviewer

- Feature: 002-despliegue-cloudflare
- ID: T06
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `88e12b27951e4e78ded937145e2f77d92d1405ef`
- Rama: `feat/002-t06-backup`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T06`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (U-3, U-10, CA-5, CA-9), `plan.md` (§Diseño 6 solo por la concurrencia, §Diseño 7; Riesgos «Recuperación», «Export bloquea D1» y «Scope de tokens»), `tasks.md` (fila T06), `docs/adr/0033-*.md`, `docs/constitution.md`, `MEMORY.md`, el encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/002-despliegue-cloudflare/dispatch/T06-implementer.md` y su checkpoint `specs/002-despliegue-cloudflare/checkpoints/T06.md`
- Alcance de edición (único archivo permitido):
  - `specs/002-despliegue-cloudflare/checkpoints/T06-review.md`
- Pruebas esperadas:
  - `node --test scripts/backup-d1.test.mjs` → verde (repítela 2 veces)
  - `bash /home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T05/scripts/check-workflows.sh` (actionlint fijado de T05, ejecutado desde este worktree) → verde
  - `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test` → verde
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T06-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t4r`

## Tarea

Revisa el diff `88e12b2..HEAD` de `feat/002-t06-backup` contra la fila T06, U-3, U-10, CA-9, CA-5, el plan §7 y la constitución. No edites código ni hagas commits. El coordinador ya comprobó los SHA de las acciones y que pasa actionlint.

Comprueba en particular:
1. Alcance: solo los tres archivos del encargo y su checkpoint; `docs/operacion/backup-recipient.txt` **no** se creó.
2. Condiciones del workflow: con schedule, solo producción y solo si `BACKUP_PRODUCTION_ENABLED == 'true'`, con un job informativo cuando no; el manual de staging no depende de producción; el manual de producción exige `PRODUCTION_READY`. **Hoy, un manual de producción sin `PRODUCTION_READY` se omite sin mensaje**: ¿es aceptable o debe avisar (p. ej. ampliar el job informativo)? Todo a nivel de job, antes del environment y de los secretos; `github.ref == 'refs/heads/main'`.
3. Secretos y entradas: `CLOUDFLARE_BACKUP_API_TOKEN` solo en el paso del export; ningún `inputs.*` interpolado en `run:`; ¿es seguro usar `inputs.environment` en `concurrency` y en `env` (es un choice)?
4. `backup-d1.sh`: `set -euo pipefail`, `umask 077`, validación del entorno y del recipient (¿la regex `age1…` de 58 caracteres en bech32 es correcta para un recipient X25519?) antes de exportar, prueba de cifrado, `trap` (¿la limpieza corre con INT/TERM?), texto plano borrado, sin el `.age` si algo falla, mensajes fijos y la salida de Wrangler descartada. ¿Qué pasa si `BACKUP_OUTPUT` apunta dentro del checkout? ¿El paso de limpieza del workflow borra la misma ruta?
5. Artifact: ruta exacta (`steps.export.outputs.path`), nombre `d1-<entorno>-<run_id>-<run_attempt>`, `if-no-files-found: error`, 90 días, y solo tras export y cifrado con éxito.
6. Pruebas: el encargo pide éxito (solo queda el `.age`, sin texto plano ni canario en la salida), entorno inválido/vacío, recipient ausente/malformado, fallo del export, fallo de `age`, señal con limpieza y token ausente de la salida, más comprobaciones estructurales del YAML si hay un parser instalado. Hay **5** pruebas: ¿cubren todos los casos (quizá agrupados) o faltan? Indica cuáles faltan.
7. Sin secretos ni claves `age` reales en el diff; Conventional Commits en español con la identidad del usuario y sin `Co-authored-by`.

**No** toques la cuenta de Cloudflare ni GitHub: ni `--remote`, ni login, ni deploy, ni `gh`, ni push.

Cada hallazgo lleva severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla, cómo reproducirlo y la corrección sugerida. Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t4r "T06 reviewer <veredicto>: specs/002-despliegue-cloudflare/checkpoints/T06-review.md"`.
