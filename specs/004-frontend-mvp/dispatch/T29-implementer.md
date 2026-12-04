# Encargo T29 — implementer

- Feature: 004-frontend-mvp
- ID: T29 (S-01 Landing)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `06fb76a`
- Rama: `feat/004-t29-home`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T29`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Árbol de rutas, §Datos por superficie, §CSP y cabeceras, §Catálogo de componentes, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T29 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/frontend/inventario-pantallas.md` (S-01 completa, §4 y §5), `packages/server/src/public/index.ts` (`getHome`), `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/routes/(public)/+page.*`
  - `apps/web/src/lib/components/public/home/**`
  - `packages/shared/src/ui-text/public-home.ts`
  - `apps/web/e2e/t29-*.e2e.ts`
  - `apps/web/e2e/shots/t29.shots.ts`
  - `specs/004-frontend-mvp/evidence/T29/**`
  - `specs/004-frontend-mvp/checkpoints/T29.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T29`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T29 pnpm --filter @fo/web test:e2e t29- && scripts/frontend/screenshots.sh T29 && scripts/frontend/screenshots.sh T29 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T29.md`
  - `FO_TASK=T29 pnpm --filter @fo/web test:e2e --workers=2` (suite completa, una vez al final; 2 workers porque la máquina la comparten otros workers) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh && node scripts/frontend/bundle-budget.mjs` · `scripts/frontend/lighthouse.sh T29 /` (CA-47/CA-48: ≥ 90 en las cuatro categorías, LCP < 2.5 s, CLS < 0.1)
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T29.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T29 — S-01 Landing
- **Objetivo:** qué es el movimiento y lo más reciente, en un vistazo.
- **Rama:** `feat/004-t29-home` · **Tanda:** 4 · **Tamaño:** M · **Puerto:** 5229 (`preview` 5429)
- **Depende de:** T06, T07
- **Inventario:** S-01
- **Criterios:** CA-16, CA-47, CA-48, CA-50, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/(public)/+page.*`, `apps/web/src/lib/components/public/home/**`, `packages/shared/src/ui-text/public-home.ts`.
- **Entregable:**
  - Hero, destacada, recientes (S-32), quiénes somos, álbumes, redes y contacto; JSON-LD.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** completa, sin destacada, 5 recientes, vacía (solo hero), sin imagen de hero, error.
- **Verificación:** VB con `t29`/`T29`.
- **Riesgos:** LCP del hero; un solo `display` por pantalla; CTA interno o externo.

## Criterios de aceptación (texto de spec.md)

- **CA-16 (S-01 · T29)** — Landing desde `getHome()`: hero con `fetchpriority="high"`, destacada, recientes **sin** la destacada (5 o 6 sin huecos), quiénes somos, álbumes, redes y contacto; cada sección se oculta si está vacía; JSON-LD `Organization`/`PoliticalParty` con `sameAs`. · Verificación: VB con `t29`.
- **CA-47** — Lighthouse móvil ≥ 90 en las cuatro categorías para `/` y `/notas/[slug]` (mediana de 3, build de producción, sin el audit `is-crawlable`, S-30). · `scripts/frontend/lighthouse.sh`.
- **CA-48** — LCP < 2.5 s, CLS < 0.1 (Lighthouse móvil) e INP < 200 ms (Event Timing con CPU 4× en el visor, la fachada y compartir). · `scripts/frontend/lighthouse.sh` y `pnpm --filter @fo/web test:e2e --grep @inp`.
- **CA-50** — Open Graph, Twitter Card, canonical y JSON-LD correctos en S-01…S-06. · `pnpm --filter @fo/web test:e2e --grep @seo`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.

Supuestos de la spec que aplican:

| S-32 | La destacada se quita de las recientes en el frontend; 5 o 6 se ven bien. **Decisión del usuario.** | 10 | T29 |

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- **Datos (plan §Datos por superficie):** `+page.server.ts` con `getReader(event)` de `$lib/server/public-reader.ts`; sin `fetch` ni `hc`. `ZodError` o `null` → `error(404)`; slug viejo → `redirect(301)`; página fuera de rango o parámetro inválido → 404 real (S-29). El layout `(public)` ya carga `settings` y `socialLinks`; no los vuelvas a pedir.
- **JS (CA-49, S-45):** `export const csr = false` donde no haya interacción; presupuesto por ruta en `node scripts/frontend/bundle-budget.mjs` (0 KB en S-01, S-02, S-04, S-06; ≤ 60 KB gzip en S-03 y S-05; nada de Tiptap, Zod, Better Auth ni `components/admin`).
- **Reutiliza sin modificar** lo de T06 y T07: `public/layout/**`, `public/cards/**`, `public/media/responsive-image.svelte`, `public/pagination/pagination.svelte`, `public/seo/seo.svelte` + `metadata.ts`, `$lib/content/article-view.svelte` (T07), `$lib/format`, `ui-text` comunes. Si algo compartido no alcanza, es un **bloqueo**, no una edición.
- **SEO (CA-50):** título, descripción, canonical, Open Graph, Twitter Card y JSON-LD con `seo.svelte`/`metadata.ts`; E2E etiquetadas `@seo` que lean el HTML del servidor. Las pruebas de estado HTTP llevan `@estado-http` y comprueban el código real con `request`/`page.request`, no solo el texto.
- **Diseño:** `DESIGN.md` (público editorial; un solo `display` por pantalla, ancho de lectura, tokens). Sin desborde a 375 (prueba `scrollWidth` ≤ `clientWidth`), objetivos ≥ 44 px, foco visible, `prefers-reduced-motion` (`@movimiento` si hay movimiento), axe (`@axe`) en cada estado.
- **E2E:** servidor real con la semilla (`dev-env.sh`); para estados que la semilla no tiene (vacío, sin imagen, error), usa rutas o parámetros de desarrollo **solo dentro de tu alcance** y protegidos con `import.meta.env.DEV` como hizo T06 (`__t06_no_db`), o datos propios creados por la API de admin con las sesiones `e2e/.auth/*.json` y borrados al terminar. No dejes datos de la semilla modificados. `{ timeout: 30_000 }` tras cada navegación; localizadores acotados a su región, sin `.first()`/`.last()` de orden.
- **Contrato (S-01 entera):** sustituye `(public)/+page.svelte` provisional. Datos de `getHome()`. Orden: hero → destacada → recientes → quiénes somos → galería → redes → contacto. **Cada sección se oculta si está vacía**; con todo vacío queda solo el hero.
- **Hero:** imagen con `responsive-image` (`srcset` 400w/1920w, `width`/`height`, `fetchpriority="high"`, sin `loading=lazy`); sin imagen, hero tipográfico sin hueco. CTA interno (`/…`) con enlace normal y externo con `rel="noopener"`. Un solo `display` por pantalla.
- **Recientes (S-32):** quita la destacada de `recentPosts` en el frontend y muestra 5 o 6 sin huecos en la rejilla (prueba con y sin destacada). «Ver todas las notas» → `/notas`; «Ver galería» → `/galeria`.
- **Quiénes somos:** `aboutContentHtml` tal cual con `article-view` (o el contenedor de T07), con su imagen si existe. **Contacto:** `mailto:`, `tel:` y mapa como botones táctiles grandes; solo los campos presentes.
- **JSON-LD** `Organization`/`PoliticalParty` con `name`, `url`, `logo` si existe y `sameAs` con las redes visibles; escapa `</script>` y `<!--` en el JSON.
- **0 KB de JS** (`csr = false`).
- Estados de evidencia sin la semilla (sin destacada, vacía, sin imagen de hero, error): usa parámetros de desarrollo dentro de tu `+page.server.ts` protegidos con `import.meta.env.DEV` que alteren la respuesta de `getHome()`, o datos propios restaurados al final.
- Textos en el módulo `ui-text` de la tarea. Ningún texto de UI en los componentes.
- Puerto 5229 (preview 5429) con `scripts/frontend/dev.sh T29`; ciérralo al terminar. Capturas con `captureShot` de todos los estados de **Evidencia** en 375 y 1280. **Mira cada captura** antes de entregar (imágenes cargadas antes de capturar).
- **Trabaja por bloques con commit y no pares entre ellos.** **No envíes avisos intermedios:** avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas (heredoc entre comillas, `<<'EOF'`); `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**`, el resto de `packages/shared/**` y los componentes de otras tareas. Un hueco de la API o del lector público es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T29 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T29.md"`.
