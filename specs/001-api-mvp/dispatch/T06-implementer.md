# Encargo T06 — implementer

- Feature: 001-api-mvp
- ID: T06
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `35b6795fba87a864437209c29de36ac2cbc9a86d`
- Rama: `feat/001-t06-public-read`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T06`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T06 — Servicios de lectura pública**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, spec §Contrato de lectura pública, `PROYECTO.md` §4, §7.2 y §15.1, `packages/shared/src/{dto,media,enums,pagination}.ts`, `packages/server/src/{env.ts,http/**}` y `modules/media/service.ts` (`getMediaByIds`, T04); ADR-0009, ADR-0025
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T06):
  - `packages/server/src/modules/{posts,albums,settings,social}/public-{service,repository}.ts`
  - `packages/server/src/public/**`
  - `packages/shared/src/schemas/public.ts`
  - `packages/server/test/public/**`
  - `docs/api/public.md`
  - `specs/001-api-mvp/checkpoints/T06.md`
- Criterios de aceptación: **CA-8** de la spec; ADR-0009, ADR-0025.
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- public` → verde
  - `pnpm --filter @fo/server test` → verde
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T06.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T06** de `specs/001-api-mvp/tasks.md` (plan §Servidor *Lectura pública (T06)*, P-8).

Entregable (sin HTTP; los usarán los `load` de SvelteKit):
- Funciones de la spec §Contrato de lectura pública: `getHome()` (ajustes, destacada más reciente, 6 notas recientes, últimos álbumes y redes visibles; D-A7), `listPublishedPosts({ page, categorySlug? })` (páginas de 12), `getPostBySlug(slug)` → `{ kind: "post", post, related }` · `{ kind: "redirect", slug }` (slug anterior en `post_slug_redirect` → 301) · `null`, `listPublishedAlbums({ page })`, `getAlbumBySlug(slug)` (fotos ordenadas o `null`), `getSiteSettings()`, `getPrivacyNotice()`, `listVisibleSocialLinks()` (en orden), `listSitemapEntries()` (URLs públicas con `lastmod`) y `listRssItems()`.
- DTOs públicos en `packages/shared/src/schemas/public.ts` (Zod + tipos): **sin** `content_json` ni IDs de autor; con URLs de medios vía `mediaUrl` (`@fo/shared/media`, `MEDIA_BASE_URL`); fechas ISO (`isoDate`). Relacionadas = misma categoría, publicadas, excluyendo la actual, máx. 3. Orden por `published_at DESC`.
- Cada módulo tiene sus `public-{service,repository}.ts` que **solo** consultan `status = 'published'` (y redes `visible`). Para medios usa `getMediaByIds` del servicio de media (no su repositorio: regla de capas). Ningún módulo importa el repositorio de otro.
- `src/public/index.ts`: `createPublicReader(deps)` que compone el lector (deps por parámetro, sin estado global). Ajustes y redes se leen a través de una interfaz `ReadCache` inyectada cuya implementación inicial **no** cachea (ADR-0009, ADR-0025).
- `docs/api/public.md` con firmas, DTOs y ejemplos.
- Pruebas en `test/public/**` con fixtures en la D1 de prueba (helpers de T04 en `test/helpers/db.ts`; si necesitas fixtures propias, créalas en `test/public/`), que incluyan **borradores y archivados**, que nunca aparecen.

Criterios observables (CA-8): solo contenido publicado (borradores y archivados → `null`/ausentes); slug anterior → `{kind:"redirect"}`; páginas de 12 filtradas por categoría; home con la destacada más reciente y las 6 recientes; álbumes con fotos ordenadas; redes visibles en orden; sitemap y RSS solo con lo publicado.

T05 trabaja en paralelo en `src/auth/**`, `src/app.ts`, `test/helpers/auth.ts` y `test/auth/**`: no los toques. No necesitas autenticación.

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
- Al terminar o bloquearte: `hc send t1y "T06 implementer <estado>: specs/001-api-mvp/checkpoints/T06.md"`.
