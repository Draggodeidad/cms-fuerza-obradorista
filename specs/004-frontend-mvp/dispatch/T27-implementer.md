# Encargo T27 — implementer

- Feature: 004-frontend-mvp
- ID: T27 (P-11 Usuarios)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `154df52`
- Rama: `feat/004-t27-users`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T27`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T27 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/users.md`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (P-11 completa y §2/§5), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/usuarios/**
  - apps/web/src/lib/components/admin/users/**
  - packages/shared/src/ui-text/users.ts
  - `apps/web/e2e/t27-*.e2e.ts`
  - `apps/web/e2e/shots/t27.shots.ts`
  - `specs/004-frontend-mvp/evidence/T27/**`
  - `specs/004-frontend-mvp/checkpoints/T27.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T27`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T27 pnpm --filter @fo/web test:e2e t27- && scripts/frontend/screenshots.sh T27 && scripts/frontend/screenshots.sh T27 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T27.md`
  - `FO_TASK=T27 pnpm --filter @fo/web test:e2e --workers=2` (suite completa, una vez al final; con 2 workers para no saturar la máquina, que comparte con otros dos workers) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T27.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T27 — P-11 Usuarios
- **Objetivo:** gestionar cuentas sin dejar fuera a nadie.
- **Rama:** `feat/004-t27-users` · **Tanda:** 5 · **Tamaño:** M · **Puerto:** 5227 (`preview` 5427)
- **Depende de:** T08, T09
- **Inventario:** P-11
- **Criterios:** CA-14, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/usuarios/**`, `apps/web/src/lib/components/admin/users/**`, `packages/shared/src/ui-text/users.ts`.
- **Entregable:**
  - Listado con filtros e insignias; crear, rol, bloquear, desbloquear y restablecer; generador de contraseña con `crypto`.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con datos, carga, vacío con filtros, error, crear, correo repetido, contraseña visible, rol sin 2FA, bloquear, último admin, sin permiso.
- **Verificación:** VB con `t27`/`T27`.
- **Riesgos:** La contraseña temporal no se guarda ni se registra; fila propia.

## Criterios de aceptación (texto de spec.md)

- **CA-14 (P-11 · T27)** — Usuarios: filtros `q`/`role`/`banned`, crear con contraseña temporal (generar, copiar, visible hasta cerrar), rol, bloquear con nombre, desbloquear y restablecer. Acciones ocultas en la fila propia (rol, bloqueo y restablecer). Aviso adicional al ascender a alguien sin 2FA. `LAST_ADMIN`, `CONFLICT` en `email`. · Verificación: VB con `t27`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- **Tabla:** usa `admin/data-table/data-table.svelte` (T08) tal como está (filtros `q`, `role`, `banned` en la URL con sus opciones; acciones en «⋯»). En móvil ya muestra tarjetas.
- **Reutiliza sin modificar:** `admin/dialogs/**` (T09: `confirm-dialog`, `destructive-dialog` con nombre), `admin/base/**` (insignias con `status-badge` o el badge neutro de T04; «Sin permiso»), `admin/toaster`, `ui/**`, `$lib/format`, `$lib/api-client`. Ruta bajo `(solo-admin)`: el guardia de T05 ya muestra «sin permiso» al editor; compruébalo en E2E.
- **Contrato (P-11 entera):**
  - Insignias: «Bloqueada», «2FA activo» / «Sin 2FA» («Debe activar 2FA» en un admin sin 2FA), «Contraseña temporal».
  - «Nueva cuenta»: diálogo con nombre, correo, rol (con la ayuda del inventario) y contraseña con «Generar» (`crypto.getRandomValues`, ≥ 16 caracteres, alfabeto sin ambiguos) y «Copiar». Tras el `POST`, la contraseña queda visible en bloque monoespaciado con «Copiar» hasta cerrar el diálogo; al cerrar se borra de la memoria del componente. **Nunca** se guarda en `localStorage`, URL, logs ni capturas con un valor real de la semilla. `CONFLICT` → error en el campo `email`.
  - «Cambiar rol» con confirmación («¿Cambiar a {nombre} a {rol}?»); al ascender a alguien sin 2FA, aviso adicional (CA-14). «Bloquear» destructivo con nombre («Se cerrarán todas sus sesiones.»); «Desbloquear» con confirmación simple; «Restablecer contraseña» con generador y la misma regla de visibilidad.
  - **Fila propia** (`page.data.user.id`): sin «Cambiar rol», «Bloquear» ni «Restablecer» (CA-14). `SELF_ACTION_FORBIDDEN` igualmente manejado si llega.
  - `LAST_ADMIN`, `NOT_FOUND` (recarga), `VALIDATION_ERROR` con campos, `FORBIDDEN`; request-id en los errores; toasts literales del inventario.
  - Vacío con filtros: «No hay cuentas que coincidan.» con «Limpiar filtros».
  - E2E con cuentas propias que creas (correo único por prueba) y dejas bloqueadas o restauradas sin tocar las de la semilla que usan otras pruebas.
- **Móvil (375):** sin desborde (con prueba), objetivos ≥ 44 px medidos, filtros plegables, nada que salte al cargar o recargar (al cambiar de página o filtro, conserva lo visible con `aria-busy` en lugar de volver a esqueletos), errores con icono.
- **Paginación:** la de `data-table` tal como quedó tras T43 (rango a la izquierda y controles a la derecha en escritorio; en móvil, «Anterior» y «Siguiente» juntos en una fila). Oculta con `total === 0` o en error.
- **E2E:** con el servidor real y la semilla, y con `page.route` para carga, vacío, vacío con filtros, error y cada código de error del inventario; deja los datos como estaban; `{ timeout: 30_000 }` tras cada navegación; **acota cada localizador** a su región, diálogo, hoja o listbox, sin `.first()`/`.last()` de orden.
- Textos en el módulo `ui-text` de la tarea. Ningún texto de UI en los componentes.
- Puerto 5227 (preview 5427) con `scripts/frontend/dev.sh T27`; ciérralo al terminar. Capturas con `captureShot` de todos los estados de **Evidencia** en 375 y 1280. **Mira cada captura** antes de entregar (portadas e imágenes cargadas antes de capturar).
- **Trabaja por bloques con commit y no pares entre ellos.** **No envíes avisos intermedios:** avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas (heredoc entre comillas, `<<'EOF'`); `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**`, el resto de `packages/shared/**` y los componentes de otras tareas. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars`, cookies ni contraseñas.
- Al terminar o bloquearte: `hc send t6g "T27 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T27.md"`.
