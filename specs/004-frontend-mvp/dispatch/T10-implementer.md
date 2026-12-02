# Encargo T10 — implementer

- Feature: 004-frontend-mvp
- ID: T10 (Compresión y subida de imágenes)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `673a93bf7f45b092eab63bb7770b2a4a58fd7298`
- Rama: `feat/004-t10-uploader`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T10`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T10 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/**`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (C-03 en §2; P-04, P-07 y P-08; secciones normativas de medios y límites), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/lib/components/admin/media/**`
  - `packages/shared/src/ui-text/upload.ts`
  - `apps/web/e2e/t10-*.e2e.ts`
  - `apps/web/e2e/shots/t10.shots.ts`
  - `apps/web/src/routes/dev/ui/sections/t10-*.svelte`
  - `specs/004-frontend-mvp/evidence/T10/**`
  - `specs/004-frontend-mvp/checkpoints/T10.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T10`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T10 pnpm --filter @fo/web test:e2e t10- && scripts/frontend/screenshots.sh T10 && scripts/frontend/screenshots.sh T10 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T10.md`
  - `FO_TASK=T10 pnpm --filter @fo/web test:e2e` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T10.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T10 — Compresión y subida de imágenes
- **Objetivo:** subir fotos desde el celular con mala señal.
- **Rama:** `feat/004-t10-uploader` · **Tanda:** 3 · **Tamaño:** M · **Puerto:** 5210 (`preview` 5410)
- **Depende de:** T03, T04
- **Inventario:** C-03
- **Criterios:** CA-37, CA-56, CA-57
- **Alcance:** `apps/web/src/lib/components/admin/media/**`, `packages/shared/src/ui-text/upload.ts`.
- **Entregable:**
  - Compresión con `createImageBitmap` y canvas, WebP o JPEG, 1920px y 400px, orientación y sin EXIF (S-52).
  - Cola de 3 con `XMLHttpRequest` (S-51), progreso, cancelar, reintentar y error por archivo; arrastrar y soltar, cámara (`accept`).
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** en cola, comprimiendo, subiendo, listo, error 413, 415 y de red.
- **Verificación:** VB con `t10`/`T10`.
- **Riesgos:** Memoria con fotos de 12 MP; pruebas con imágenes generadas y EXIF real.

## Criterios de aceptación (texto de spec.md)

- **CA-37 (C-03 · T10)** — Compresión a WebP (JPEG si no hay WebP), ≤ 1920px y miniatura de 400px, sin EXIF, orientación correcta, ≤ 5 MiB; cola de 3, progreso, reintento y errores 400/413/415/401 por archivo. · Verificación: VB con `t10`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- Límites, tipos y errores: los de `packages/server` y `packages/shared` reales (413, 415, 400, 429, red), con el mapeador de T03 (`mapFailure`), también para `XMLHttpRequest`. La URL sale de `hc.$url()`.
- Compresión: 1920 y 400 px, orientación EXIF aplicada y metadatos fuera (pruébalo leyendo los bytes del resultado), fotos de 12 MP sin agotar memoria (`bitmap.close()`, una descodificación a la vez), imagen menor que 400, transparencia, archivo corrupto, HEIC según S-52, nombre largo y archivo de 0 bytes. No se sube el original.
- Cola de 3: cancelar en cada fase, reintentar solo lo fallido, desmontar durante la subida (aborta y libera URL de objeto), el mismo archivo dos veces. Progreso con `progressbar` y anuncio `aria-live` sin saturar.
- Arrastrar y soltar **y** botón con la misma función; el texto del selector propio en español (no el nativo). CSP: `blob:` y `data:` solo en el panel.
- Reutiliza `ui/**` (T01), `admin/base/**` (T04) y lo de T03 sin modificarlos. Textos en el módulo `ui-text` de la tarea; los de demostración, en una exportación aparte que solo importa la sección de `/dev/ui`. Ningún texto de UI en el componente.
- Sin desborde horizontal a 375 (`scrollWidth` ≤ `clientWidth`, con prueba); objetivos ≥ 44 px medidos con desplazamiento; separación `gap-*` entre contenido y botones; nada que aparezca (carga, error) desplaza lo que el usuario está tocando; estados de error con icono.
- Puerto 5210 (preview 5410) con `scripts/frontend/dev.sh T10`; ciérralo al terminar. Capturas con `captureShot`. **Mira cada captura** en 375 y 1280 antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos.** Avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas; `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**` y el resto de `packages/shared/**`. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T10 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T10.md"`.
