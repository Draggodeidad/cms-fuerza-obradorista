# Encargo T12 — implementer

- Feature: 001-api-mvp
- ID: T12
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `6597e3bc391012496e1a1b69f73dc13ce4373fac`
- Rama: `feat/001-t12-albums`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T12`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T12 — Galería**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, spec §Contrato HTTP (filas de T12) y §Convenciones, `docs/api/README.md`, `docs/api/auth.md` (T05), `PROYECTO.md` §3 y §10; S-4, S-8; ADR-0023, ADR-0024
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T12):
  - `packages/server/src/modules/albums/{routes,service,repository}.ts`
  - `packages/shared/src/schemas/albums.ts`
  - `packages/server/test/albums/**`
  - `docs/api/albums.md`
  - `specs/001-api-mvp/checkpoints/T12.md`
- Criterios de aceptación: **CA-14** de la spec + matriz de permisos del módulo.
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- albums` → verde
  - `pnpm --filter @fo/server test` → verde
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T12.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T12** de `specs/001-api-mvp/tasks.md`.

Rutas (spec §Contrato HTTP): `GET · POST /api/admin/albums` (E+) · `GET · PATCH /api/admin/albums/:id` (E+; `PATCH` con `updatedAt` → 409 `EDIT_CONFLICT`) · `DELETE /api/admin/albums/:id` (A) · `POST /api/admin/albums/:id/{publish,unpublish,archive,restore}` (E+; S-4) · `POST /api/admin/albums/:id/photos` (E+; `{ mediaIds }` al final) · `PATCH /api/admin/albums/:id/photos/order` (E+; `{ mediaIds }` = exactamente las fotos del álbum) · `PATCH · DELETE /api/admin/albums/:id/photos/:mediaId` (E+; pie / quitar). **Registra `photos/order` antes de `photos/:mediaId`.**

Entregable:
- CRUD con slug (como notas: `slugify`, sufijo, explícito duplicado → 409 `SLUG_TAKEN`), fecha y lugar del evento.\n- Fotos: solo medios existentes (`getMediaByIds`); reordenar exige exactamente el conjunto actual (400 si no); editar pie; quitar. Al quitar la foto que es portada, la portada pasa a `null`. Portada: un medio **del álbum** o `null`.\n- Transiciones como en notas: borrador→publicado, publicado→borrador, publicado/borrador→archivado, archivado→borrador; el resto → 409 `INVALID_TRANSITION`. Publicar exige ≥ 1 foto y texto alternativo en todas → 400 `PUBLISH_REQUIREMENTS` con la lista de faltantes. `published_at` se asigna la primera vez.\n- Bitácora en todo: `create`, `update`, `publish`, `unpublish`, `archive`, restaurar = `update` con `metadata.transition = "restore"` (S-8), `delete`.\n- Detalle con fotos ordenadas (`MediaItem` + pie) y portada.

Criterios observables (CA-14): CRUD de álbumes con slug, fecha y lugar; agregar fotos (medios existentes), reordenar (lista exacta), editar pie y quitar; portada un medio del álbum o `null`; transiciones como en notas y publicar exige ≥ 1 foto y alt en todas; `DELETE` solo admin; todo auditado.

**Reglas comunes de módulo (todas obligatorias):**
- Capas `routes → service → repository → db` (constitución II.3). Las rutas solo validan con `validator()` de `src/http/validator.ts` (Zod en **toda** entrada: params, query y body; esquemas en `packages/shared/src/schemas/albums.ts`) y llaman al servicio. Los servicios reciben `deps` y `actor` por parámetro, lanzan `AppError` con los códigos de `@fo/shared/errors` y registran la bitácora con `record` de `modules/audit/service.ts` (la escritura de bitácora va en la misma operación). Ningún módulo importa el repositorio ni el servicio interno de otro, salvo `getMediaByIds` del **servicio** de media para medios. Para datos de solo lectura de otras tablas (p. ej. `user` para `UserSummary` o `category`), tu repositorio puede consultar esas tablas de `@fo/db` directamente, **solo lectura** (mismo patrón que ADR-0022 y T06); nunca escribas en tablas de otro módulo.
- `requireRole` (de `src/auth/`, T05) en **cada** ruta según la tabla *Contrato HTTP* de la spec (`E+` = `requireRole('editor')`, `A` = `requireRole('admin')`). Llena tu `modules/albums/routes.ts` **encadenando** las rutas en la expresión que devuelve el router (así `AppType` las infiere); **no** edites `app.ts`.
- Prueba de permisos obligatoria (constitución IV.2) para **cada** endpoint: sin sesión (401), editor (403 si es `A`; 2xx si es `E+`) y admin (2xx), con los helpers de `test/helpers/auth.ts` (T05: `asAnon`, `asEditor`, `asAdmin`, `asAdminWithout2FA`) y `test/helpers/{db,request}.ts` (T04). Lee la cabecera de `test/helpers/auth.ts` para su uso.
- Respuestas JSON con fechas ISO 8601 UTC (`isoDate`) e IDs UUID v7 (`@fo/shared/ids`); paginación con `@fo/shared/pagination` (`pageSize` ≤ 50); errores con el envelope. Concurrencia `updatedAt` → 409 `EDIT_CONFLICT` donde la spec lo pide.
- TypeScript estricto sin `any`. Mensajes de error en español, mostrables.
- `docs/api/albums.md`: cada endpoint con método, ruta, rol, cuerpo/query, respuesta de ejemplo y errores posibles (T16 comprobará que todas las rutas de `AppType` aparecen en `docs/api/*.md` y que cada código de error usado está en el catálogo).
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
- Al terminar o bloquearte: `hc send t1y "T12 implementer <estado>: specs/001-api-mvp/checkpoints/T12.md"`.
