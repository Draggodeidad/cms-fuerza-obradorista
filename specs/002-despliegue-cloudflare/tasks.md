# 002 — Despliegue en Cloudflare · Tareas

> Tablero del coordinador. **Solo Claude edita este archivo.**
> Commit base: el commit `docs(002): plan, tareas y ADR 0032–0034` (cada tarea usa como base la punta integrada al crear su worktree) · Rama de integración: `feat/002-despliegue-cloudflare`
> Worktree: `scripts/sdd/new-worktree.sh 002-despliegue-cloudflare TNN <slug> feat/002-despliegue-cloudflare` → `../fuerza-obradorista.worktrees/002-TNN`, rama `feat/002-tNN-<slug>`.
> Diseño: `plan.md`. **Ajuste del coordinador al desglose:** T01 ya no espera a E1. Deja staging con los nombres de U-1 y los IDs y URLs de relleno, que el validador admite como "pendiente". **T10** (nueva) pone los valores reales de staging cuando llegue E1. Así no se bloquea el resto.

Estados: pendiente · lista · en-curso · en-revision · cambios · integrando · hecha · bloqueada

| ID | Tarea | Depende de | Archivos previstos | Criterios | Estado | Rama | Worker |
|----|-------|-----------|--------------------|-----------|--------|------|--------|
| T01 | Scripts raíz (`db:migrate:staging`/`prod`, `deploy:smoke`, `test:deploy` dentro de `pnpm test`), config común + nombres U-1 + `workers_dev`/`preview_urls`/`run_worker_first`, validador de config de salida, `.gitignore`, tipos | — | `package.json`, (`pnpm-lock.yaml` no previsto), `.gitignore`, `apps/web/wrangler.jsonc`, `apps/web/src/worker-configuration.d.ts`, `scripts/verify-deploy-config{,.test}.mjs` | CA-1 (estructura), CA-2 (scripts), CA-5, CA-14 | hecha | `feat/002-t01-deploy-config` | `f002-t01-rev` (Codex) |
| T02 | `noindex` en el hook de SvelteKit, Hono y `_headers`; `robots.txt` estático; pruebas HTTP del bundle | T01 | `apps/web/src/hooks.server.ts`, `packages/server/src/http/security-headers.ts`, `packages/server/test/core/http.test.ts`, `apps/web/_headers`, `apps/web/static/robots.txt`, `scripts/deploy-http.test.mjs` | CA-4, CA-14 | hecha | `feat/002-t02-noindex` | `f002-t02-rev` (Codex) |
| T03 | `db:seed-admin` con `DB_SEED_TARGET`, proxy remoto, hash oficial, batch atómico y salida segura | T01 | `packages/server/scripts/seed-admin.ts`, `seed-admin-input.ts`, `seed-admin-remote.ts`, `seed-admin.test.ts` | CA-3, CA-5, CA-14 | hecha | `feat/002-t03-seed-admin` | `f002-t03-rev` (Codex) |
| T04 | Smoke de deploy (`scripts/deploy-smoke.mjs`) con prueba de servidor falso e integración de efectos U-9 | T01 | `scripts/deploy-smoke{,.test}.mjs`, `packages/server/test/deploy/smoke.test.ts` | CA-6, CA-14 | hecha | `feat/002-t04-deploy-smoke` | `f002-t04-rev` (Codex, R1) |
| T11 | `noindex` también en `vite dev` (y `vite preview`): plugin solo de servidor en `vite.config.ts` y prueba que arranca Vite en un puerto efímero. Seguimiento de T02, descubierto por el smoke manual de CA-6 | T02 | `apps/web/vite.config.ts`, `scripts/dev-headers.test.mjs` | CA-4 (local), CA-6 (dev), CA-14 | hecha | `feat/002-t11-dev-noindex` | `f002-t11-rev` (Codex) |
| T05 | Workflows `checks.yml` (reusable), `ci.yml` (+ `deploy-staging`), `deploy-production.yml`; actionlint fijado | T01, T02, T03, T04 | `.github/workflows/{ci,checks,deploy-production}.yml`, `scripts/check-workflows.sh` | CA-7, CA-8, CA-5, CA-14 | hecha | `feat/002-t05-workflows` | `f002-t05-rev` (Codex) |
| T06 | Workflow y script de respaldo (`age`, artifact 90 días, opt-in, limpieza), con CLI falsos en las pruebas | T01 | `.github/workflows/backup-d1.yml`, `scripts/backup-d1.sh`, `scripts/backup-d1.test.mjs` | CA-9, CA-5 | hecha | `feat/002-t06-backup` | `f002-t06-rev` (Codex, R1) |
| T07 | Guías de operación por entorno y actor, permisos de tokens, restauración y rollback | T01, T03, T04 (interfaces); diseño de T05/T06 | `docs/operacion/{README,preparacion,despliegue,respaldos,restauracion}.md` | CA-10 (procedimiento), CA-11 | hecha | `feat/002-t07-guias` | `f002-t07-rev` (Codex, R1) |
| T08 | Recipient `age` público real y prueba de cifrado ficticio | T06, E2 | `docs/operacion/backup-recipient.txt` | CA-9 (preparación) | hecha | `feat/002-t08-backup-recipient` | `f002-t08-rev` (Codex) |
| T10 | Valores reales de staging (ID de la D1, URLs `workers.dev`) y tipos | T01, E1 | `apps/web/wrangler.jsonc`, `apps/web/src/worker-configuration.d.ts` | CA-1 (staging) | hecha | `feat/002-t10-staging-real` | `f002-t10-rev` (Codex) |
| T12 | Esperar a que `/api/health` responda (tope de ~60 s, sin reintentar el smoke) antes de `pnpm deploy:smoke` en los jobs de deploy. Seguimiento del primer deploy de producción: el smoke corrió 0.5 s después de crear el Worker y falló por la propagación de `workers.dev` | T05 | `.github/workflows/ci.yml`, `.github/workflows/deploy-production.yml` | CA-7, CA-8, CA-13 | hecha | `feat/002-t12-health-wait` | `f002-t12-rev` (Codex, R1) |
| T09 | Valores reales de producción (ID de la D1, URLs, site key) y tipos; cero rellenos | T10, E3 | `apps/web/wrangler.jsonc`, `apps/web/src/worker-configuration.d.ts` | CA-1 (final), CA-13 (config) | hecha | `feat/002-t09-produccion-real` | `f002-t09-rev` (Codex) |

