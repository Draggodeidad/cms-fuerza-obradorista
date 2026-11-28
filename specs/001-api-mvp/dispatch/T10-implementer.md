# Encargo T10 — implementer

- Feature: 001-api-mvp
- ID: T10
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `7d4604bda9fe00a17197b582ffd539b5c1b4ddf6`
- Rama: `feat/001-t10-posts`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T10`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T10 — Notas: CRUD**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, spec §Contrato HTTP (filas de T10) y §Convenciones, `docs/api/README.md`, `docs/api/auth.md` (T05), `PROYECTO.md` §3 y §10; S-3; ADR-0018, ADR-0019, ADR-0024; contrato de contenido `docs/api/content.md` (T03)
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T10):
  - `packages/server/src/modules/posts/{routes,service,repository}.ts`
  - `packages/server/src/modules/posts/categories.{service,repository}.ts`
  - `packages/shared/src/schemas/posts.ts`
  - `packages/server/test/posts/**`
  - `docs/api/posts.md`
  - `specs/001-api-mvp/checkpoints/T10.md`
- Criterios de aceptación: **CA-12** de la spec + matriz de permisos del módulo.
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- posts` → verde
  - `pnpm --filter @fo/server test` → verde
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T10.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T10** de `specs/001-api-mvp/tasks.md`.

Rutas (spec §Contrato HTTP): `GET /api/admin/categories` (E+, las 3 del seed) · `PATCH /api/admin/categories/:id` (A, solo renombrar, con `updatedAt` → 409 `EDIT_CONFLICT`; S-3) · `GET · POST /api/admin/posts` (E+; listado con `q`, `status`, `category`, `page`, `pageSize` / crear borrador) · `GET · PATCH /api/admin/posts/:id` (E+; `PATCH` exige `updatedAt` → 409 `EDIT_CONFLICT`). Las transiciones (`publish`…) y `DELETE` son de **T11**: no las implementes.

Entregable:
- Crear borradores incompletos (título puede bastar). Slug generado con `slugify` (sin acentos) y sufijo `-2`, `-3`… si existe; slug explícito duplicado → 409 `SLUG_TAKEN`.\n- Cambiar el slug de una nota **publicada** guarda `post_slug_redirect` (slug anterior → nota).\n- `content_json` se valida con el esquema de `@fo/shared/content` (T03) y `content_html` se genera al guardar con `renderContent` (`packages/server/src/content/render.ts`) + `getMediaByIds` como resolver. La portada y las imágenes del cuerpo deben existir (400 `VALIDATION_ERROR` con detalle si no).\n- DTO de detalle con `cover: MediaItem | null`, `author: UserSummary | null`, `category`; listado paginado ≤ 50.\n- Bitácora: `create` y `update` (entidad `post`; categorías: `update` sobre `category`).\n- Deja el servicio preparado para que T11 añada transiciones en los mismos archivos (funciones separadas y claras).

Criterios observables (CA-12): se crean borradores incompletos; slug sin acentos y con sufijo; slug explícito duplicado → 409 `SLUG_TAKEN`; listado filtra por `q`, `status` y `category` y pagina hasta 50; `PATCH` sin el `updatedAt` vigente → 409 `EDIT_CONFLICT`; cambiar el slug de una publicada guarda `post_slug_redirect` (crea la nota publicada directamente en la fixture de BD, porque `publish` es de T11); `content_json` validado y `content_html` generado; portada e imágenes del cuerpo deben existir; categorías: listar (E+) y renombrar (A); se audita `create` y `update`.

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
- Al terminar o bloquearte: `hc send t1y "T10 implementer <estado>: specs/001-api-mvp/checkpoints/T10.md"`.
