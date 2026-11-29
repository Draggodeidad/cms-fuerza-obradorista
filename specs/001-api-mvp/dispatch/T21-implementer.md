# Encargo T21 — implementer

- Feature: 001-api-mvp
- ID: T21
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `1071609`
- Rama: `feat/001-t21-rerender`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T21`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T21 — Re-render explícito tras cambiar el alt (opción C con botón)**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, `docs/adr/0018-*.md`, `docs/adr/0022-*.md`, `docs/adr/0024-*.md`, `PROYECTO.md` §9.3, `plan.md` §Seguimiento 2026-11-28 → **T21: aviso de HTML pendiente y re-render explícito (CA-20, S-14)** y *Pruebas previstas por criterio*, `specs/001-api-mvp/checkpoints/T20f-review.md` (H1), el código integrado de `packages/server/src/modules/{media,posts,settings,content,audit}/**` y las pruebas `packages/server/test/{audit-atomic,hardening}/**` como patrón
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T21):
  - `packages/server/src/modules/media/{service,repository,routes}.ts`
  - `packages/server/src/modules/posts/{service,repository,routes}.ts`
  - `packages/server/src/modules/settings/{service,repository,routes}.ts`
  - `packages/shared/src/schemas/{media,posts,settings}.ts`, `packages/shared/src/errors.ts`
  - `packages/shared/test/**` (solo las pruebas relacionadas)
  - `packages/server/test/rerender/**` (nuevo)
  - `packages/server/test/media/media.test.ts`
  - `packages/server/test/hardening/{routes.ts,permissions-matrix.test.ts,audit-coverage.test.ts,contracts.test.ts}`
  - `packages/server/test/core/app-type.test.ts`
  - `docs/api/{media,posts,settings,content,README}.md`
  - `specs/001-api-mvp/checkpoints/T21.md`
- Criterios de aceptación: **CA-20** y **S-14**, más los criterios de la tarjeta T21 (incluido el H1 que arrastra de T20f).
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- rerender` → verde
  - `pnpm --filter @fo/server test -- media` → verde
  - `pnpm --filter @fo/server test -- hardening` → verde
  - `pnpm --filter @fo/shared test` → verde
  - `pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T21.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T21** siguiendo el diseño de `plan.md` §T21 al pie de la letra (CA-20, S-14). Resumen:

1. **`staleContentForMedia(deps, mediaId)`** en `media/repository.ts`: solo lectura; notas `status='published'` con `instr(content_json, '"mediaId":"<uuid>"') > 0` (parámetro, ID completo) y la fila de ajustes `id=1` (about/privacy). Nada de portadas, álbumes, hero ni OG. Una entrada por documento, orden estable por tipo/ID, tipos `post_content` | `settings_about_content` | `settings_privacy_content` con `{type,id,title}`.
2. **PATCH de medios**: responde el `MediaItem` en la raíz más `staleContent` **siempre presente** (tipo compartido, p. ej. `MediaPatchResult`). Solo se llena si `altText` viene y difiere del valor que la escritura real reemplazó (el CAS interno de T20d); crédito solo, alt idéntico o sin usos → `[]`. La consulta va después del batch exitoso.
3. **`POST /api/admin/posts/rerender` (E+)**: ruta literal antes de las parametrizadas; Zod estricto `{ids}` (1–50 UUID sin duplicados). `rerenderPosts`: ausente o no publicada → `skipped` sin escribir; render con `collectMediaIds` + `getMediaByIds` del **servicio** de medios y el render existente (sin otro render, sin HTML del cliente); UPDATE solo de HTML, `updatedBy` y `updatedAt` monótono, con guarda ID + versión + publicada; un `db.batch` por nota con `auditInsert(... { onlyIfChanged: true })`, acción `update`, `metadata.change = "content_rerendered"`. Cero filas → releer solo para clasificar: `skipped` o un reintento; si vuelve a perder → 409 `EDIT_CONFLICT`, sin auditoría del perdedor. Respuesta `{updated:[{id,updatedAt}],skipped:[id]}` en orden de entrada. La atomicidad es **por nota**: documéntalo.
4. **`POST /api/admin/settings/rerender` (A)**: cuerpo `{}` estricto; normaliza con `readContent`, renderiza ambos documentos, CAS con la versión leída, un batch con auditoría `update site_settings` (`entityId: "1"`, `metadata.change = "content_rerendered"`). Devuelve `SiteSettingsDetail`; cero filas → 409 sin auditoría; sin fila → 404.
5. **Texto nuevo de `EDIT_CONFLICT`** en `packages/shared/src/errors.ts`: «Este contenido cambió por otra persona o por una actualización automática. Recarga antes de guardar.» Prueba que una nota y los ajustes abiertos antes del re-render rechazan el PATCH/PUT con la versión vieja y este mensaje.
6. **Endurecimiento**: filas en la matriz de T16 (`hardening/routes.ts`, `permissions-matrix.test.ts`): posts 401 sin sesión, 200 editor/admin; settings 401 / 403 editor / 200 admin; admin sin 2FA → 403 en ambos; cuerpos vacíos según el plan. Flujos exitosos en `audit-coverage.test.ts` (y el inventario de CA-19 debe incluir las dos mutaciones nuevas con su caso de rollback por trigger en `test/rerender/**`: 500, snapshot D1 igual, sin evento). Inferencia `hc<AppType>` en `test/core/app-type.test.ts`. Contratos en `contracts.test.ts` si aplica.
7. **H1 de T20f**: en `audit-coverage.test.ts`, `rollbackCases` no debe contar casos bajo `describe.skip`/`.only`/`.todo`/`skipIf`/`runIf` (ancestro o el propio `it`); añade una contraprueba permanente con una fuente sintética que lo demuestre.
8. **Documentación** `docs/api/{media,posts,settings,content,README}.md` según el plan.

Reglas: `media` **no** importa `posts` ni `settings` (lo comprueba `pnpm lint`/check-architecture); no edites `content/render.ts` ni los `public-*`; sin re-render en lecturas ni en segundo plano; sin `record`/`waitUntil` en los servicios nuevos; tipos reales de Drizzle sin `any`. Si el alcance no basta (p. ej. hace falta tocar `content/**` o `app.ts`), **detente** y marca bloqueo con la razón.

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
- Al terminar o bloquearte: `hc send t1y "T21 implementer <estado>: specs/001-api-mvp/checkpoints/T21.md"`.
