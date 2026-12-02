# Encargo T06 — implementer

- Feature: 004-frontend-mvp
- ID: T06 (Shell público, SEO, 404 y error)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `BASE_PENDIENTE`
- Rama: `feat/004-t06-public-shell`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T06`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T06 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/**`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (S-07, S-08 y las filas C-12, C-26 y C-28 de §2; secciones normativas de SEO, Open Graph e imágenes), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/routes/+error.svelte`
  - `apps/web/src/routes/+page.svelte` (se borra)
  - `apps/web/src/routes/(public)/+layout.server.ts`
  - `apps/web/src/routes/(public)/+layout.svelte`
  - `apps/web/src/routes/(public)/**` (provisional)
  - `apps/web/src/lib/server/public-reader.ts`
  - `apps/web/src/lib/components/public/layout/**`
  - `apps/web/src/lib/components/public/seo/**`
  - `apps/web/src/lib/components/public/media/**`
  - `apps/web/src/lib/components/public/pagination/**`
  - `apps/web/src/lib/components/public/cards/**`
  - `packages/shared/src/ui-text/public.ts`
  - `scripts/dev-headers.test.mjs`
  - `apps/web/e2e/t06-*.e2e.ts`
  - `apps/web/e2e/shots/t06.shots.ts`
  - `apps/web/src/routes/dev/ui/sections/t06-*.svelte`
  - `specs/004-frontend-mvp/evidence/T06/**`
  - `specs/004-frontend-mvp/checkpoints/T06.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T06`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T06 pnpm --filter @fo/web test:e2e t06- && scripts/frontend/screenshots.sh T06 && scripts/frontend/screenshots.sh T06 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T06.md`
  - `FO_TASK=T06 pnpm --filter @fo/web test:e2e` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T06.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T06 — Shell público, SEO, 404 y error
- **Objetivo:** el marco editorial del sitio, sin JavaScript de cliente.
- **Rama:** `feat/004-t06-public-shell` · **Tanda:** 3 · **Tamaño:** L · **Puerto:** 5206 (`preview` 5406)
- **Depende de:** T03, T04
- **Inventario:** S-07, S-08, C-12, C-26, C-28
- **Criterios:** CA-22, CA-23, CA-33, CA-49, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/+error.svelte`, `apps/web/src/routes/+page.svelte` (se borra), `apps/web/src/routes/(public)/+layout.server.ts`, `apps/web/src/routes/(public)/+layout.svelte`, `apps/web/src/routes/(public)/**` (provisional), `apps/web/src/lib/server/public-reader.ts`, `apps/web/src/lib/components/public/layout/**`, `apps/web/src/lib/components/public/seo/**`, `apps/web/src/lib/components/public/media/**`, `apps/web/src/lib/components/public/pagination/**`, `apps/web/src/lib/components/public/cards/**`, `packages/shared/src/ui-text/public.ts`, `scripts/dev-headers.test.mjs`.
- **Entregable:**
  - `getReader(event)` (plan §Datos).
  - Encabezado (doble regla, menú móvil con `<details>`), pie `primary-deep`, logotipo compuesto (S-49), «Saltar al contenido».
  - Helpers de metadatos, OG, Twitter Card, canonical y JSON-LD (S-27, S-28, S-34) con pruebas; escape seguro del JSON-LD.
  - Imagen responsiva, paginación pública, `card-news` y `card-album`.
  - 404 y error, con versión mínima si falla la BD.
  - `dev-headers.test.mjs` usa una ruta HTML que no depende de D1.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** encabezado y pie, menú móvil abierto, 404, 404 mínimo, error 5xx, tarjetas en `/dev/ui#t06`.
- **Verificación:** VB con `t06`/`T06`.
- **Riesgos:** CPU del SSR; `csr = false` en páginas de error; `noindex` intacto.

## Criterios de aceptación (texto de spec.md)

- **CA-22 (S-07 · T06)** — 404 con la marca y enlaces; versión mínima si fallan los servicios. · Verificación: VB con `t06`.
- **CA-23 (S-08 · T06)** — Error 5xx genérico sin BD ni detalles técnicos, con `x-request-id` opcional. · Verificación: VB con `t06`.
- **CA-33 (C-12, C-26, C-28 · T06)** — Shell público sin JS de cliente: encabezado con menú móvil, pie, metadatos por defecto, helpers de SEO/OG/JSON-LD, imagen responsiva y paginación. · Verificación: VB con `t06`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-49** — JS público: 0 KB de cliente en S-01, S-02, S-04, S-06, S-07 y S-08; ≤ 60 KB gzip en S-03 y S-05; nada de Tiptap, Zod, Better Auth ni `components/admin`. · `node scripts/frontend/bundle-budget.mjs`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- Sin JavaScript de cliente en lo público (`csr = false`): menú móvil con `<details>`, nada de `onclick`. Prueba que `/`, la 404 y el error no cargan scripts (como `t03-csp.e2e.ts`) y sin violaciones de CSP.
- `getReader(event)` según plan §Datos: lectura pública por servicios (`createPublicReader`, ADR-0025) con `env` y BD por petición (constitución II.4, ADR-0035); nada a nivel de módulo. Mide y anota en el checkpoint la CPU del SSR del layout (ADR-0034).
- Metadatos: OG, Twitter Card, canonical y JSON-LD con pruebas. El JSON-LD se escapa (`<`, `>`, `&`, U+2028/U+2029) y se prueba con un título hostil. `og:image` es la portada completa, sin recorte (decisión del usuario). `noindex` y `X-Robots-Tag` no cambian.
- 404 y error con versión mínima que no depende de la BD (simula su fallo en la prueba). El error no muestra detalles técnicos, solo el request-id (ADR-0026, ADR-0027).
- `dev-headers.test.mjs` usa una ruta HTML sin D1; `pnpm test:deploy` sigue en verde.
- Tarjetas e imagen responsiva con `lib/media` de T02 (`srcset` 400w/1920w), proporción reservada, `alt` del medio, título largo y sin imagen.
- Reutiliza `ui/**` (T01), `admin/base/**` (T04) y lo de T03 sin modificarlos. Textos en el módulo `ui-text` de la tarea; los de demostración, en una exportación aparte que solo importa la sección de `/dev/ui`. Ningún texto de UI en el componente.
- Sin desborde horizontal a 375 (`scrollWidth` ≤ `clientWidth`, con prueba); objetivos ≥ 44 px medidos con desplazamiento; separación `gap-*` entre contenido y botones; nada que aparezca (carga, error) desplaza lo que el usuario está tocando; estados de error con icono.
- Puerto 5206 (preview 5406) con `scripts/frontend/dev.sh T06`; ciérralo al terminar. Capturas con `captureShot`. **Mira cada captura** en 375 y 1280 antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos.** Avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas; `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**` y el resto de `packages/shared/**`. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T06 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T06.md"`.
