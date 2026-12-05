# Encargo T32 — implementer

- Feature: 004-frontend-mvp
- ID: T32 (S-04 Listado de álbumes)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `189e959`
- Rama: `feat/004-t32-public-albums`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T32`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Árbol de rutas, §Datos por superficie, §CSP y cabeceras, §Catálogo de componentes, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T32 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/frontend/inventario-pantallas.md` (S-04 completa, §4 y §5), `packages/server/src/public/index.ts` (`listPublishedAlbums`), `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/routes/(public)/galeria/+page.*`
  - `apps/web/src/lib/components/public/albums/**`
  - `packages/shared/src/ui-text/public-albums.ts`
  - `apps/web/e2e/t32-*.e2e.ts`
  - `apps/web/e2e/shots/t32.shots.ts`
  - `specs/004-frontend-mvp/evidence/T32/**`
  - `specs/004-frontend-mvp/checkpoints/T32.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T32`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T32 pnpm --filter @fo/web test:e2e t32- && scripts/frontend/screenshots.sh T32 && scripts/frontend/screenshots.sh T32 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T32.md`
  - `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh && node scripts/frontend/bundle-budget.mjs`, una vez al final, sin otros builds tuyos en paralelo
  - **Ritmo de cuota (2026-12-04):** no corras la suite E2E completa ni Lighthouse (los corre el coordinador). Filtra las salidas (`| tail -n 40` o `grep -E 'passed|failed|✘'`).
  - **Lecciones de T30 (2026-12-04):** en las aserciones de URL absolutas usa el origen real (`new URL('/galeria?pagina=2', response.url()).href`), nunca un puerto fijo: la raíz sirve en 5200. Controles y botones del sitio público en `rounded-md` (`DESIGN.md` §Shapes; `full` solo badges y avatares).
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T32.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T32 — S-04 Listado de álbumes
- **Objetivo:** ver los álbumes publicados.
- **Rama:** `feat/004-t32-public-albums` · **Tanda:** 4 · **Tamaño:** S · **Puerto:** 5232 (`preview` 5432)
- **Depende de:** T06
- **Inventario:** S-04
- **Criterios:** CA-19, CA-50, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/(public)/galeria/+page.*`, `apps/web/src/lib/components/public/albums/**`, `packages/shared/src/ui-text/public-albums.ts`.
- **Entregable:**
  - Rejilla, fecha y lugar, paginación, vacío y 404.
- **Skills:** Taste Skill e Impeccable · Emil Kowalski solo si la tarea agrega interacción o movimiento. Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con datos, página 2, vacío.
- **Verificación:** VB con `t32`/`T32`.
- **Riesgos:** `eventDate` nulo y zona horaria.

## Criterios de aceptación (texto de spec.md)

- **CA-19 (S-04 · T32)** — `/galeria?pagina`: 12 por página, fecha y lugar, vacío, 404 en página inválida o fuera de rango. · Verificación: VB con `t32`.
- **CA-50** — Open Graph, Twitter Card, canonical y JSON-LD correctos en S-01…S-06. · `pnpm --filter @fo/web test:e2e --grep @seo`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.

Supuestos de la spec que aplican:

| S-29 | Slug o página inválidos o fuera de rango → 404. La página 1 vacía no es 404. | 11 | T30–T33 |
| S-36 | `eventDate`: se guarda la medianoche de Ciudad de México en UTC y se muestra solo la fecha, siempre en esa zona. | 13 | T02, T22, T23, T32, T33 |

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- **Datos (plan §Datos por superficie):** `+page.server.ts` con `getReader(event)` de `$lib/server/public-reader.ts`; sin `fetch` ni `hc`. `ZodError` o `null` → `error(404)`; slug viejo → `redirect(301)`; página fuera de rango o parámetro inválido → 404 real (S-29). El layout `(public)` ya carga `settings` y `socialLinks`; no los vuelvas a pedir.
- **JS (CA-49, S-45):** `export const csr = false` donde no haya interacción; presupuesto por ruta en `node scripts/frontend/bundle-budget.mjs` (0 KB en S-01, S-02, S-04, S-06; ≤ 60 KB gzip en S-03 y S-05; nada de Tiptap, Zod, Better Auth ni `components/admin`).
- **Reutiliza sin modificar** lo de T06 y T07: `public/layout/**`, `public/cards/**`, `public/media/responsive-image.svelte`, `public/pagination/pagination.svelte`, `public/seo/seo.svelte` + `metadata.ts`, `$lib/content/article-view.svelte` (T07), `$lib/format`, `ui-text` comunes. Si algo compartido no alcanza, es un **bloqueo**, no una edición.
- **SEO (CA-50):** título, descripción, canonical, Open Graph, Twitter Card y JSON-LD con `seo.svelte`/`metadata.ts`; E2E etiquetadas `@seo` que lean el HTML del servidor. Las pruebas de estado HTTP llevan `@estado-http` y comprueban el código real con `request`/`page.request`, no solo el texto.
- **Diseño:** `DESIGN.md` (público editorial; un solo `display` por pantalla, ancho de lectura, tokens). Sin desborde a 375 (prueba `scrollWidth` ≤ `clientWidth`), objetivos ≥ 44 px, foco visible, `prefers-reduced-motion` (`@movimiento` si hay movimiento), axe (`@axe`) en cada estado.
- **E2E:** servidor real con la semilla (`dev-env.sh`); para estados que la semilla no tiene (vacío, sin imagen, error), usa rutas o parámetros de desarrollo **solo dentro de tu alcance** y protegidos con `import.meta.env.DEV` como hizo T06 (`__t06_no_db`), o datos propios creados por la API de admin con las sesiones `e2e/.auth/*.json` y borrados al terminar. No dejes datos de la semilla modificados. `{ timeout: 30_000 }` tras cada navegación; localizadores acotados a su región, sin `.first()`/`.last()` de orden.
- **Contrato (S-04):** `/galeria?pagina`; 12 por página con `card-album` (T06) y `pagination` (T06). Fecha del evento con `$lib/format` en America/Mexico_City (S-36; `eventDate` nulo → sin fecha, sin hueco) y lugar si existe.
- `pagina` inválida o fuera de rango → **404 real**; la página 1 vacía muestra «Aún no hay álbumes publicados.» con 200 (S-29).
- Rejilla de 1 columna (o 2 compactas) a 375; **0 KB de JS** (`csr = false`). `@seo` (canonical con la página) y `@estado-http`.
- Textos en el módulo `ui-text` de la tarea. Ningún texto de UI en los componentes.
- Puerto 5232 (preview 5432) con `scripts/frontend/dev.sh T32`; ciérralo al terminar. Capturas con `captureShot` de todos los estados de **Evidencia** en 375 y 1280. **Mira cada captura** antes de entregar (imágenes cargadas antes de capturar).
- **Trabaja por bloques con commit y no pares entre ellos.** **No envíes avisos intermedios:** avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas (heredoc entre comillas, `<<'EOF'`); `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**`, el resto de `packages/shared/**` y los componentes de otras tareas. Un hueco de la API o del lector público es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T32 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T32.md"`.
