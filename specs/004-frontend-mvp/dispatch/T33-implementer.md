# Encargo T33 — implementer

- Feature: 004-frontend-mvp
- ID: T33 (S-05 Álbum con visor)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `b437f3d`
- Rama: `feat/004-t33-lightbox`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T33`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Árbol de rutas, §Datos por superficie, §CSP y cabeceras, §Catálogo de componentes, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T33 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/frontend/inventario-pantallas.md` (S-05 completa, §4 y §5), `packages/server/src/public/index.ts` (`getAlbumBySlug`), `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/routes/(public)/galeria/[slug]/**`
  - `apps/web/src/lib/components/public/lightbox/**`
  - `packages/shared/src/ui-text/public-album.ts`
  - `apps/web/e2e/t33-*.e2e.ts`
  - `apps/web/e2e/shots/t33.shots.ts`
  - `specs/004-frontend-mvp/evidence/T33/**`
  - `specs/004-frontend-mvp/checkpoints/T33.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T33`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T33 pnpm --filter @fo/web test:e2e t33- && scripts/frontend/screenshots.sh T33 && scripts/frontend/screenshots.sh T33 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T33.md`
  - `FO_TASK=T33 pnpm --filter @fo/web test:e2e --workers=2` (suite completa, una vez al final; 2 workers porque la máquina la comparten otros workers) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh && node scripts/frontend/bundle-budget.mjs`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T33.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T33 — S-05 Álbum con visor
