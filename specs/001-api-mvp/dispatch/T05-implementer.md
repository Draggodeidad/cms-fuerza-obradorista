# Encargo T05 — implementer

- Feature: 001-api-mvp
- ID: T05
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `35b6795fba87a864437209c29de36ac2cbc9a86d`
- Rama: `feat/001-t05-auth`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T05`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T05 — Autenticación y autorización**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, `PROYECTO.md` §3 y §11, `docs/api/README.md`, `packages/shared/src/{auth,errors,limits,enums}.ts`, `packages/server/src/{app,env}.ts` y `src/http/**` (T04); ADR-0010…0015 y ADR-0017
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T05):
  - `packages/server/src/auth/**`
  - `packages/server/src/app.ts` (montar `/api/auth/*`, el middleware de sesión y los gates)
  - `packages/server/scripts/seed-admin.ts`
  - `packages/server/test/helpers/auth.ts`
  - `packages/server/test/auth/**`
  - `docs/api/auth.md`
  - **Solo si** `@better-auth/cli generate` difiere del esquema: `packages/db/src/schema/auth.ts`, `packages/db/migrations/0002_*.sql` (nueva; nunca edites 0000/0001) y `database.sql`
  - **Ampliado por el coordinador:** `packages/server/wrangler.test.jsonc` y `packages/server/vitest.config.ts` solo para bindings/vars de prueba de auth (por ejemplo, una URL de `siteverify` interceptable); `packages/server/test/env.d.ts` si añades bindings de prueba
  - **Segunda ampliación (coordinador, tras tu aviso):** `packages/server/test/core/app-type.test.ts` — solo para que la ruta ficticia de `/api/admin/users/:id` se llame con la sesión de editor (`asEditor`) y siga comprobando la inferencia de tipos y el 200; no cambies lo demás de la prueba
  - **Tercera ampliación (coordinador, tras tu aviso):** `packages/db/migrations/meta/_journal.json` y `packages/db/migrations/meta/0002_snapshot.json` (nuevo), generados con drizzle-kit; sin tocar 0000/0001 ni sus snapshots
  - `specs/001-api-mvp/checkpoints/T05.md`
- Criterios de aceptación: **CA-6** y **CA-7** de la spec; S-2, S-6, S-7, S-8, S-11.
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- auth` → verde
  - `pnpm --filter @fo/server test` → verde (core, health, content siguen pasando)
  - `pnpm lint && pnpm typecheck` → verde
  - Manual (anota resultado): `rm -rf apps/web/.wrangler && pnpm db:migrate:local && pnpm db:seed-admin` (correo y contraseña de prueba por entorno o prompt, **no** los escribas en el checkpoint) + `cd apps/web && pnpm exec vite dev --host 127.0.0.1 --port 5315 --strictPort` + login real por HTTP con la clave de prueba de Turnstile (`x-captcha-response` con el token de prueba de Cloudflare). Necesitas un `.dev.vars` local (ignorado; créalo copiando `.dev.vars.example` con un secreto aleatorio local) — **nunca** lo subas. Detén el servidor al terminar.
- Checkpoint: `specs/001-api-mvp/checkpoints/T05.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T05** de `specs/001-api-mvp/tasks.md` (plan §Servidor *Better Auth (T05)* y *Gates (T05)*, §Pruebas *Helpers de sesión* y *Sin red en las pruebas*; P-4, P-7).

Entregable:
- `src/auth/`: factory de Better Auth **por petición** (`createAuth(deps)`; nada de instancia de módulo): adaptador Drizzle sobre D1 (esquema de `@fo/db`), `emailAndPassword` con `disableSignUp` y mínimo 12, plugins `admin`, `twoFactor` y `captcha` (Turnstile, proveedor `cloudflare-turnstile`; endpoints `sign-in/email` y `change-password`, S-6), `rateLimit` con `storage: "database"` **habilitado también fuera de producción**, 5 intentos por minuto por IP (`cf-connecting-ip`; S-11) que cubra `sign-in/*` y `two-factor/*`, `user.additionalFields.mustChangePassword`, `trustedOrigins` desde `BETTER_AUTH_URL`, `secret` desde `BETTER_AUTH_SECRET`. Valida cada opción contra la versión **instalada** (better-auth 1.7.28) y anota diferencias.
- Montaje en `app.ts`: `/api/auth/*` (formato de error de Better Auth, ADR-0017; fuera de los gates), middleware de sesión → `c.var.user: AuthUser | null` (`@fo/shared/auth`), y en `/api/admin/*`: `requireRole('editor'|'admin')` disponible para los módulos (401 `UNAUTHENTICATED` / 403 `FORBIDDEN`) y los gates: admin sin `twoFactorEnabled` → 403 `TWO_FACTOR_REQUIRED`; `mustChangePassword` → 403 `PASSWORD_CHANGE_REQUIRED`. Decide si `/api/admin/*` exige al menos `editor` de forma global además de `requireRole` por ruta, y documéntalo. El logger de T04 debe recibir el `userId`.
- Bloqueo por HTTP de `/api/auth/sign-up/*`, `/api/auth/admin/*` y la recuperación por correo (S-2, D-A4) → 404 o 403, documentado.
- Auditoría (`modules/audit` de T04, `record`): `login`, `login_failed` (con `user_email` intentado, sin contraseña) y `logout`. Limpiar `mustChangePassword` al cambiar la contraseña. Un admin **no** puede desactivar su 2FA (S-6); un editor sí. Un usuario bloqueado (`banned`) no puede iniciar sesión.
- `scripts/seed-admin.ts`: crea un admin en la D1 **local** leyendo `ADMIN_EMAIL`/`ADMIN_PASSWORD` del entorno o de un prompt (nunca de argumentos); contraseña ≥ 12; idempotente o con error claro si ya existe. El script raíz `pnpm db:seed-admin` ya apunta aquí (`pnpm --filter @fo/server exec tsx scripts/seed-admin.ts`). Si necesitas `wrangler` para escribir en la D1 local, úsalo como proceso o con `getPlatformProxy`; no añadas dependencias.
- `test/helpers/auth.ts`: `asAnon()`, `asEditor()`, `asAdmin()` (admin **con** 2FA, TOTP calculado en la prueba) y `asAdminWithout2FA()`; crean el usuario por la API de Better Auth e inician sesión de verdad; devuelven la cookie (y lo necesario para hacer peticiones). Reutilizables por T08–T16; documenta su uso al inicio del archivo. Una sesión por rol por archivo para no pagar scrypt en cada prueba.
- Sin red en las pruebas: intercepta `siteverify` (por ejemplo con `fetchMock` de `cloudflare:test` o una URL configurable). Secretos de prueba como constantes marcadas.
- `docs/api/auth.md`: secuencia de login con 2FA, primer ingreso con contraseña temporal, cambio de contraseña, cierre de sesiones y ejemplos con el cliente de Better Auth.
- `@better-auth/cli generate`: compara su salida con `packages/db` y anótalo en el checkpoint. Si difiere y hace falta, migración nueva `0002_*` + `database.sql` (y nada más en `packages/db`).

Criterios observables: **CA-6** (sin token Turnstile o inválido → rechazo; credenciales correctas → cookie `HttpOnly` y `SameSite=Lax`; registro público desactivado; tras N intentos fallidos → 429; `login` y `login_failed` en `audit_log`). **CA-7** (`requireRole`: sin sesión 401, editor en ruta de admin 403, admin 2xx — usa una ruta de prueba montada solo en la app de prueba; admin sin 2FA → 403 `TWO_FACTOR_REQUIRED` en `/api/admin/*`; `mustChangePassword` → 403 `PASSWORD_CHANGE_REQUIRED` hasta cambiarla; bloqueado no inicia sesión; `/api/auth/admin/*` y `sign-up` inaccesibles; `pnpm db:seed-admin` crea un admin que puede iniciar sesión).

T06 trabaja en paralelo en `src/modules/*/public-*.ts`, `src/public/**`, `packages/shared/src/schemas/public.ts` y `test/public/**`: no los toques.

## Instrucciones adicionales del coordinador
- T00 ya creó el lockfile: corre `pnpm install --frozen-lockfile` al empezar (store de pnpm compartido).
- Fuera de los archivos de tu alcance, **no edites** `package.json` (raíz ni de paquetes), `pnpm-lock.yaml`, `pnpm-workspace.yaml` ni configs fuera de tu alcance (`tsconfig*`, `eslint.config.*`, `wrangler*.jsonc`, `apps/web/**`, `scripts/check-architecture.mjs`…). Si los necesitas, marca bloqueo en tu checkpoint y avisa; el coordinador decide.
- No edites `docs/adr/**`, `PROYECTO.md`, `specs/**` (salvo tu checkpoint) ni archivos de otras tareas.
- Escribe el checkpoint **al iniciar** y después de cada avance verificable: rama, último commit, archivos sin commit, pruebas con resultado y hora (`scripts/sdd/now.sh`), bloqueo y siguiente acción concreta. Anota tu terminal (`echo $HC_TERMINAL_ID`) y el ID de sesión de Codex si lo ves.
- Commits locales acotados a tu alcance (Conventional Commits en español), identidad Git del usuario, **sin push y sin `Co-authored-by`**.
- Solo para la verificación manual de login: `pnpm exec vite dev` en el puerto **5315** (anótalo) y detenlo al terminar.
- Sin secretos en checkpoints, encargos ni commits; `.dev.vars` nunca se sube.
- Antes de avisar que terminaste, corre también `pnpm lint && pnpm typecheck` en tu worktree.
- Si `scripts/sdd/check.sh` aplica, usa la versión del worktree (ya corregida).

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t1y "T05 implementer <estado>: specs/001-api-mvp/checkpoints/T05.md"`.
