# Encargo T11 — implementer

- Feature: 001-api-mvp
- ID: T11
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `6597e3bc391012496e1a1b69f73dc13ce4373fac`
- Rama: `feat/001-t11-posts-state`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T11`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T11 — Notas: estados y borrado**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, spec §Contrato HTTP (filas de T11) y §Convenciones, `docs/api/README.md`, `docs/api/auth.md` (T05), `PROYECTO.md` §3 y §10; S-8; ADR-0023, ADR-0024; revisión de T10 (`/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/checkpoints/T10-review.md`, H1)
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T11):
  - `packages/server/src/modules/posts/{routes,service,repository}.ts`
  - `packages/shared/src/schemas/posts.ts`
  - `packages/server/test/posts-state/**`
  - `docs/api/posts.md`
  - `specs/001-api-mvp/checkpoints/T11.md`
- Criterios de aceptación: **CA-13** de la spec + matriz de permisos del módulo.
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- posts-state` → verde
  - `pnpm --filter @fo/server test -- posts` → verde (T10 sigue pasando)
  - `pnpm --filter @fo/server test` → verde
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T11.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T11** de `specs/001-api-mvp/tasks.md`.

Rutas (spec §Contrato HTTP): `POST /api/admin/posts/:id/{publish,unpublish,archive,restore}` (E+; 400 `PUBLISH_REQUIREMENTS` · 409 `INVALID_TRANSITION`) · `DELETE /api/admin/posts/:id` (A; borrado definitivo, auditado) · corrección de `publishedAt` por el `PATCH /api/admin/posts/:id` existente (T10).

Entregable:
- Transiciones válidas: borrador→publicada, publicada→borrador, publicada/borrador→archivada, archivada→borrador; el resto → 409 `INVALID_TRANSITION`. Comparación atómica del estado (sin carreras: actualiza con condición sobre el estado leído).\n- `publish` exige título, resumen, categoría, portada con texto alternativo y texto alternativo en **todas** las imágenes del cuerpo → 400 `PUBLISH_REQUIREMENTS` con la **lista** de faltantes en `details` (formato estable, documentado). Asigna `published_at` solo la primera vez y lo conserva al republicar.\n- `PATCH publishedAt` permite corregir la fecha (solo en notas que ya tienen `published_at`, con `updatedAt` vigente; documenta la regla).\n- `DELETE` solo admin (editor 403): borra la nota y sus `post_slug_redirect`; no borra medios.\n- Bitácora: `publish`, `unpublish`, `archive`, restaurar = `update` con `metadata.transition = \"restore\"` (S-8), `delete`.\n- `docs/api/posts.md`: añade las rutas nuevas y el diagrama de estados (texto o Mermaid).\n- **Corrige también H1 (menor, confirmado por el coordinador) de la revisión de T10:** `availableSlug` en `modules/posts/service.ts` puede devolver más de 300 caracteres (máximo del esquema) al añadir `-N`; recorta la base para reservar el sufijo y añade una prueba con un título de 300 caracteres repetido.\n- T10 ya está integrada en tu base: añade tus rutas al router existente de `modules/posts/routes.ts` encadenándolas, sin romper las de T10 (`pnpm --filter @fo/server test -- posts` debe seguir en verde).

Criterios observables (CA-13): `publish` exige los requisitos (400 `PUBLISH_REQUIREMENTS` con faltantes); `published_at` solo la primera vez y conservado al republicar; corrección por `PATCH publishedAt`; transiciones válidas y el resto 409 `INVALID_TRANSITION`; `DELETE` solo admin (editor 403); se audita `publish`, `unpublish`, `archive`, `update` (restaurar) y `delete`.

**Reglas comunes de módulo (todas obligatorias):**
- Capas `routes → service → repository → db` (constitución II.3). Las rutas solo validan con `validator()` de `src/http/validator.ts` (Zod en **toda** entrada: params, query y body; esquemas en `packages/shared/src/schemas/posts.ts`) y llaman al servicio. Los servicios reciben `deps` y `actor` por parámetro, lanzan `AppError` con los códigos de `@fo/shared/errors` y registran la bitácora con `record` de `modules/audit/service.ts` (la escritura de bitácora va en la misma operación). Ningún módulo importa el repositorio ni el servicio interno de otro, salvo `getMediaByIds` del **servicio** de media para medios. Para datos de solo lectura de otras tablas (p. ej. `user` para `UserSummary` o `category`), tu repositorio puede consultar esas tablas de `@fo/db` directamente, **solo lectura** (mismo patrón que ADR-0022 y T06); nunca escribas en tablas de otro módulo.
- `requireRole` (de `src/auth/`, T05) en **cada** ruta según la tabla *Contrato HTTP* de la spec (`E+` = `requireRole('editor')`, `A` = `requireRole('admin')`). Llena tu `modules/posts/routes.ts` **encadenando** las rutas en la expresión que devuelve el router (así `AppType` las infiere); **no** edites `app.ts`.
- Prueba de permisos obligatoria (constitución IV.2) para **cada** endpoint: sin sesión (401), editor (403 si es `A`; 2xx si es `E+`) y admin (2xx), con los helpers de `test/helpers/auth.ts` (T05: `asAnon`, `asEditor`, `asAdmin`, `asAdminWithout2FA`) y `test/helpers/{db,request}.ts` (T04). Lee la cabecera de `test/helpers/auth.ts` para su uso.
- Respuestas JSON con fechas ISO 8601 UTC (`isoDate`) e IDs UUID v7 (`@fo/shared/ids`); paginación con `@fo/shared/pagination` (`pageSize` ≤ 50); errores con el envelope. Concurrencia `updatedAt` → 409 `EDIT_CONFLICT` donde la spec lo pide.
- TypeScript estricto sin `any`. Mensajes de error en español, mostrables.
- `docs/api/posts.md`: cada endpoint con método, ruta, rol, cuerpo/query, respuesta de ejemplo y errores posibles (T16 comprobará que todas las rutas de `AppType` aparecen en `docs/api/*.md` y que cada código de error usado está en el catálogo).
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
- Al terminar o bloquearte: `hc send t1y "T11 implementer <estado>: specs/001-api-mvp/checkpoints/T11.md"`.
