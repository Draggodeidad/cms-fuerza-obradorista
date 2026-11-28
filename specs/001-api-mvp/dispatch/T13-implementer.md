# Encargo T13 — implementer

- Feature: 001-api-mvp
- ID: T13
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `fce9a64479fad56783dbf99f6921f0d56b822c27`
- Rama: `feat/001-t13-social`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T13`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T13 — Redes sociales**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, spec §Contrato HTTP (filas de T13) y §Convenciones, `docs/api/README.md`, `docs/api/auth.md` (T05), `PROYECTO.md` §3 y §10; `PROYECTO.md` §2.1
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T13):
  - `packages/server/src/modules/social/{routes,service,repository}.ts`
  - `packages/shared/src/schemas/social.ts`
  - `packages/server/test/social/**`
  - `docs/api/social.md`
  - `specs/001-api-mvp/checkpoints/T13.md`
- Criterios de aceptación: **CA-15** de la spec + matriz de permisos del módulo.
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- social` → verde
  - `pnpm --filter @fo/server test` → verde
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T13.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T13** de `specs/001-api-mvp/tasks.md`.

Rutas (spec §Contrato HTTP): `GET · POST /api/admin/social-links` (A) · `PATCH · DELETE /api/admin/social-links/:id` (A) · `PUT /api/admin/social-links/order` (A; `{ ids }`). **Registra `order` antes de `/:id`.**

Entregable:
- CRUD + ocultar (`visible`) + orden. `platform` de lista cerrada (`@fo/shared/enums`); `url` debe ser `https://` → 400.\n- `order`: la lista debe ser exactamente la existente → 400 si no.\n- Bitácora en todo (`create`, `update`, `delete`; el reorden como `update` con metadata).

Criterios observables (CA-15): el admin crea, edita, oculta, borra y reordena; `platform` de lista cerrada y `url` `https://` (400); editor → 403; todo auditado.

**Reglas comunes de módulo (todas obligatorias):**
- Capas `routes → service → repository → db` (constitución II.3). Las rutas solo validan con `validator()` de `src/http/validator.ts` (Zod en **toda** entrada: params, query y body; esquemas en `packages/shared/src/schemas/social.ts`) y llaman al servicio. Los servicios reciben `deps` y `actor` por parámetro, lanzan `AppError` con los códigos de `@fo/shared/errors` y registran la bitácora con `record` de `modules/audit/service.ts` (la escritura de bitácora va en la misma operación). Ningún módulo importa el repositorio ni el servicio interno de otro, salvo `getMediaByIds` del **servicio** de media para medios. Para datos de solo lectura de otras tablas (p. ej. `user` para `UserSummary` o `category`), tu repositorio puede consultar esas tablas de `@fo/db` directamente, **solo lectura** (mismo patrón que ADR-0022 y T06); nunca escribas en tablas de otro módulo.
- `requireRole` (de `src/auth/`, T05) en **cada** ruta según la tabla *Contrato HTTP* de la spec (`E+` = `requireRole('editor')`, `A` = `requireRole('admin')`). Llena tu `modules/social/routes.ts` **encadenando** las rutas en la expresión que devuelve el router (así `AppType` las infiere); **no** edites `app.ts`.
- Prueba de permisos obligatoria (constitución IV.2) para **cada** endpoint: sin sesión (401), editor (403 si es `A`; 2xx si es `E+`) y admin (2xx), con los helpers de `test/helpers/auth.ts` (T05: `asAnon`, `asEditor`, `asAdmin`, `asAdminWithout2FA`) y `test/helpers/{db,request}.ts` (T04). Lee la cabecera de `test/helpers/auth.ts` para su uso.
- Respuestas JSON con fechas ISO 8601 UTC (`isoDate`) e IDs UUID v7 (`@fo/shared/ids`); paginación con `@fo/shared/pagination` (`pageSize` ≤ 50); errores con el envelope. Concurrencia `updatedAt` → 409 `EDIT_CONFLICT` donde la spec lo pide.
- TypeScript estricto sin `any`. Mensajes de error en español, mostrables.
- `docs/api/social.md`: cada endpoint con método, ruta, rol, cuerpo/query, respuesta de ejemplo y errores posibles (T16 comprobará que todas las rutas de `AppType` aparecen en `docs/api/*.md` y que cada código de error usado está en el catálogo).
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
- Al terminar o bloquearte: `hc send t1y "T13 implementer <estado>: specs/001-api-mvp/checkpoints/T13.md"`.
