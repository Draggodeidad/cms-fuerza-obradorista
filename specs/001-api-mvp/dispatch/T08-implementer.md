# Encargo T08 — implementer

- Feature: 001-api-mvp
- ID: T08
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `9f073d10da84c55857ef0cb89f93fd4f30efeeb9`
- Rama: `feat/001-t08-users`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T08`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T08 — Usuarios**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, spec §Contrato HTTP (filas de T08) y §Convenciones, `docs/api/README.md`, `docs/api/auth.md` (T05), `PROYECTO.md` §3 y §10; S-2, S-8; ADR-0015; `docs/api/auth.md` y `packages/server/src/auth/**` (T05, solo lectura)
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T08):
  - `packages/server/src/modules/users/**`
  - `packages/shared/src/schemas/users.ts`
  - `packages/server/test/users/**`
  - `docs/api/users.md`
  - `specs/001-api-mvp/checkpoints/T08.md`
- Criterios de aceptación: **CA-10** de la spec + matriz de permisos del módulo.
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- users` → verde
  - `pnpm --filter @fo/server test` → verde
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T08.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T08** de `specs/001-api-mvp/tasks.md`.

Rutas (spec §Contrato HTTP): `GET · POST /api/admin/users` (A; listado con `q`, `role`, `banned`, paginación / crear con contraseña temporal) · `PUT /api/admin/users/:id/role` (A; 409 `LAST_ADMIN` · 403 `SELF_ACTION_FORBIDDEN`) · `POST /api/admin/users/:id/{ban,unban}` (A; bloquear revoca las sesiones; 409 `LAST_ADMIN`) · `POST /api/admin/users/:id/password` (A; contraseña temporal nueva; marca `mustChangePassword`).

Entregable:
- El servicio usa la API **interna** de Better Auth (`auth.api.*` del plugin `admin`, con la instancia por petición de T05) — `/api/auth/admin/*` sigue bloqueado por HTTP — y aplica las reglas de §3: siempre queda al menos un admin activo (quitar el rol o bloquear al último → 409 `LAST_ADMIN`); no se cambia el rol ni se bloquea la cuenta propia → 403 `SELF_ACTION_FORBIDDEN`.\n- Crear: contraseña temporal ≥ 12 y `mustChangePassword = 1`. Restablecer: nueva temporal y `mustChangePassword = 1`, revoca sesiones.\n- Bloquear revoca todas las sesiones del usuario.\n- DTO de usuario sin campos sensibles (nunca hash, secretos 2FA ni tokens).\n- Bitácora: `create`, `role_change`, `ban`, `unban` y `update` con `metadata.change = "password_reset"` (S-8); `user_email` del actor; nunca contraseñas en `metadata`.

Criterios observables (CA-10): el admin lista, crea (contraseña temporal ≥ 12, `mustChangePassword = 1`), cambia rol, bloquea (revoca sesiones: la cookie del bloqueado deja de valer), desbloquea y restablece; último admin activo → 409 `LAST_ADMIN`; cuenta propia → 403 `SELF_ACTION_FORBIDDEN`; editor → 403; cada acción auditada.

**Reglas comunes de módulo (todas obligatorias):**
- Capas `routes → service → repository → db` (constitución II.3). Las rutas solo validan con `validator()` de `src/http/validator.ts` (Zod en **toda** entrada: params, query y body; esquemas en `packages/shared/src/schemas/users.ts`) y llaman al servicio. Los servicios reciben `deps` y `actor` por parámetro, lanzan `AppError` con los códigos de `@fo/shared/errors` y registran la bitácora con `record` de `modules/audit/service.ts` (la escritura de bitácora va en la misma operación). Ningún módulo importa el repositorio ni el servicio interno de otro, salvo `getMediaByIds` del **servicio** de media para medios. Para datos de solo lectura de otras tablas (p. ej. `user` para `UserSummary` o `category`), tu repositorio puede consultar esas tablas de `@fo/db` directamente, **solo lectura** (mismo patrón que ADR-0022 y T06); nunca escribas en tablas de otro módulo.
- `requireRole` (de `src/auth/`, T05) en **cada** ruta según la tabla *Contrato HTTP* de la spec (`E+` = `requireRole('editor')`, `A` = `requireRole('admin')`). Llena tu `modules/users/routes.ts` **encadenando** las rutas en la expresión que devuelve el router (así `AppType` las infiere); **no** edites `app.ts`.
- Prueba de permisos obligatoria (constitución IV.2) para **cada** endpoint: sin sesión (401), editor (403 si es `A`; 2xx si es `E+`) y admin (2xx), con los helpers de `test/helpers/auth.ts` (T05: `asAnon`, `asEditor`, `asAdmin`, `asAdminWithout2FA`) y `test/helpers/{db,request}.ts` (T04). Lee la cabecera de `test/helpers/auth.ts` para su uso.
- Respuestas JSON con fechas ISO 8601 UTC (`isoDate`) e IDs UUID v7 (`@fo/shared/ids`); paginación con `@fo/shared/pagination` (`pageSize` ≤ 50); errores con el envelope. Concurrencia `updatedAt` → 409 `EDIT_CONFLICT` donde la spec lo pide.
- TypeScript estricto sin `any`. Mensajes de error en español, mostrables.
- `docs/api/users.md`: cada endpoint con método, ruta, rol, cuerpo/query, respuesta de ejemplo y errores posibles (T16 comprobará que todas las rutas de `AppType` aparecen en `docs/api/*.md` y que cada código de error usado está en el catálogo).
- Otros módulos se implementan **en paralelo**: no toques sus carpetas, `app.ts`, `src/http/**`, `src/auth/**`, helpers de prueba compartidos ni `packages/shared/src/*.ts` de T02. Si necesitas algo de esas zonas, marca bloqueo y avisa.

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
- Al terminar o bloquearte: `hc send t1y "T08 implementer <estado>: specs/001-api-mvp/checkpoints/T08.md"`.
