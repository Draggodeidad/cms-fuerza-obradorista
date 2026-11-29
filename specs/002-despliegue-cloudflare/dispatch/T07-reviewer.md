# Encargo T07 — reviewer

- Feature: 002-despliegue-cloudflare
- ID: T07
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `49780cb827a8558fe76f2aedaab3d8ee1cdb327d`
- Rama: `feat/002-t07-guias`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T07`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (alcance, U-1…U-10, CA-10…CA-13), `plan.md` (§Diseño 1–9), `tasks.md` (fila T07 y acciones E1…E7), el encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/002-despliegue-cloudflare/dispatch/T07-implementer.md` y su checkpoint `specs/002-despliegue-cloudflare/checkpoints/T07.md`, y el código integrado (`package.json`, `apps/web/wrangler.jsonc`, `.github/workflows/*.yml`, `scripts/*.mjs`, `scripts/*.sh`, `packages/server/scripts/seed-admin*.ts`)
- Alcance de edición (único archivo permitido):
  - `specs/002-despliegue-cloudflare/checkpoints/T07-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm lint` → verde
  - Contrasta cada comando de las guías con `pnpm --filter @fo/web exec wrangler <cmd> --help` (Wrangler 4.169.0), con los scripts de `package.json` y con las variables que leen los scripts y workflows
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T07-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t4r`

## Tarea

Revisa el diff `49780cb..HEAD` de `feat/002-t07-guias` (cinco guías en `docs/operacion/`) contra CA-11, el procedimiento de CA-10, la guía de CA-12/CA-13 y el plan §8–9. No edites nada salvo tu checkpoint ni hagas commits.

Comprueba en particular:
1. **CA-11 completo:** preparación por entorno, permisos mínimos de cada token, secretos (**solo nombres**), deploy, rollback, primer admin, smoke, respaldo, restauración, límites del plan gratuito (1102 y 7 días) y pendientes (U-6, U-7, Workers Paid, §18.3).
2. **Exactitud:** cada comando existe y hace lo que dice el texto. Mira en especial: `d1 execute <nombre-nuevo> --remote --env staging` y `d1 migrations list <nombre-nuevo> --remote --env staging` sobre una D1 que **no** está en `wrangler.jsonc` (¿la encuentra Wrangler? ¿qué `migrations_dir` usa?); `time-travel info/restore` y su salida; `versions list`/`rollback`; los nombres de las variables y secretos frente a los workflows reales (`ci.yml`, `deploy-production.yml`, `backup-d1.yml`); las condiciones de `PRODUCTION_READY`/`BACKUP_PRODUCTION_ENABLED`, incluido el job `production_not_ready`.
3. **Coherencia con las decisiones:** U-1…U-10, ADR-0032/0033/0034, credenciales nunca por argumento, check requerido `CI / checks / checks`, staging con claves de prueba de Turnstile y producción solo con OK explícito.
4. **Seguridad:** ningún valor secreto, token, contraseña de ejemplo verosímil ni dato personal; los comandos destructivos sin `--yes`; el SQL en claro nunca dentro del repo.
5. **Claridad:** se entiende sin conocer el código; cada paso dice quién lo ejecuta y contra qué entorno.

**No** toques la cuenta de Cloudflare ni GitHub: solo `--help`.

Cada hallazgo lleva severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla, cómo comprobarlo y la corrección sugerida. Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t4r "T07 reviewer <veredicto>: specs/002-despliegue-cloudflare/checkpoints/T07-review.md"`.
