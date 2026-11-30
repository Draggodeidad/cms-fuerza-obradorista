# Encargo T07 — implementer

- Feature: 002-despliegue-cloudflare
- ID: T07
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `49780cb827a8558fe76f2aedaab3d8ee1cdb327d`
- Rama: `feat/002-t07-guias`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T07`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (U-1…U-10, todo el alcance, CA-10, CA-11, CA-12, CA-13), `specs/002-despliegue-cloudflare/plan.md` (§Diseño 1–9 completos, Riesgos), `specs/002-despliegue-cloudflare/tasks.md` (fila **T07** y la tabla de acciones externas E1…E7), el `checkpoint.md` del coordinador (decisiones sobre T02, T03 y T11), `docs/adr/0032-*.md`, `0033-*.md`, `0034-*.md`, `docs/constitution.md`, `MEMORY.md`, `PROYECTO.md` §18.3, y el código integrado: `package.json`, `apps/web/wrangler.jsonc`, `.github/workflows/*.yml`, `scripts/{verify-deploy-config.mjs,deploy-smoke.mjs,backup-d1.sh,check-workflows.sh,api-smoke.mjs}`, `packages/server/scripts/seed-admin*.ts`
- Alcance de edición (únicos archivos permitidos):
  - `docs/operacion/README.md` (nuevo)
  - `docs/operacion/preparacion.md` (nuevo)
  - `docs/operacion/despliegue.md` (nuevo)
  - `docs/operacion/respaldos.md` (nuevo)
  - `docs/operacion/restauracion.md` (nuevo)
  - `specs/002-despliegue-cloudflare/checkpoints/T07.md`
- Criterios de aceptación: CA-11, CA-10 (solo el procedimiento; el ensayo real lo hace el coordinador después) y la guía de CA-12/CA-13.
- Pruebas esperadas:
  - `pnpm lint` → verde (Prettier sobre Markdown, si aplica)
  - Cada comando de las guías existe tal cual: los scripts de `package.json`, las variables que leen los scripts y las opciones de Wrangler, comprobadas con `pnpm --filter @fo/web exec wrangler <cmd> --help` del Wrangler instalado (4.169.0). Anota en el checkpoint una tabla comando → evidencia.
  - Revisión contra la lista de CA-11 en una tabla del checkpoint: requisito → sección.
  - `git grep` de patrones de secreto sobre el diff, sin imprimir coincidencias → vacío
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T07.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t4r`

## Tarea

Escribe las guías de `plan.md` §Diseño 9 (y §8 para la restauración) en español claro, para alguien que opera el sitio sin conocer el código. Todos los comandos se corren desde la raíz e indican **quién** los ejecuta (usuario / coordinador / CI) y **contra qué** entorno.

1. **`README.md`:** índice y checklist de estado por entorno (staging / producción): recursos, secretos de Worker, environments y secretos de GitHub, variables (`DEPLOY_BASE_URL`, `PRODUCTION_READY`, `BACKUP_PRODUCTION_ENABLED`), recipient `age`, primer admin, primer deploy, respaldo verificado y ensayo de restauración. Lista los pendientes: U-6 (nota pública con el frontend), U-7 (R2 sin respaldo), Workers Paid (ADR-0034), checklist de dominio (§18.3) y la nota del check requerido que cambia a `CI / checks / checks`.
2. **`preparacion.md`:** login de Wrangler, recursos por entorno con `--location wnam` (los de producción, solo con el OK explícito del usuario), `wrangler secret put` por entorno (solo nombres: `BETTER_AUTH_SECRET`, `TURNSTILE_SECRET_KEY`; nunca valores, ni por argumento, ni con `echo`), los environments `staging`/`production`/`backup` de GitHub con su protección y sus ramas, y los secretos y variables por environment, con la tabla de **permisos mínimos por token** de §9 y sus límites (un token de cuenta no se limita a una sola BD o Worker). Generación de `age` fuera del repo; al repo solo llega el recipient público (`docs/operacion/backup-recipient.txt`, que llega con T08: menciónalo, no lo crees).
3. **`despliegue.md`:** flujo PR → checks; `main` → staging (build seleccionado, `verify-deploy-config`, migración, deploy y smoke); producción por `workflow_dispatch` con aprobación y `PRODUCTION_READY`. Primer admin (`DB_SEED_TARGET=staging pnpm db:seed-admin` con prompt; las credenciales **nunca** van como argumentos: pnpm repite la línea de comandos en su salida, y además quedan en el historial del shell). Smoke de deploy (`DEPLOY_BASE_URL=… pnpm deploy:smoke`, con lo que comprueba y la fila `login_failed` de U-9). `api:smoke` completo, solo a mano contra staging (advierte que cambia la contraseña y configura 2FA). Rollback de código con `wrangler versions list`/`rollback`. Límites del plan gratuito (10 ms de CPU, error 1102) y qué hacer si aparecen. Por qué los builds llevan siempre `CLOUDFLARE_ENV` (MEMORY).
4. **`respaldos.md`:** el workflow semanal y el manual, sus condiciones (`BACKUP_PRODUCTION_ENABLED`, `PRODUCTION_READY`), el token propio con D1 Edit (U-10) y que el export **bloquea** la BD, el artifact de 90 días, cómo descargar y **descifrar** para verificar (`age -d -i …`) sin dejar el SQL en el repo, y que R2 y los secretos no se respaldan.
5. **`restauracion.md`:** los dos caminos de §8 (Time Travel, 7 días, con bookmark previo y deshacer; e import de un export cifrado a una D1 **nueva y vacía**), sin `--yes` en lo destructivo, las comprobaciones después, el cambio de binding por tarea y PR, y el **ensayo de staging** paso a paso, con la evidencia que se registra en el checkpoint del coordinador.

No inventes valores: IDs, subdominio, site key real y recipient son marcadores claros (`<id-d1-staging>`), y donde hoy hay datos públicos ya conocidos (nombres U-1, región WNAM, ID público de la D1 de staging en `checkpoint.md`), puedes usarlos. Sin secretos, tokens ni contraseñas de ejemplo que parezcan reales.

## Instrucciones adicionales del coordinador
- Corre `pnpm install --frozen-lockfile` al empezar. No agregues dependencias.
- **No** toques la cuenta de Cloudflare ni GitHub: solo `--help` de Wrangler, nada de `login`, `--remote`, deploy, `gh` ni push.
- No edites nada fuera del alcance (ni código, ni workflows, ni ADR, ni `MEMORY.md`, ni `tasks.md`, ni el `checkpoint.md` del coordinador). Si encuentras un error en el código o en un workflow al documentarlo, es un **hallazgo** para el coordinador, no lo corrijas.
- Escribe el checkpoint **al iniciar** y después de cada guía terminada: rama, último commit, archivos sin commit, pruebas con resultado y hora (`scripts/sdd/now.sh`), bloqueo y siguiente acción concreta. Anota tu terminal (`echo $HC_TERMINAL_ID`) y la cuota de Codex.
- Commits locales acotados al alcance (uno por guía o uno total), en Conventional Commits en español (`docs(operacion): …`), con la identidad Git del usuario. **Sin push y sin `Co-authored-by`.**

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t4r "T07 implementer <estado>: specs/002-despliegue-cloudflare/checkpoints/T07.md"`.
