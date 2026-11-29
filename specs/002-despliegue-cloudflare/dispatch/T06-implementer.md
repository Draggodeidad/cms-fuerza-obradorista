# Encargo T06 — implementer

- Feature: 002-despliegue-cloudflare
- ID: T06
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `88e12b27951e4e78ded937145e2f77d92d1405ef`
- Rama: `feat/002-t06-backup`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T06`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (U-3, U-10, CA-5, CA-9), `specs/002-despliegue-cloudflare/plan.md` (§Diseño 6 «CI: checks reutilizables y deploys serializados», solo para los grupos de `concurrency`, y §Diseño 7 «Respaldo semanal cifrado»; Riesgos «Recuperación», «Export bloquea D1» y «Scope de tokens»), `specs/002-despliegue-cloudflare/tasks.md` (fila **T06**), `docs/adr/0033-*.md`, `docs/constitution.md`, `MEMORY.md`
- Alcance de edición (únicos archivos permitidos):
  - `.github/workflows/backup-d1.yml` (nuevo)
  - `scripts/backup-d1.sh` (nuevo, ejecutable)
  - `scripts/backup-d1.test.mjs` (nuevo)
  - `specs/002-despliegue-cloudflare/checkpoints/T06.md`
- Criterios de aceptación: CA-9 (la parte que se prueba sin cuenta; la corrida manual en staging y el descifrado los hacen el usuario y el coordinador después) y CA-5.
- Pruebas esperadas:
  - `node --test scripts/backup-d1.test.mjs` → verde
  - `bash -n scripts/backup-d1.sh` y, si está instalado, `shellcheck scripts/backup-d1.sh` → sin errores (anota si no está)
  - `pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T06.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t4r`

## Tarea

Implementa la fila **T06** según `plan.md` §Diseño 7. Resumen (el plan manda en el detalle):

1. **`.github/workflows/backup-d1.yml`:**
   - `schedule: '17 9 * * 0'` (domingo 03:17 America/Mexico_City; compruébalo con `scripts/sdd/now.sh` y anótalo) y `workflow_dispatch` con input `environment` (choice `staging`/`production`, default `staging`);
   - el schedule respalda **producción** y solo corre si `vars.BACKUP_PRODUCTION_ENABLED == 'true'`; un job informativo **sin secretos** avisa «respaldo programado aún deshabilitado» cuando no lo está. El manual de producción exige además `vars.PRODUCTION_READY == 'true'`; el manual de staging no depende de producción. Todas estas condiciones van **a nivel de job**, antes de resolver el environment y los secretos;
   - el job de respaldo usa `environment: backup`, solo corre con `github.ref == 'refs/heads/main'` y tiene `permissions` mínimos (`contents: read`; lo que pida `upload-artifact`);
   - `concurrency` con el mismo grupo que el deploy del entorno (`cloudflare-staging` / `cloudflare-production`) y `cancel-in-progress: false`;
   - `runs-on: ubuntu-24.04`; `age` desde apt (`sudo apt-get update` y `sudo apt-get install --no-install-recommends -y age`); acciones de terceros fijadas por **SHA de commit completo** con comentario de versión (`uses: actions/checkout@<sha> # v7`), con las mismas versiones mayores que `.github/workflows/ci.yml` (checkout v7, `pnpm/action-setup` v6, `setup-node` v7) y la última mayor de `actions/upload-artifact`. Obtén cada SHA del repo oficial con `git ls-remote https://github.com/<org>/<repo> 'refs/tags/<tag>*'` (anota la etiqueta exacta y, si es anotada, usa el commit `^{}`); no inventes SHA. T05 fija las mismas acciones en paralelo: el coordinador cuadra los pines al integrar;
   - `CLOUDFLARE_BACKUP_API_TOKEN` se mapea a `CLOUDFLARE_API_TOKEN` **solo** en el paso del export, y el account ID sale de `secrets.*`. El input del dispatch nunca se interpola en `run:`: pásalo por `env:` (`BACKUP_ENVIRONMENT`);
   - upload de la ruta **exacta** del `.sql.age` (nunca un glob): artifact `d1-<entorno>-<run_id>-<run_attempt>`, `if-no-files-found: error`, `retention-days: 90`, solo si el export y el cifrado tuvieron éxito. Limpieza de temporales con `if: always()`.
