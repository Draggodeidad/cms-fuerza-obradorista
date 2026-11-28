# Encargo T03 — implementer

- Feature: 001-api-mvp
- ID: T03
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `0cce45fd68c6ac958543f908fc8c173a56dba0e0`
- Rama: `feat/001-t03-content`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T03`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T03 — Contenido enriquecido y embeds**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, `PROYECTO.md` §5.3, §5.4 y §14, `docs/api/README.md` (convenciones de T02)
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T03):
  - `packages/shared/src/content/**`
  - `packages/shared/test/content*.test.ts`
  - `packages/server/src/content/**`
  - `packages/server/test/content/**`
  - `docs/api/content.md`
  - `specs/001-api-mvp/checkpoints/T03.md`
- Criterios de aceptación: **CA-4** de la spec; S-10; ADR-0018, ADR-0019, ADR-0020.
- Pruebas esperadas:
  - `pnpm --filter @fo/shared test && pnpm --filter @fo/server test -- content` → verde
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T03.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T03** de `specs/001-api-mvp/tasks.md` (plan §Servidor, *Contenido (T03)*, y decisión P-6).

Entregable:
- `packages/shared/src/content/` (p. ej. `schema.ts`, `embeds.ts`): esquema Zod **estricto** (objetos `.strict()`, sin atributos extra) del documento Tiptap de lista cerrada: `doc`, `paragraph`, `heading` (`level` 2|3), marcas `bold`, `italic`, `underline`, `link` (`href` solo `https:`, `http:` o `mailto:`), `bulletList`, `orderedList`, `listItem`, `blockquote`, `horizontalRule`, `image` `{ attrs: { mediaId, caption? } }`, `embed` `{ attrs: { provider, id, url } }`, `text` y `hardBreak`. Límites de profundidad y tamaño (usa o añade constantes en tu zona; `limits.ts` es de T02, solo lectura). `collectMediaIds(doc)`.
- `parseEmbedUrl(url)` para YouTube, X, Facebook, Instagram y TikTok → `{ provider, id, url }` o error con el mensaje exacto **"Esta URL no es de una plataforma permitida"**. Facebook según S-10 (solo `/posts/`, `/videos/`, `/reel/`, `watch?v=`, `permalink.php?story_fbid=`; se rechazan `fb.watch` y `vm.tiktok.com`). El esquema del nodo `embed` debe validar que `provider`/`id`/`url` sean coherentes con `parseEmbedUrl`. Usa los proveedores de `@fo/shared/enums` (T02).
- `packages/server/src/content/render.ts` (+ `embeds-html.ts` si lo separas): `renderContent(doc, { resolveMedia })` → HTML escrito a mano sobre la lista cerrada (sin DOM ni `@tiptap/html`), con escape de texto y atributos. Imágenes con `width`/`height`/`alt`/`srcset` (400w y 1920w) desde el resolver (que recibe por parámetro, devuelve datos tipo `MediaItem` de `@fo/shared/dto`); `caption` como `<figcaption>`. Embeds como **fachada**: enlace a la publicación original + botón con `data-provider`/`data-id`; miniatura `i.ytimg.com` para YouTube; **sin `<script>` ni `<iframe>`**. Enlaces externos con `rel` seguro.
- `docs/api/content.md` con el contrato del documento y ejemplos JSON → HTML.

Contrato que fijas para otras tareas: el nodo imagen serializado debe contener literalmente `"mediaId":"<id>"` (S-9: T09 lo busca en `content_json` con LIKE). Notas (T10) y ajustes (T14) usarán `renderContent` + `getMediaByIds`.

Criterios observables (CA-4): solo nodos y marcas de la lista cerrada; rechaza HTML, nodos desconocidos, atributos extra y enlaces que no sean `https:`/`http:`/`mailto:` (incluido `javascript:`); el render escapa todo el texto (prueba con el texto `<script>`); embeds de las 5 plataformas reconocidos (una URL válida y una inválida por plataforma) y URL ajena rechazada con el mensaje exacto; HTML del embed sin `<script>` ni `<iframe>`.

Las pruebas de `packages/shared` corren en Node; las de `packages/server/test/content/**` con el pool de Workers ya configurado (no edites `vitest.config.ts` ni `wrangler.test.jsonc`).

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
- Al terminar o bloquearte: `hc send t1y "T03 implementer <estado>: specs/001-api-mvp/checkpoints/T03.md"`.
