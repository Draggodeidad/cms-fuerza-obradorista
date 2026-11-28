# Encargo T09 — implementer

- Feature: 001-api-mvp
- ID: T09
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `7d4604bda9fe00a17197b582ffd539b5c1b4ddf6`
- Rama: `feat/001-t09-media`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T09`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T09 — Medios**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, spec §Contrato HTTP (filas de T09) y §Convenciones, `docs/api/README.md`, `docs/api/auth.md` (T05), `PROYECTO.md` §3 y §10; S-9, S-11; ADR-0021, ADR-0022, ADR-0023; `PROYECTO.md` §12
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T09):
  - `packages/server/src/modules/media/**` (excepto `public-*`; sin cambiar la firma de `getMediaByIds`)
  - `packages/shared/src/schemas/media.ts`
  - `packages/server/test/media/**`
  - `docs/api/media.md`
  - **Ampliación (coordinador, tras tu aviso):** `packages/server/test/core/http.test.ts` — solo el caso de `/media/*` (línea ~281): siembra el objeto en R2 en la prueba y usa la ruta real de `createApp`, conservando lo que comprueba (cabeceras de la respuesta de `/media/*`); nada más de ese archivo
  - `specs/001-api-mvp/checkpoints/T09.md`
- Criterios de aceptación: **CA-11** de la spec + matriz de permisos del módulo.
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- media` → verde
  - `pnpm --filter @fo/server test` → verde
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T09.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T09** de `specs/001-api-mvp/tasks.md`.

Rutas (spec §Contrato HTTP): `GET · POST /api/admin/media` (E+; biblioteca con `q` y paginación / subida `multipart/form-data`) · `GET · PATCH /api/admin/media/:id` (E+; `altText`, `credit`) · `GET /api/admin/media/:id/usage` (E+) · `DELETE /api/admin/media/:id` (A; 204 · 409 `MEDIA_IN_USE` con los usos) · `GET /media/*` (público; router `createPublicMediaRoutes` ya montado en `/media`).

Entregable:
- Subida: campos de imagen y miniatura (más `altText`/`credit` opcionales, ancho/alto si el cliente los manda o detectados de la cabecera), WebP, JPEG, PNG o AVIF ≤ 5 MB cada una (`@fo/shared/limits`, `@fo/shared/media`), comprobando **magic bytes**; MIME fuera de lista, SVG o bytes que no coinciden → 415 `UNSUPPORTED_MEDIA_TYPE`; > 5 MB → 413 `PAYLOAD_TOO_LARGE` (sin leer todo a memoria si se puede evitar). Claves `media/AAAA/MM/<uuid>.<ext>` y `…_thumb.<ext>` generadas por el servidor (nunca del nombre del cliente).\n- Si falla la escritura en BD tras subir a R2, se borran los objetos de R2.\n- `GET /media/*`: objeto de R2 con su `Content-Type`, `ETag` y `Cache-Control: public, max-age=31536000, immutable`; 404 con envelope si no existe. **Ojo:** el middleware `noStore` de T04 solo cubre `/api/*`.\n- `usage` (S-9, ADR-0022): consultas de **solo lectura** en el repositorio de media sobre las tablas que referencian medios — portada de nota, cuerpo de nota (`content_json` LIKE `%"mediaId":"<id>"%`, formato fijado por T03), fotos y portada de álbum, y hero/about/OG de `site_settings` — sin importar servicios ni repositorios de otros módulos.\n- `DELETE` (A): con usos → 409 `MEDIA_IN_USE` con `details` = usos; sin usos → borra fila y objetos R2, 204.\n- Bitácora: `create`, `update`, `delete` sobre `media`.\n- `getMediaByIds` de T04 **sin cambiar su firma**.

Criterios observables (CA-11): subida con magic bytes; 415 por MIME fuera de lista, SVG o bytes que no coinciden; 413 por más de 5 MB; claves generadas por el servidor; limpieza de R2 si falla la BD (simúlalo); `GET /media/*` con `immutable` o 404; biblioteca paginada y con búsqueda; `PATCH` edita `altText` y `credit`; `usage` lista portadas, cuerpos de notas, fotos y portadas de álbum, hero/about/OG; `DELETE` (admin) → 409 con usos o 204 borrando R2. Los bytes de prueba se generan **en el test** (cabeceras mínimas), sin binarios en el repo.

**Reglas comunes de módulo (todas obligatorias):**
- Capas `routes → service → repository → db` (constitución II.3). Las rutas solo validan con `validator()` de `src/http/validator.ts` (Zod en **toda** entrada: params, query y body; esquemas en `packages/shared/src/schemas/media.ts`) y llaman al servicio. Los servicios reciben `deps` y `actor` por parámetro, lanzan `AppError` con los códigos de `@fo/shared/errors` y registran la bitácora con `record` de `modules/audit/service.ts` (la escritura de bitácora va en la misma operación). Ningún módulo importa el repositorio ni el servicio interno de otro, salvo `getMediaByIds` del **servicio** de media para medios. Para datos de solo lectura de otras tablas (p. ej. `user` para `UserSummary` o `category`), tu repositorio puede consultar esas tablas de `@fo/db` directamente, **solo lectura** (mismo patrón que ADR-0022 y T06); nunca escribas en tablas de otro módulo.
- `requireRole` (de `src/auth/`, T05) en **cada** ruta según la tabla *Contrato HTTP* de la spec (`E+` = `requireRole('editor')`, `A` = `requireRole('admin')`). Llena tu `modules/media/routes.ts` **encadenando** las rutas en la expresión que devuelve el router (así `AppType` las infiere); **no** edites `app.ts`.
- Prueba de permisos obligatoria (constitución IV.2) para **cada** endpoint: sin sesión (401), editor (403 si es `A`; 2xx si es `E+`) y admin (2xx), con los helpers de `test/helpers/auth.ts` (T05: `asAnon`, `asEditor`, `asAdmin`, `asAdminWithout2FA`) y `test/helpers/{db,request}.ts` (T04). Lee la cabecera de `test/helpers/auth.ts` para su uso.
- Respuestas JSON con fechas ISO 8601 UTC (`isoDate`) e IDs UUID v7 (`@fo/shared/ids`); paginación con `@fo/shared/pagination` (`pageSize` ≤ 50); errores con el envelope. Concurrencia `updatedAt` → 409 `EDIT_CONFLICT` donde la spec lo pide.
- TypeScript estricto sin `any`. Mensajes de error en español, mostrables.
- `docs/api/media.md`: cada endpoint con método, ruta, rol, cuerpo/query, respuesta de ejemplo y errores posibles (T16 comprobará que todas las rutas de `AppType` aparecen en `docs/api/*.md` y que cada código de error usado está en el catálogo).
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
- Al terminar o bloquearte: `hc send t1y "T09 implementer <estado>: specs/001-api-mvp/checkpoints/T09.md"`.
