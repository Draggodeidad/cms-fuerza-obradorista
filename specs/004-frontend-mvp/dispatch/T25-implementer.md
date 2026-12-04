# Encargo T25 — implementer

- Feature: 004-frontend-mvp
- ID: T25 (P-09 Redes sociales)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `f3ce5c2`
- Rama: `feat/004-t25-social`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T25`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md` (CA-11, S-38), `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T25 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/social.md`, `packages/shared/src/schemas/social.ts`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (P-09 completa y §2/§3/§5), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/redes/**
  - apps/web/src/lib/components/admin/social/**
  - packages/shared/src/ui-text/social.ts
  - `apps/web/e2e/t25-*.e2e.ts`
  - `apps/web/e2e/shots/t25.shots.ts`
  - `specs/004-frontend-mvp/evidence/T25/**`
  - `specs/004-frontend-mvp/checkpoints/T25.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T25`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T25 pnpm --filter @fo/web test:e2e t25- && scripts/frontend/screenshots.sh T25 && scripts/frontend/screenshots.sh T25 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T25.md`
  - `FO_TASK=T25 pnpm --filter @fo/web test:e2e --workers=2` (suite completa, una vez al final; con 2 workers porque la máquina la comparten otros dos workers) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T25.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T25 — P-09 Redes sociales
- **Objetivo:** mantener la lista de redes.
- **Rama:** `feat/004-t25-social` · **Tanda:** 5 · **Tamaño:** M · **Puerto:** 5225 (`preview` 5425)
- **Depende de:** T09, T13, T05
- **Inventario:** P-09
- **Criterios:** CA-11, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/redes/**`, `apps/web/src/lib/components/admin/social/**`, `packages/shared/src/ui-text/social.ts`.
- **Entregable:**
  - Lista reordenable, diálogo crear/editar, visible, eliminar; S-38.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con datos, carga, vacío, error, crear con errores, eliminar, sin permiso (editor).
- **Verificación:** VB con `t25`/`T25`.
- **Riesgos:** `label` y `handle` vacíos como `null`; más de 50.

## Criterios de aceptación (texto de spec.md)

- **CA-11 (P-09 · T25)** — Redes: crear, editar, visible, reordenar con todos los IDs, eliminar con nombre; sin permiso para editor. · Verificación: VB con `t25`.
- **S-38** — Se asumen ≤ 50 redes; con `total > 50` se deshabilita reordenar y se explica.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- **Reordenar:** usa `admin/reorder/reorder.svelte` (T13) tal como está, en modo lista: `items` con las redes, `save(ids)` hace `PUT /api/admin/social-links/order` con **todos** los ids y, al confirmar, actualiza `items` con la respuesta; asa de arrastre y «Mover antes»/«Mover después» vienen del componente. Toast «Orden guardado.».
- **Carga:** `GET /api/admin/social-links?pageSize=50`. **S-38:** si `total > 50`, deshabilita reordenar (`disabled`) y explica por qué con un aviso visible; el resto de acciones siguen. Prueba E2E con `page.route` que devuelva `total: 51`.
- **Reutiliza sin modificar:** `admin/reorder/**` (T13), `admin/dialogs/**` (T09: `destructive-dialog` con nombre, `confirm-dialog`); el diálogo de crear/editar se compone con `ui/dialog` como en T22/T27, `admin/base/**` (carga, vacío, `error-notice` con request-id, «sin permiso»), `admin/toaster`, `ui/**` (`Switch`, `Select`, `Input`), `$lib/api-client`, `$lib/format`. Ruta bajo `(solo-admin)`: el guardia de T05 ya muestra «sin permiso» al editor; compruébalo en E2E con el texto genérico de T05 (`shellText.noPermission`); no modifiques `(solo-admin)/+layout.svelte`. Sustituye la página provisional `redes/+page.svelte` (solo encabezado).
- **Contrato (P-09 entera):**
  - Fila: icono de la plataforma (lucide; si no hay icono de marca, uno genérico coherente), `label` o el nombre de la plataforma, `handle`, URL abreviada sin desborde, interruptor «Visible» con nombre accesible que incluye la red, y menú «⋯» con «Editar» y «Eliminar».
  - «Agregar red» / «Editar»: plataforma (`select` con icono), `url` (`type="url"`), `label` y `handle` opcionales con sus ayudas, `visible` (por defecto `true` al crear). `label`/`handle` vacíos o solo espacios se envían como `null`. Al editar, envía solo los campos cambiados; sin cambios → «Indica al menos un cambio.» sin petición. Mensajes de validación del inventario en cada campo (`VALIDATION_ERROR` con `fields` → error en su campo y foco al primero).
  - Interruptor «Visible» → `PATCH { visible }` → «Red oculta.» / «Red visible.»; mientras guarda, el interruptor queda ocupado y, si falla, vuelve a su valor con el error.
  - «Eliminar» → diálogo destructivo con `label` o plataforma → `DELETE` → «Red eliminada.».
  - Errores: `VALIDATION_ERROR` de orden («Incluye todas las redes sociales una sola vez para reordenarlas.») → recarga la lista; `NOT_FOUND` → «No encontramos esta red social.» y recarga; `FORBIDDEN` → sin permiso; 401/403 de gates → §3 (los de T03, sin reimplementar). Request-id en los errores.
  - Vacío: «Aún no hay redes. Agrega la primera.» con el botón «Agregar red».
- **Móvil (375):** lista vertical con asa y «⋯», sin desborde (con prueba `scrollWidth` ≤ `clientWidth`), objetivos ≥ 44 px medidos; lo que aparece (carga, error) no desplaza lo que el usuario toca.
- **E2E:** con el servidor real y la semilla, y con `page.route` para carga, vacío, error, cada código de error y `total > 50`. Crea redes propias (URL única por prueba) y elimínalas al terminar; si reordenas, restaura el orden original. `{ timeout: 30_000 }` tras cada navegación; **acota cada localizador** a su región, fila, diálogo o hoja, sin `.first()`/`.last()` de orden.
- Textos en el módulo `ui-text` de la tarea (toasts y mensajes literales del inventario). Ningún texto de UI en los componentes.
- Puerto 5225 (preview 5425) con `scripts/frontend/dev.sh T25`; ciérralo al terminar. Capturas con `captureShot` de todos los estados de **Evidencia** en 375 y 1280. **Mira cada captura** antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos.** **No envíes avisos intermedios:** avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas (heredoc entre comillas, `<<'EOF'`); `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**`, el resto de `packages/shared/**` y los componentes de otras tareas. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T25 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T25.md"`.