2. **`scripts/backup-d1.sh`:** `set -euo pipefail`, `umask 077`, sin `set -x`. Valida `BACKUP_ENVIRONMENT` (`staging|production`) y el recipient. La ruta se toma de `BACKUP_RECIPIENT_FILE`, con `docs/operacion/backup-recipient.txt` por defecto (ese archivo llega en T08: **no lo crees**). Si falta o no tiene formato `age1…`, preflight falla con mensaje fijo **antes** de exportar. Hace una prueba de cifrado con contenido ficticio, usa `mktemp -d` en `RUNNER_TEMP` (o en el temporal del sistema), con `trap` de limpieza en EXIT/INT/TERM, y sigue la secuencia `wrangler d1 export … --remote --env "$BACKUP_ENVIRONMENT" --output` → `age -R` → `rm` del texto plano. Salida de Wrangler capturada en un temporal privado y descartada, `WRANGLER_WRITE_LOGS=false`, y solo mensajes de estado fijos. Si falla el export, no hay `.age`; si falla `age`, limpia y sale con 1. Deja la ruta del `.age` (o su nombre) donde el workflow la necesite (p. ej. `GITHUB_OUTPUT`), sin imprimir SQL ni URLs.
3. **`scripts/backup-d1.test.mjs`** (Node test runner, sin red ni cuenta): pon delante, en `PATH`, ejecutables falsos de `pnpm`/`wrangler` y `age` que escriban un SQL canario o fallen en cada fase. Casos: éxito (solo queda el `.age`, sin texto plano, y el canario no aparece en stdout/stderr), entorno inválido o vacío, recipient ausente o malformado, fallo del export, fallo de `age`, interrupción por señal con limpieza, y que el token no aparezca en la salida. Si hay un parser YAML **ya instalado** en el repo, añade comprobaciones estructurales del workflow: triggers, condiciones de job, `environment: backup`, `concurrency`, ruta exacta del artifact y retención 90, y que el schedule no corra sin la variable. Si no lo hay, no agregues dependencias y anótalo.

`actionlint` no está instalado en esta máquina: llega con T05 (`scripts/check-workflows.sh`). No lo instales. Anota en el checkpoint que hay que pasar `backup-d1.yml` por actionlint cuando T05 esté integrada.

## Contexto común
- `pnpm test` = `pnpm -r --if-present test` y después `pnpm test:deploy`, que hace **un** build local y corre **en un solo proceso** `node --import tsx --test` con todos los `scripts/*.test.mjs` y `packages/server/scripts/*.test.ts`, desde la raíz. Tus pruebas no vuelven a hacer build, no dependen del orden ni del estado de otras pruebas, usan directorios temporales y limpian al terminar.
- T02, T03 y T04 ya están en la base (o en revisión) y no se tocan.

## Instrucciones adicionales del coordinador
- Corre `pnpm install --frozen-lockfile` al empezar. No agregues dependencias ni cambies versiones ni `package.json`: si te hace falta, es un **bloqueo** y avisas.
- **No** toques la cuenta de Cloudflare ni GitHub: nada de `wrangler login`, `--remote` real, deploy, `gh` ni push. Sin servidores `dev`.
- No edites nada fuera del alcance (ni `ci.yml`, ni `docs/**`, ni `tasks.md`, ni `checkpoint.md` del coordinador, ni ADR, ni `MEMORY.md`, ni el lockfile).
- Escribe el checkpoint **al iniciar** y después de cada avance verificable: rama, último commit, archivos sin commit, pruebas con resultado y hora (`scripts/sdd/now.sh`), bloqueo y siguiente acción concreta. Anota tu terminal (`echo $HC_TERMINAL_ID`) y la cuota de Codex.
- Commits locales acotados al alcance, en Conventional Commits en español, con la identidad Git del usuario. **Sin push y sin `Co-authored-by`.**
- Sin secretos reales ni claves `age` reales en el repo; en las pruebas, genera los recipients ficticios en temporales.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t4r "T06 implementer <estado>: specs/002-despliegue-cloudflare/checkpoints/T06.md"`.