## Acciones externas (no son tareas de Codex)

| ID | Responsable | Acción | Desbloquea | Estado |
|----|-------------|--------|-----------|--------|
| E0 | coordinador | ADR-0032/0033/0034, plan aprobado, tablero comprometido | T01 | hecha |
| E1 | usuario → coordinador | El usuario confirma `wrangler login`; el coordinador crea la D1 y el R2 de staging (`--location wnam`) y anota el ID, la región y el subdominio `workers.dev` | T10 | hecha: D1 `2b8a47cd-…` y R2 en WNAM (01:29); subdominio `worker-menu-max` (usuario) |
| E2 | usuario | `age-keygen` fuera del repo; entrega solo el recipient público | T08 | hecha: recipient público entregado y validado |
| E4 | usuario | Environments de GitHub `staging`/`production`/`backup` (protección y ramas), secretos y variables; `wrangler secret put` de staging | primer deploy de staging | hecha (staging y backup; production con token, protección y URL, sin secretos de Worker hasta E3) |
| E5 | usuario/coordinador | Push + PR; merge solo cuando el usuario lo pida → primer deploy de staging desde CI | CA-7, CA-12 | hecha: PR #5 fusionado (`b7ec49f`), run 46330611614 verde, staging desplegado |
| E6 | usuario/coordinador | Primer admin de staging, `api:smoke` completo, respaldo manual y descifrado, ensayo de Time Travel | CA-3, CA-9, CA-10, CA-12 | en curso: respaldo de staging en CI ✔, admins de staging ✔ (CA-3), `api:smoke` ✔ (CA-12); faltan el descifrado del respaldo y Time Travel |
| E3 | usuario → coordinador | **OK explícito** para crear producción; site key real; secretos de producción | T09 | hecha: OK del usuario; D1 `94873919-…` y R2 en WNAM, widget de Turnstile y secretos del Worker |
| E7 | usuario/coordinador | `PRODUCTION_READY`; primer deploy de producción **con OK explícito**; primer admin; respaldo de producción; `BACKUP_PRODUCTION_ENABLED` | CA-8, CA-13 | en curso: `PRODUCTION_READY=true`, deploy de producción verde (run 46331263154, intento 2); faltan admin, respaldo de producción y `BACKUP_PRODUCTION_ENABLED` |
