# Encargo T31 — implementer

- Feature: 004-frontend-mvp
- ID: T31 (S-03 Detalle de nota)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `830e1c8`
- Rama: `feat/004-t31-public-post`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T31`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Árbol de rutas, §Datos por superficie, §CSP y cabeceras, §Catálogo de componentes, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T31 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/frontend/inventario-pantallas.md` (S-03 completa, §4 y §5), `packages/server/src/public/index.ts` (`getPostBySlug`), `packages/server/src/content/render.ts` (fachadas), `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/routes/(public)/notas/[slug]/**`
  - `apps/web/src/lib/components/public/post/**`
  - `packages/shared/src/ui-text/public-post.ts`
  - `apps/web/e2e/t31-*.e2e.ts`
  - `apps/web/e2e/shots/t31.shots.ts`
  - `specs/004-frontend-mvp/evidence/T31/**`
  - `specs/004-frontend-mvp/checkpoints/T31.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T31`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T31 pnpm --filter @fo/web test:e2e t31- && scripts/frontend/screenshots.sh T31 && scripts/frontend/screenshots.sh T31 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T31.md`
  - `FO_TASK=T31 pnpm --filter @fo/web test:e2e --workers=2` (suite completa, una vez al final; 2 workers porque la máquina la comparten otros workers) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh && node scripts/frontend/bundle-budget.mjs` · `scripts/frontend/lighthouse.sh T31 /notas/<slug de la semilla>` (CA-47/CA-48)
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T31.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T31 — S-03 Detalle de nota
- **Objetivo:** leer y compartir una nota.
- **Rama:** `feat/004-t31-public-post` · **Tanda:** 4 · **Tamaño:** M · **Puerto:** 5231 (`preview` 5431)
- **Depende de:** T06, T07
- **Inventario:** S-03
- **Criterios:** CA-18, CA-48, CA-49, CA-50, CA-51, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/(public)/notas/[slug]/**`, `apps/web/src/lib/components/public/post/**`, `packages/shared/src/ui-text/public-post.ts`.
- **Entregable:**
  - Lectura, compartir, relacionadas, fachadas, OG y JSON-LD `NewsArticle`, 301 y 404.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** nota completa, sin portada, título largo, embeds, compartir en móvil, copiado, sin relacionadas, 404.
- **Verificación:** VB con `t31`/`T31`.
- **Riesgos:** Presupuesto de JS; `</script>` en el JSON-LD; `navigator.share`.

## Criterios de aceptación (texto de spec.md)

- **CA-18 (S-03 · T31)** — Detalle: `contentHtml` tal cual, 301 por slug viejo, 404 si `null` o slug inválido, compartir (WhatsApp, Facebook, X, copiar; `navigator.share` si existe), relacionadas, fachadas, Open Graph y JSON-LD `NewsArticle` (S-27, S-28, S-34). · Verificación: VB con `t31`.
- **CA-48** — LCP < 2.5 s, CLS < 0.1 (Lighthouse móvil) e INP < 200 ms (Event Timing con CPU 4× en el visor, la fachada y compartir). · `scripts/frontend/lighthouse.sh` y `pnpm --filter @fo/web test:e2e --grep @inp`.
- **CA-49** — JS público: 0 KB de cliente en S-01, S-02, S-04, S-06, S-07 y S-08; ≤ 60 KB gzip en S-03 y S-05; nada de Tiptap, Zod, Better Auth ni `components/admin`. · `node scripts/frontend/bundle-budget.mjs`.
- **CA-50** — Open Graph, Twitter Card, canonical y JSON-LD correctos en S-01…S-06. · `pnpm --filter @fo/web test:e2e --grep @seo`.
- **CA-51** — Slug viejo → 301; borrador, archivado o inexistente → 404 real (estado HTTP). · `pnpm --filter @fo/web test:e2e --grep @estado-http`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.

Supuestos de la spec que aplican:

| S-29 | Slug o página inválidos o fuera de rango → 404. La página 1 vacía no es 404. | 11 | T30–T33 |
| S-27 | JSON-LD: `author` y `publisher` = organización (`siteName`). | 8 | T06, T31 |
| S-28 | SEO: `seoTitle → title → defaultSeoTitle`; `seoDescription → excerpt → defaultSeoDescription`; imagen `cover → defaultOgMedia`. | 9 | T06, T31 |
| S-34 | `og:image` = portada completa con su ancho y alto reales. **Decisión del usuario.** El recorte 1200×630 es posterior. | — | T06, T31 |
| S-44 | La miniatura de YouTube (`i.ytimg.com`) se carga antes del clic, porque así la genera la API (`render.ts`) y lo pide PROYECTO §5.4. Es la excepción a «nada de terceros antes del clic». | — | T07, T31 |

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- **Datos (plan §Datos por superficie):** `+page.server.ts` con `getReader(event)` de `$lib/server/public-reader.ts`; sin `fetch` ni `hc`. `ZodError` o `null` → `error(404)`; slug viejo → `redirect(301)`; página fuera de rango o parámetro inválido → 404 real (S-29). El layout `(public)` ya carga `settings` y `socialLinks`; no los vuelvas a pedir.
- **JS (CA-49, S-45):** `export const csr = false` donde no haya interacción; presupuesto por ruta en `node scripts/frontend/bundle-budget.mjs` (0 KB en S-01, S-02, S-04, S-06; ≤ 60 KB gzip en S-03 y S-05; nada de Tiptap, Zod, Better Auth ni `components/admin`).
- **Reutiliza sin modificar** lo de T06 y T07: `public/layout/**`, `public/cards/**`, `public/media/responsive-image.svelte`, `public/pagination/pagination.svelte`, `public/seo/seo.svelte` + `metadata.ts`, `$lib/content/article-view.svelte` (T07), `$lib/format`, `ui-text` comunes. Si algo compartido no alcanza, es un **bloqueo**, no una edición.
- **SEO (CA-50):** título, descripción, canonical, Open Graph, Twitter Card y JSON-LD con `seo.svelte`/`metadata.ts`; E2E etiquetadas `@seo` que lean el HTML del servidor. Las pruebas de estado HTTP llevan `@estado-http` y comprueban el código real con `request`/`page.request`, no solo el texto.
- **Diseño:** `DESIGN.md` (público editorial; un solo `display` por pantalla, ancho de lectura, tokens). Sin desborde a 375 (prueba `scrollWidth` ≤ `clientWidth`), objetivos ≥ 44 px, foco visible, `prefers-reduced-motion` (`@movimiento` si hay movimiento), axe (`@axe`) en cada estado.
- **E2E:** servidor real con la semilla (`dev-env.sh`); para estados que la semilla no tiene (vacío, sin imagen, error), usa rutas o parámetros de desarrollo **solo dentro de tu alcance** y protegidos con `import.meta.env.DEV` como hizo T06 (`__t06_no_db`), o datos propios creados por la API de admin con las sesiones `e2e/.auth/*.json` y borrados al terminar. No dejes datos de la semilla modificados. `{ timeout: 30_000 }` tras cada navegación; localizadores acotados a su región, sin `.first()`/`.last()` de orden.
- **Contrato (S-03):** `getPostBySlug(slug)`: `post` → mostrar; `redirect` → **301** a `/notas/{slug}`; `null` o slug mal formado → **404 real**. `contentHtml` tal cual con `article-view` (T07), que ya trae las fachadas de embeds (clic para cargar).
- Cabecera de lectura: categoría (enlace a `/notas?categoria=`), título, fecha (`$lib/format`), portada con `responsive-image` y su alt; sin portada, sin hueco. Ancho de lectura de `DESIGN.md`.
- **Compartir:** WhatsApp, Facebook y X con la URL canónica (`rel="noopener"`), «Copiar enlace» (portapapeles, aviso «Enlace copiado.» accesible) y, si existe `navigator.share`, el botón nativo en móvil. Es la interacción que justifica JS: mantenla en una isla pequeña y dentro de ≤ 60 KB gzip (CA-49); sin Bits UI si rompe el presupuesto.
- **Relacionadas** (≤ 3) con `card-news`; sin relacionadas se oculta la sección.
- **SEO (S-27, S-28, S-34):** título y descripción con su cadena de respaldo, `og:type=article`, `og:image` = portada completa con ancho y alto reales (o `defaultOgMedia`), `article:published_time`, JSON-LD `NewsArticle` con `author`/`publisher` = organización; escapa `</script>` en el JSON-LD (prueba con un título que lo contenga).
- **INP (CA-48):** E2E `@inp` con CPU 4× para «Copiar enlace» y la fachada de un embed (Event Timing < 200 ms).
- Evidencia de embeds, título largo y sin portada: notas propias creadas con la API de admin (sesiones `e2e/.auth/*.json`), publicadas y borradas al terminar.
- Textos en el módulo `ui-text` de la tarea. Ningún texto de UI en los componentes.
- Puerto 5231 (preview 5431) con `scripts/frontend/dev.sh T31`; ciérralo al terminar. Capturas con `captureShot` de todos los estados de **Evidencia** en 375 y 1280. **Mira cada captura** antes de entregar (imágenes cargadas antes de capturar).
- **Trabaja por bloques con commit y no pares entre ellos.** **No envíes avisos intermedios:** avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas (heredoc entre comillas, `<<'EOF'`); `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**`, el resto de `packages/shared/**` y los componentes de otras tareas. Un hueco de la API o del lector público es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T31 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T31.md"`.
