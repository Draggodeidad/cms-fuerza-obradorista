# Encargo T19 — implementer

- Feature: 001-api-mvp
- ID: T19
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `949fd473901c33bb8e38e2668bd18182e4708e1d`
- Rama: `feat/001-t19-users-race`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T19`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T19 — fix(users): carrera de último admin aislada**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, revisión de T08 `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/checkpoints/T08-review.md` (H1), `packages/server/src/modules/users/**` (T08, solo lectura), `test/helpers/auth.ts`
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T19):
  - `packages/server/test/users/**`
  - `specs/001-api-mvp/checkpoints/T19.md`
- Criterios de aceptación: los de la tarjeta **T19** (CA-10: 409 `LAST_ADMIN` también en concurrencia).
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- users` → verde
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T19.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T19** de `specs/001-api-mvp/tasks.md`. **Sin cambiar código de producción** (solo `test/users/**`).

La prueba de carrera actual (`test/users/users.test.ts`, ~líneas 431–492) invoca servicios directamente con un actor sin 2FA y acepta `FORBIDDEN`/`UNAUTHENTICATED` además de `LAST_ADMIN`, así que puede pasar sin ejercitar el guard SQL atómico. Reemplázala por una carrera con **dos** fixtures `asAdmin()` (con 2FA) y dos operaciones que, ambas ya autorizadas, intentan dejar sin admins activos (p. ej. A degrada a B mientras B degrada a A, o dos bloqueos cruzados), sincronizadas justo antes del UPDATE protegido (por ejemplo, con un `deps.db` o repositorio envuelto solo en la prueba que espera a que ambas lleguen). Exige exactamente un éxito y un 409 `LAST_ADMIN`, y que al final quede al menos un admin activo. Si el guard no fuera atómico, la prueba debe fallar: compruébalo temporalmente y anótalo en el checkpoint (sin dejar cambios de producción).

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
- Al terminar o bloquearte: `hc send t1y "T19 implementer <estado>: specs/001-api-mvp/checkpoints/T19.md"`.
