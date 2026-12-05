# Encargo T21 — implementer

- Feature: 004-frontend-mvp
- ID: T21 (P-05 Vista previa de nota)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `061105b`
- Rama: `feat/004-t21-preview`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T21`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Árbol de rutas, §Datos por superficie, §CSP y cabeceras, §Catálogo de componentes, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T21 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/frontend/inventario-pantallas.md` (P-05 completa, S-03 y §3/§5), `docs/api/posts.md`, `apps/web/src/lib/server/public-reader.ts`, `apps/web/src/lib/content/article-view.svelte`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/routes/admin/(session)/(sin-marco)/**`
  - `packages/shared/src/ui-text/preview.ts`
  - `apps/web/e2e/t21-*.e2e.ts`
  - `apps/web/e2e/shots/t21.shots.ts`
  - `specs/004-frontend-mvp/evidence/T21/**`
  - `specs/004-frontend-mvp/checkpoints/T21.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T21`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T21 pnpm --filter @fo/web test:e2e t21- && scripts/frontend/screenshots.sh T21 && scripts/frontend/screenshots.sh T21 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T21.md`
  - `FO_TASK=T21 pnpm --filter @fo/web test:e2e t05- t07- t31- --workers=2` (gates de la vista previa, contenido y detalle público) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`, una vez al final
  - **Ritmo de cuota (2026-12-04):** no corras la suite E2E completa ni Lighthouse (los corre el coordinador). Filtra las salidas (`| tail -n 40` o `grep -E 'passed|failed|✘'`). Sin avisos intermedios.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T21.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T21 — P-05 Vista previa de nota
- **Objetivo:** ver la nota como la verá el público.
- **Rama:** `feat/004-t21-preview` · **Tanda:** 4 · **Tamaño:** S · **Puerto:** 5221 (`preview` 5421)
- **Depende de:** T05, T06, T07
- **Inventario:** P-05
- **Criterios:** CA-7, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(sin-marco)/**`, `packages/shared/src/ui-text/preview.ts`.
- **Entregable:**
  - Ruta fuera del shell, gate propio, encabezado y pie públicos por servicio (S-26), `ArticleView`, franja de estado.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** borrador, publicada, archivada, sin contenido, error.
- **Verificación:** VB con `t21`/`T21`.
- **Riesgos:** Única importación de servicios desde el panel; no filtrar datos privados.

## Criterios de aceptación (texto de spec.md)

- **CA-7 (P-05 · T21)** — Vista previa con encabezado y pie públicos, solo lo guardado, franja fija de estado, sin relacionadas, embeds con fachada, `noindex`. · Verificación: VB con `t21`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.

Supuestos de la spec que aplican:

| S-26 | Vista previa: encabezado y pie con el servicio público en el `load` del servidor (**única excepción** a «el panel no importa servicios»); solo lo guardado; sin relacionadas. | 7 | T21 |

## Estado actual del código (2026-12-04, contrástalo con lo que encuentres)

- **Ya existe** `admin/(session)/(sin-marco)/notas/[id]/vista-previa/+page.svelte` (marcador de T05) y `t05-shell.e2e.ts` comprueba que la ruta respeta los gates de `editor-temporal` y `admin-sin-2fa`: esas pruebas deben seguir en verde. Sustituye el marcador; no dupliques la ruta.
- `article-view.svelte` (T31, integrado): la categoría es un enlace a `/notas?categoria=…` y la portada usa `responsive-image` con `priority`. Reutilízalo tal cual (está fuera de tu alcance); comprueba que el enlace de categoría no rompe la vista previa.
- `content-body.svelte` (T07) aplica `use:embedFacade` con CSR: en el panel las fachadas funcionan sin más. El detalle público (S-03) ya no hidrata (ADR-0037); no copies ese patrón al panel.
- El panel corre con `ssr = false` y Zod en `jitless` desde `hooks.client.ts` (`init`) y `admin/+layout.ts`; la CSP del panel no cambia.
- Lecciones de otras tareas: en E2E usa URLs relativas o derivadas de `page.url()` (nada de puertos fijos), localizadores acotados a una región (sin `.first()`/`.last()` de orden) y `{ timeout: 30_000 }` tras cada navegación.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- **Ruta:** `/admin/notas/[id]/vista-previa` bajo `admin/(session)/(sin-marco)/` (fuera del shell del panel). Reutiliza el `+layout.server.ts` y los gates de `(sin-marco)` que ya existan; si el gate de sesión no cubre esta ruta, aplícalo con las utilidades de T03 sin reimplementarlas.
- **Datos (S-26, plan §Datos por superficie, excepción):** `+page.server.ts` usa `getReader(event)` **solo** para `getSiteSettings()` y `listVisibleSocialLinks()` (encabezado y pie públicos de T06); la nota se pide en el cliente con `createApi(fetch)` → `GET /api/admin/posts/:id` (`ssr` según el plan para el panel). Es la única importación de servicios desde el panel: no expongas al cliente nada del lector salvo lo que muestran encabezado y pie (nada privado de `settings`).
- **Vista:** encabezado y pie públicos (T06), `article-view` (T07) con lo **guardado** (`contentHtml`, título, portada `MediaItem` con su alt, categoría, fecha), sin relacionadas ni compartir; fachadas de embeds con «Probar». Vacío: «Esta nota aún no tiene contenido.».
- **Franja fija** «Vista previa · Borrador | Publicada | Archivada» con «Volver al editor» → `/admin/notas/{id}`; no tapa el encabezado ni el contenido (reserva su alto), legible a 375 y con contraste de `DESIGN.md`.
- `noindex` (meta y cabecera de panel) y `no-store` como el resto del panel. Errores: `NOT_FOUND` → «No encontramos esta nota.» con request-id; 401/403 → §3 (T03).
- E2E con notas propias en cada estado (borrador, publicada, archivada, sin contenido) creadas con la API y borradas al terminar; `page.route` para carga y error; axe; sin desborde a 375.
- Textos en el módulo `ui-text` de la tarea. Ningún texto de UI en los componentes.
- Puerto 5221 (preview 5421) con `scripts/frontend/dev.sh T21`; ciérralo al terminar. Capturas con `captureShot` de todos los estados de **Evidencia** en 375 y 1280. **Mira cada captura** antes de entregar (imágenes cargadas antes de capturar).
- **Trabaja por bloques con commit y no pares entre ellos.** **No envíes avisos intermedios:** avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas (heredoc entre comillas, `<<'EOF'`); `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**`, el resto de `packages/shared/**` y los componentes de otras tareas. Un hueco de la API o del lector público es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T21 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T21.md"`.
