# Encargo T07 — implementer

- Feature: 004-frontend-mvp
- ID: T07 (Contenido publicado y fachada de embeds)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `22792cdcbccfe64db5e4e0a6cecfd0546bbfa0fb`
- Rama: `feat/004-t07-content-view`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T07`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T07 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/**`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (C-27 en §2; S-03, P-04, P-05 y las secciones normativas de contenido y embeds), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/lib/content/**`
  - `packages/shared/src/ui-text/content.ts`
  - `apps/web/e2e/t07-*.e2e.ts`
  - `apps/web/e2e/shots/t07.shots.ts`
  - `apps/web/src/routes/dev/ui/sections/t07-*.svelte`
  - `specs/004-frontend-mvp/evidence/T07/**`
  - `specs/004-frontend-mvp/checkpoints/T07.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T07`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T07 pnpm --filter @fo/web test:e2e t07- && scripts/frontend/screenshots.sh T07 && scripts/frontend/screenshots.sh T07 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T07.md`
  - `FO_TASK=T07 pnpm --filter @fo/web test:e2e` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T07.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T07 — Contenido publicado y fachada de embeds
- **Objetivo:** la vista de lectura que comparten el sitio, la vista previa y el editor.
- **Rama:** `feat/004-t07-content-view` · **Tanda:** 3 · **Tamaño:** M · **Puerto:** 5207 (`preview` 5407)
- **Depende de:** T03, T04
- **Inventario:** C-27
- **Criterios:** CA-34, CA-56, CA-57
- **Alcance:** `apps/web/src/lib/content/**`, `packages/shared/src/ui-text/content.ts`.
- **Entregable:**
  - Estilos de lectura para el HTML de `render.ts` (títulos, listas, citas, figuras, separador, enlaces) a 680px.
  - `ArticleView` (kicker, título, fecha, portada, cuerpo) con props de `PublicPost` y de `PostDetail` adaptado.
  - Acción `embedFacade` sin dependencias: 5 plataformas, iframe o widget de X solo tras el clic, foco y enlace «Abrir en …»; sin JS, solo el enlace.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** nota completa (todos los nodos), las 5 fachadas antes y después del clic, sin JS.
- **Verificación:** VB con `t07`/`T07`.
- **Riesgos:** Script de X bajo CSP; proporción y CLS al activar; nada de Zod en este código.

## Criterios de aceptación (texto de spec.md)

- **CA-34 (C-27 · T07)** — Contenido publicado: tipografía de lectura para el HTML del servidor, fachada de las 5 plataformas que no carga nada hasta el clic (S-44) y, sin JS, muestra solo el enlace. · Verificación: VB con `t07`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- El HTML llega ya saneado del servidor: compara los estilos con **cada** nodo que emite el `render.ts` real de `packages/server` (clases y atributos incluidos), no solo con el inventario. Ningún HTML se construye con datos del cliente.
- `embedFacade` sin dependencias ni Zod, con clic real y teclado: nada se pide a terceros antes del clic (compruébalo interceptando la red). Dominios: exactamente los de ADR-0026 y la CSP de T03 (`youtube-nocookie`, no `youtube.com`). Si una plataforma necesita otro origen, es **bloqueo**: no toques la CSP.
- Las rutas públicas van con `csr = false`: di en el checkpoint, con prueba, cómo se activa la fachada allí (la acción la montan T29, T31 y T34) y qué ve quien no tiene JavaScript.
- `iframe` con `title`, `loading`, `allow` mínimo y `referrerpolicy`; proporción reservada, sin CLS; foco al activar; `captureCspViolations` en desarrollo.
- Reutiliza `ui/**` (T01), `admin/base/**` (T04) y lo de T03 sin modificarlos. Textos en el módulo `ui-text` de la tarea; los de demostración, en una exportación aparte que solo importa la sección de `/dev/ui`. Ningún texto de UI en el componente.
- Sin desborde horizontal a 375 (`scrollWidth` ≤ `clientWidth`, con prueba); objetivos ≥ 44 px medidos con desplazamiento; separación `gap-*` entre contenido y botones; nada que aparezca (carga, error) desplaza lo que el usuario está tocando; estados de error con icono.
- Puerto 5207 (preview 5407) con `scripts/frontend/dev.sh T07`; ciérralo al terminar. Capturas con `captureShot`. **Mira cada captura** en 375 y 1280 antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos.** Avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas; `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**` y el resto de `packages/shared/**`. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T07 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T07.md"`.
