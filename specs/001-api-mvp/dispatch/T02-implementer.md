# Encargo T02 — implementer

- Feature: 001-api-mvp
- ID: T02
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `f626b8b2b1ae8887dc91336ce269396d2726a6e7`
- Rama: `feat/001-t02-contracts`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T02`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T02 — Contratos base de la API**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, `database.sql` (listas de los `CHECK`), `PROYECTO.md` §10.2
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T02):
  - `packages/shared/src/{errors,pagination,enums,ids,slug,media,dto,auth,limits}.ts`
  - `packages/shared/test/**` (excepto `content*`)
  - `docs/api/README.md`
  - `specs/001-api-mvp/checkpoints/T02.md`
- Criterios de aceptación: **CA-3** de la spec; S-5, S-8, S-11; ADR-0008, ADR-0016, ADR-0017.
- Pruebas esperadas:
  - `pnpm --filter @fo/shared test` → verde
  - `pnpm typecheck && pnpm lint` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T02.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T02** de `specs/001-api-mvp/tasks.md` (spec §Convenciones; plan §Paquetes).

Entregable:
- `errors.ts`: envelope `{ error: { code, message, details? } }`, `ErrorCode` y mapa código → HTTP con **todos** los códigos de la spec (`VALIDATION_ERROR` 400, `PUBLISH_REQUIREMENTS` 400, `UNAUTHENTICATED` 401, `FORBIDDEN` 403, `TWO_FACTOR_REQUIRED` 403, `PASSWORD_CHANGE_REQUIRED` 403, `SELF_ACTION_FORBIDDEN` 403, `NOT_FOUND` 404, `CONFLICT` 409, `SLUG_TAKEN` 409, `EDIT_CONFLICT` 409, `INVALID_TRANSITION` 409, `MEDIA_IN_USE` 409, `LAST_ADMIN` 409, `PAYLOAD_TOO_LARGE` 413, `UNSUPPORTED_MEDIA_TYPE` 415, `RATE_LIMITED` 429, `INTERNAL_ERROR` 500) y mensajes por defecto en español, mostrables.
- `pagination.ts`: esquema Zod de query (`page` ≥ 1 por defecto 1, `pageSize` 1–50 por defecto 20, coerción desde string) y tipo/esquema de respuesta genérica `{ items, page, pageSize, total }`.
- `enums.ts`: roles, estados de nota y álbum, plataformas sociales, acciones y entidades de bitácora y proveedores de embed (YouTube, X, Facebook, Instagram, TikTok), **iguales** a los `CHECK` de `database.sql`.
- `ids.ts` (UUID v7 con `uuidv7`, ya instalado), `slug.ts` (`slugify`), `media.ts` (`mediaUrl(key, baseUrl)` y MIME permitidos: WebP, JPEG, PNG, AVIF; sin SVG).
- `dto.ts`: `MediaItem`, `UserSummary` e `isoDate` (fechas ISO 8601 UTC con milisegundos, S-5).
- `auth.ts`: `AuthUser` (`id`, `email`, `name`, `role`, `twoFactorEnabled`, `mustChangePassword`).
- `limits.ts`: tamaños y ventanas (S-11: 5 MB por archivo; login 5 intentos por minuto por IP; `pageSize` máx. 50; profundidad/tamaño de contenido si aplica).
- `docs/api/README.md`: convenciones con ejemplos de error, paginación, concurrencia (`updatedAt` → 409 `EDIT_CONFLICT`), cabeceras y uso del cliente `hc` (ADR-0016) y la excepción de `/api/auth/*` (ADR-0017).

Criterios observables (CA-3): exports de envelope, catálogo con HTTP, paginación, enums, `slugify` ("Asamblea en Tabasco" → `asamblea-en-tabasco`), UUID v7, `mediaUrl` y DTOs, con pruebas unitarias. Una prueba compara los enums con una **copia literal** de las listas de los `CHECK` de `database.sql`. `slugify` cubre acentos, ñ, signos, espacios dobles y cadena vacía.

No edites `packages/shared/src/index.ts` ni `package.json`: los consumidores importan por subruta (`@fo/shared/errors`, etc.). T03 creará `packages/shared/src/content/**` en paralelo más tarde; no lo toques.

## Instrucciones adicionales del coordinador
- T00 ya creó el lockfile: corre `pnpm install --frozen-lockfile` al empezar (store de pnpm compartido).
- **No edites** `package.json` (raíz ni de paquetes), `pnpm-lock.yaml`, `pnpm-workspace.yaml` ni configs fuera de tu alcance (`tsconfig*`, `eslint.config.*`, `wrangler*.jsonc`, `apps/web/**`, `scripts/check-architecture.mjs`…). Si los necesitas, marca bloqueo en tu checkpoint y avisa; el coordinador decide.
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
- Al terminar o bloquearte: `hc send t1y "T02 implementer <estado>: specs/001-api-mvp/checkpoints/T02.md"`.
