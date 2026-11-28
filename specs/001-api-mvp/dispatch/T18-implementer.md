# Encargo T18 — implementer

- Feature: 001-api-mvp
- ID: T18
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `949fd473901c33bb8e38e2668bd18182e4708e1d`
- Rama: `feat/001-t18-auth-audit`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T18`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T18 — fix(auth): auditar las mutaciones de cuenta**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T16/specs/001-api-mvp/checkpoints/T16.md` (defecto D1) y `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T16/packages/server/test/hardening/audit-coverage.test.ts` (líneas ~367–470: contrato esperado; solo lectura), `docs/api/auth.md`, `packages/server/src/auth/**` (T05), `modules/audit/service.ts` (`record`)
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T18):
  - `packages/server/src/auth/**`
  - `packages/server/test/auth/**`
  - `docs/api/auth.md`
  - `specs/001-api-mvp/checkpoints/T18.md`
- Criterios de aceptación: los de la tarjeta **T18** (CA-18: cada acción que modifica deja su fila; ADR-0024).
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- auth && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
  - Opcional: copia temporal (fuera del repo, sin commit) de `audit-coverage.test.ts` de T16 en tu worktree para comprobar que sus casos de auth pasan; bórrala después
- Checkpoint: `specs/001-api-mvp/checkpoints/T18.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T18** de `specs/001-api-mvp/tasks.md`.

Defecto (T16 D1, confirmado por el coordinador): `POST /api/auth/two-factor/enable`, la confirmación del alta con `two-factor/verify-totp` **con sesión iniciada**, `two-factor/disable`, `change-password` y `revoke-other-sessions` responden 200 sin fila en `audit_log`.

Contrato exigido por las pruebas de T16 (no lo cambies): para cada una, en respuestas 2xx, una fila con `userId` = el actor y `action: 'update'`; `entityType: 'user'` y `entityId` = el usuario para `enable`, confirmación de alta, `disable` y `change-password`; `entityType: 'session'` para `revoke-other-sessions`. `metadata.change` con un valor fijo por acción (`two_factor_enrollment_started`, `two_factor_enabled`, `two_factor_disabled`, `password_changed`, `revoke_other_sessions`). `user_email` del actor. Nunca secretos, URI TOTP, códigos ni contraseñas en `metadata`. Los intentos fallidos de esas rutas no generan `update` (los del login pendiente siguen siendo `login_failed`, de la corrección H1 de T05).

Implementa con los hooks `after` de Better Auth (`better-auth.ts`) o en `handler.ts`, de forma coherente con lo existente (`login`, `login_failed`, `logout`). Regresiones en `test/auth/**` para las cinco acciones y para un intento fallido sin fila. Actualiza `docs/api/auth.md` (sección de auditoría).

## Instrucciones adicionales del coordinador
- T00 ya creó el lockfile: corre `pnpm install --frozen-lockfile` al empezar (store de pnpm compartido).
- Fuera de los archivos de tu alcance, **no edites** `package.json` (raíz ni de paquetes), `pnpm-lock.yaml`, `pnpm-workspace.yaml` ni configs fuera de tu alcance (`tsconfig*`, `eslint.config.*`, `wrangler*.jsonc`, `apps/web/**`, `scripts/check-architecture.mjs`…). Si los necesitas, marca bloqueo en tu checkpoint y avisa; el coordinador decide.
- No edites `docs/adr/**`, `PROYECTO.md`, `specs/**` (salvo tu checkpoint) ni archivos de otras tareas.
- Escribe el checkpoint **al iniciar** y después de cada avance verificable: rama, último commit, archivos sin commit, pruebas con resultado y hora (`scripts/sdd/now.sh`), bloqueo y siguiente acción concreta. Anota tu terminal (`echo $HC_TERMINAL_ID`) y el ID de sesión de Codex si lo ves.
- Commits locales acotados a tu alcance (Conventional Commits en español), identidad Git del usuario, **sin push y sin `Co-authored-by`**.
- No levantes servidores dev.
- Sin secretos en checkpoints, encargos ni commits; `.dev.vars` nunca se sube.
- Antes de avisar que terminaste, corre también `pnpm lint && pnpm typecheck` en tu worktree.
- Si `scripts/sdd/check.sh` aplica, usa la versión del worktree (ya corregida).

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t1y "T18 implementer <estado>: specs/001-api-mvp/checkpoints/T18.md"`.