- **Objetivo:** ver las fotos de un evento a pantalla completa.
- **Rama:** `feat/004-t33-lightbox` · **Tanda:** 4 · **Tamaño:** M · **Puerto:** 5233 (`preview` 5433)
- **Depende de:** T06
- **Inventario:** S-05
- **Criterios:** CA-20, CA-48, CA-49, CA-50, CA-51, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/(public)/galeria/[slug]/**`, `apps/web/src/lib/components/public/lightbox/**`, `packages/shared/src/ui-text/public-album.ts`.
- **Entregable:**
  - Rejilla, visor con teclado, gestos, foco, contador, pie y crédito; sin Bits UI si rompe el presupuesto.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** rejilla, visor abierto (375 y 1280), sin pie, álbum de 1 foto, álbum vacío, 404.
- **Verificación:** VB con `t33`/`T33`.
- **Riesgos:** Gestos 1:1 e interrumpibles; foco doble sobre `ink`; `aria-modal` con `<dialog>`.

## Criterios de aceptación (texto de spec.md)

- **CA-20 (S-05 · T33)** — Álbum con visor: teclado ← → Esc, deslizar, foco atrapado, contador «3 de 24», pie y crédito; álbum vacío con mensaje; 404 en `null`. · Verificación: VB con `t33`.
- **CA-48** — LCP < 2.5 s, CLS < 0.1 (Lighthouse móvil) e INP < 200 ms (Event Timing con CPU 4× en el visor, la fachada y compartir). · `scripts/frontend/lighthouse.sh` y `pnpm --filter @fo/web test:e2e --grep @inp`.
- **CA-49** — JS público: 0 KB de cliente en S-01, S-02, S-04, S-06, S-07 y S-08; ≤ 60 KB gzip en S-03 y S-05; nada de Tiptap, Zod, Better Auth ni `components/admin`. · `node scripts/frontend/bundle-budget.mjs`.
- **CA-50** — Open Graph, Twitter Card, canonical y JSON-LD correctos en S-01…S-06. · `pnpm --filter @fo/web test:e2e --grep @seo`.
- **CA-51** — Slug viejo → 301; borrador, archivado o inexistente → 404 real (estado HTTP). · `pnpm --filter @fo/web test:e2e --grep @estado-http`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-45** — Todos los flujos se completan con teclado, con foco visible y sin trampas. · `pnpm --filter @fo/web test:e2e --grep @teclado`.
- **CA-46** — Con `prefers-reduced-motion` no hay transformaciones, solo fundidos ≤ 120ms. · `pnpm --filter @fo/web test:e2e --grep @movimiento`.

Supuestos de la spec que aplican:

| S-29 | Slug o página inválidos o fuera de rango → 404. La página 1 vacía no es 404. | 11 | T30–T33 |
| S-36 | `eventDate`: se guarda la medianoche de Ciudad de México en UTC y se muestra solo la fecha, siempre en esa zona. | 13 | T02, T22, T23, T32, T33 |
| S-37 | «Quitar» se deshabilita y se explica en la última foto de un álbum publicado. El público tolera un álbum vacío. | 16 | T23, T33 |

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- **Datos (plan §Datos por superficie):** `+page.server.ts` con `getReader(event)` de `$lib/server/public-reader.ts`; sin `fetch` ni `hc`. `ZodError` o `null` → `error(404)`; slug viejo → `redirect(301)`; página fuera de rango o parámetro inválido → 404 real (S-29). El layout `(public)` ya carga `settings` y `socialLinks`; no los vuelvas a pedir.
- **JS (CA-49, S-45):** `export const csr = false` donde no haya interacción; presupuesto por ruta en `node scripts/frontend/bundle-budget.mjs` (0 KB en S-01, S-02, S-04, S-06; ≤ 60 KB gzip en S-03 y S-05; nada de Tiptap, Zod, Better Auth ni `components/admin`).
- **Reutiliza sin modificar** lo de T06 y T07: `public/layout/**`, `public/cards/**`, `public/media/responsive-image.svelte`, `public/pagination/pagination.svelte`, `public/seo/seo.svelte` + `metadata.ts`, `$lib/content/article-view.svelte` (T07), `$lib/format`, `ui-text` comunes. Si algo compartido no alcanza, es un **bloqueo**, no una edición.
- **SEO (CA-50):** título, descripción, canonical, Open Graph, Twitter Card y JSON-LD con `seo.svelte`/`metadata.ts`; E2E etiquetadas `@seo` que lean el HTML del servidor. Las pruebas de estado HTTP llevan `@estado-http` y comprueban el código real con `request`/`page.request`, no solo el texto.
- **Diseño:** `DESIGN.md` (público editorial; un solo `display` por pantalla, ancho de lectura, tokens). Sin desborde a 375 (prueba `scrollWidth` ≤ `clientWidth`), objetivos ≥ 44 px, foco visible, `prefers-reduced-motion` (`@movimiento` si hay movimiento), axe (`@axe`) en cada estado.
- **E2E:** servidor real con la semilla (`dev-env.sh`); para estados que la semilla no tiene (vacío, sin imagen, error), usa rutas o parámetros de desarrollo **solo dentro de tu alcance** y protegidos con `import.meta.env.DEV` como hizo T06 (`__t06_no_db`), o datos propios creados por la API de admin con las sesiones `e2e/.auth/*.json` y borrados al terminar. No dejes datos de la semilla modificados. `{ timeout: 30_000 }` tras cada navegación; localizadores acotados a su región, sin `.first()`/`.last()` de orden.
- **Contrato (S-05):** `getAlbumBySlug(slug)`; `null` o slug mal formado → **404 real**. **Sin 301:** los álbumes no tienen redirecciones (aclaración de CA-51 del 2026-12-04); un slug viejo de álbum es inexistente → 404. La regla general «slug viejo → `redirect(301)`» de arriba no aplica a T33. Cabecera con título, descripción, fecha (S-36) y lugar. Rejilla de miniaturas (2 columnas a 375) con `responsive-image`; cada miniatura es un botón con nombre accesible («Abrir foto 3 de 24»).
- **Visor** (componente propio en `public/lightbox/**`): `<dialog>` modal nativo (`showModal`, `aria-modal`), pantalla completa sobre `ink`, foco atrapado y devuelto a la miniatura al cerrar; ← → navegan, Esc cierra; contador «3 de 24»; `caption` y `credit` si existen (sin pie, sin hueco); foco doble visible sobre `ink` (S-47).
- **Gestos (Emil):** deslizar a los lados navega y hacia abajo cierra, siguiendo el dedo 1:1, interrumpibles y con umbral por distancia o velocidad; `touch-action` correcto; con `prefers-reduced-motion` solo fundidos ≤ 120 ms (CA-46, E2E `@movimiento`). Precarga la foto siguiente y la anterior.
- **S-37:** álbum publicado sin fotos → mensaje de álbum vacío, sin visor. Álbum de 1 foto: sin flechas ni gestos de navegación.
- **JS ≤ 60 KB gzip** (CA-49), sin Bits UI si rompe el presupuesto. **INP** `@inp` con CPU 4× al abrir y navegar el visor. `@teclado` para el flujo completo.
- Evidencia de álbum de 1 foto y vacío: álbumes propios creados con la API de admin y borrados al terminar.
- Textos en el módulo `ui-text` de la tarea. Ningún texto de UI en los componentes.
- Puerto 5233 (preview 5433) con `scripts/frontend/dev.sh T33`; ciérralo al terminar. Capturas con `captureShot` de todos los estados de **Evidencia** en 375 y 1280. **Mira cada captura** antes de entregar (imágenes cargadas antes de capturar).
- **Trabaja por bloques con commit y no pares entre ellos.** **No envíes avisos intermedios:** avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas (heredoc entre comillas, `<<'EOF'`); `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**`, el resto de `packages/shared/**` y los componentes de otras tareas. Un hueco de la API o del lector público es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T33 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T33.md"`.
