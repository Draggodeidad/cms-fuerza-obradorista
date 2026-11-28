# Encargo T22 — implementer

- Feature: 001-api-mvp
- ID: T22
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `1067fcc41ebb1ece154b6661848e1fbe4ba8c5b5`
- Rama: `feat/001-t22-auth-allowlist`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T22`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T22 — fix(auth): lista blanca de /api/auth/***), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, `MEMORY.md` (S-13), revisión 1 de T16 `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/checkpoints/T16-review-r1.md` (R1), `packages/server/src/auth/{better-auth,handler}.ts` (T05/T18), `docs/api/auth.md`
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T22):
  - `packages/server/src/auth/**`
  - `packages/server/test/auth/**`
  - `docs/api/auth.md`
  - `specs/001-api-mvp/checkpoints/T22.md`
- Criterios de aceptación: los de la tarjeta **T22** (CA-7: rutas de auth no previstas inaccesibles; CA-18).
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- auth && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T22.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T22** de `specs/001-api-mvp/tasks.md` (decisión S-13 del coordinador).

Sustituye la lista negra `isBlockedAuthPath` por una **lista blanca** (método + ruta normalizada, sin barra final ni dobles barras, sin distinguir decodificación `%2F`) aplicada en `handler.ts` **antes** de llamar a Better Auth: `POST /sign-in/email`, `POST /sign-out`, `GET /get-session`, `POST /two-factor/enable`, `POST /two-factor/disable`, `POST /two-factor/verify-totp`, `POST /two-factor/verify-backup-code`, `POST /change-password`, `POST /revoke-other-sessions`. Cualquier otra combinación → 404 con el formato actual del bloqueo (`{ code: 'NOT_FOUND', … }`), sin auditoría ni llamada a Better Auth. Rutas con mayúsculas, `..`, `%2e`/`%2F` o métodos distintos también → 404.

Exporta la lista (p. ej. `allowedAuthEndpoints` en `src/auth/`) para que las pruebas de T16 la contrasten con `createAuth(deps).api`.

Pruebas en `test/auth/**`: enumera los endpoints de `createAuth(deps).api` (ruta y método de cada descriptor) y comprueba que **todos** los no permitidos responden 404 por HTTP; las variantes de normalización → 404; los permitidos siguen funcionando (toda la suite `auth` existente en verde, incluidas las de T05 y T18). Actualiza `docs/api/auth.md`: lista exacta de endpoints disponibles y que el resto responde 404 (quita las menciones a `list-sessions`/`revoke-sessions` como disponibles).

T16 trabaja en paralelo en `packages/server/test/hardening/**`: no lo toques.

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
- Al terminar o bloquearte: `hc send t1y "T22 implementer <estado>: specs/001-api-mvp/checkpoints/T22.md"`.
