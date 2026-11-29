# 002 — Checkpoint del coordinador

## Estado actual
- Actualizado: 2026-11-29 01:33 CST (America/Mexico_City)
- Fase: implementación (tasks comprometido)
- Rama de integración: `feat/002-despliegue-cloudflare` (desde `main` `9f8c39a`) · Commit base: `docs(002): plan, tareas y ADR 0032–0034` · Último commit: ese mismo
- Coordinador: terminal `t4r` · sesión Claude desconocida
- Despachos abiertos: T01 · reviewer · `f002-t01-rev` · `../fuerza-obradorista.worktrees/002-T01` · despachado
- Codex: **13 % libre** (barra del implementer, 01:31); se restablece a las 03:54 CST. Después del reviewer de T01 no se abren más despachos hasta las 03:54 (MEMORY: < 15 %).
- Bloqueo: ninguno para T01. T10 espera el subdominio `workers.dev` de la cuenta (se lo pido al usuario).
- **Siguiente acción:** `hc wait f002-t01-rev --timeout 600`; verificar los hallazgos e integrar T01 con `git cherry-pick e46f65b..feat/002-t01-deploy-config`, sin los commits de checkpoint de la rama de tarea si duplican, y después las pruebas integradas.

## Registro (más reciente arriba)

### 2026-11-29 01:33 CST — resultado T01 + despacho del reviewer
- Evidencia: el checkpoint T01 está en `hecho`; commits `09df69c` (impl), `ce93b6b` y `12c2ab4` (checkpoint). El diff solo toca el alcance (`.gitignore`, `wrangler.jsonc`, `package.json`, `scripts/verify-deploy-config*.mjs` y el checkpoint); los tipos se regeneraron sin diff. El implementer reporta `pnpm test` con 1392 en verde, lint, typecheck, audit y los dry-run de ambos entornos.
- Verificación del coordinador: leí el diff y el validador. Comprobé que los comandos D1 **no** usan la config redirigida del adapter: en wrangler 4.169 solo `deploy` y sus parientes llevan `useConfigRedirectIfAvailable`, así que `db:migrate:*` con `--env` lee el `wrangler.jsonc` fuente. `wrangler d1 migrations list DB --local --env staging` responde bien tras un build local.
- El implementer no pudo hacer `hc send` porque el coordinador estaba en una pregunta; el aviso quedó en Concord.
- Decisión: despachar al reviewer `f002-t01-rev` (implementer detenido y eliminado).

### 2026-11-29 01:29 CST — E1: recursos de staging creados
- El usuario confirmó `wrangler login` (AskUserQuestion). `wrangler whoami`: una cuenta, y el OAuth incluye `d1 (write)` y `workers_scripts (write)`.
- `wrangler d1 create fuerza-obradorista-staging --location wnam --no-update-config` → "created DB … in region WNAM". `database_id` (público): `2b8a47cd-52f8-4aed-bb99-431fce854d78`, creada el 2026-11-29T07:29:16Z, sin tablas.
- `wrangler r2 bucket create fuerza-obradorista-media-staging --location wnam --no-update-config` → location WNAM, vacío.
- No se creó nada de producción. Falta el subdominio `workers.dev`, que se le pide al usuario para T10.

### 2026-11-29 01:22 CST — despacho
- Tarea/rol: T01 · implementer · `f002-t01-impl` · encargo `dispatch/T01-implementer.md`.
- Evidencia: worktree `002-T01` verificado (rama `feat/002-t01-deploy-config`, HEAD `e46f65b`, limpio, `tasks.md` presente).
- Decisión: un solo implementer (T02–T04 dependen del contrato de pruebas de T01).

### 2026-11-29 01:21 CST — plan aprobado y tablero
- Tarea/rol: PLAN · planner `f002-plan` → `hecho` (checkpoints/PLAN.md, unidades 1–4).
- Evidencia: `plan.md` con T01…T09, pruebas por CA y acciones E0…E7. El planner corrió `pnpm build`, los dry-run por entorno con `CLOUDFLARE_ENV` y la prueba de auth (23 en verde); sin cuenta ni commits.
- Hallazgos verificados por el coordinador: (1) `auth/handler.ts:93` audita todo login fallido → U-9. (2) `d1 export` requiere D1 Write (Cloudflare, *Debug D1*) → U-10. (3) El `rate_limit` de Better Auth corre antes del captcha → U-9 ampliada. Las tres preguntas las respondió el usuario o se decidieron en la spec (`df31aaf`, `47cc090`).
- Decisión: el plan se aprueba. Ajuste: T01 no espera a E1, y la nueva T10 pone los valores reales de staging. El coordinador escribió ADR-0032 (flujo de deploy), ADR-0033 (respaldo) y ADR-0034 (plan gratuito), y marcó ADR-0004/0006/0029 como reemplazados en parte.
- Corrección: las horas de los eventos anteriores (y de U-9/U-10 en la spec) se habían escrito sin `now.sh`. Se corrigieron con las horas de los commits.
- Codex: 22 % libre (a las 01:19, según la barra del planner).

### 2026-11-29 01:05 CST — despacho
- Tarea/rol: PLAN · planner · terminal `f002-plan` · encargo `dispatch/PLAN-planner.md`.
- Evidencia: spec en `98ba82b`.
- Decisión: un solo planner en la raíz del repo (solo escribe `plan.md` y su checkpoint).

### 2026-11-29 01:04 CST — spec aprobada
- Decisiones del usuario (AskUserQuestion), registradas en la spec como U-1…U-8: nombres sin sufijo en producción; plan gratuito por ahora; respaldo con `age` en un artifact de GitHub; smoke en CI de solo lectura; claves de prueba de Turnstile en staging; nota pública pospuesta al frontend; R2/rclone fuera; main → staging y producción manual.
- Hallazgos del coordinador: no existen ni `noindex` ni `robots.txt`; no hay rutas públicas de notas; `api:smoke` escribe datos y usa el token de prueba de Turnstile; `seed-admin` solo funciona en local.
