# Encargo T05 — implementer

- Feature: 004-frontend-mvp
- ID: T05 (Shell del panel)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `673a93bf7f45b092eab63bb7770b2a4a58fd7298`
- Rama: `feat/004-t05-admin-shell`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T05`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T05 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/**`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (C-24 en §2; las rutas y la navegación por rol; secciones normativas de permisos, 2FA y errores), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/routes/admin/(session)/(panel)/+layout.svelte`
  - `apps/web/src/routes/admin/(session)/(panel)/+layout.ts`
  - `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/+layout.svelte`
  - `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/+layout.ts`
  - `apps/web/src/routes/admin/+error.svelte`
  - `apps/web/src/routes/admin/(session)/(panel)/(gated)/notas/**` (provisional)
  - `apps/web/src/routes/admin/(session)/(panel)/(gated)/galeria/**` (provisional)
  - `apps/web/src/routes/admin/(session)/(panel)/(gated)/medios/**` (provisional)
  - `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/{redes,sitio,usuarios,bitacora}/**` (provisional)
  - `apps/web/src/routes/admin/(session)/(sin-marco)/**` (provisional)
  - `apps/web/src/lib/components/admin/shell/**`
  - `packages/shared/src/ui-text/shell.ts`
  - `apps/web/e2e/t03-session.e2e.ts` (solo ajustar selectores que el shell vuelva ambiguos, sin quitar comprobaciones)
  - `apps/web/e2e/t05-*.e2e.ts`
  - `apps/web/e2e/shots/t05.shots.ts`
  - `apps/web/src/routes/dev/ui/sections/t05-*.svelte`
  - `specs/004-frontend-mvp/evidence/T05/**`
  - `specs/004-frontend-mvp/checkpoints/T05.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T05`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T05 pnpm --filter @fo/web test:e2e t05- && scripts/frontend/screenshots.sh T05 && scripts/frontend/screenshots.sh T05 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T05.md`
  - `FO_TASK=T05 pnpm --filter @fo/web test:e2e` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T05.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T05 — Shell del panel
- **Objetivo:** el marco de todas las pantallas del panel.
- **Rama:** `feat/004-t05-admin-shell` · **Tanda:** 3 · **Tamaño:** M · **Puerto:** 5205 (`preview` 5405)
- **Depende de:** T03, T04
- **Inventario:** C-24
- **Criterios:** CA-32, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/+layout.svelte`, `apps/web/src/routes/admin/(session)/(panel)/+layout.ts`, `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/+layout.svelte`, `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/+layout.ts`, `apps/web/src/routes/admin/+error.svelte`, `apps/web/src/routes/admin/(session)/(panel)/(gated)/notas/**` (provisional), `apps/web/src/routes/admin/(session)/(panel)/(gated)/galeria/**` (provisional), `apps/web/src/routes/admin/(session)/(panel)/(gated)/medios/**` (provisional), `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/{redes,sitio,usuarios,bitacora}/**` (provisional), `apps/web/src/routes/admin/(session)/(sin-marco)/**` (provisional), `apps/web/src/lib/components/admin/shell/**`, `packages/shared/src/ui-text/shell.ts`.
- **Entregable:**
  - Barra lateral, hoja móvil, encabezado de pantalla (título, descripción, acción principal; fija abajo en móvil), migas, «Saltar al contenido», menú de cuenta con «Cerrar sesión».
  - Navegación completa por rol en `nav.ts` (editor y admin) y versión deshabilitada por gate con aviso.
  - «Sin permiso», error y 404 del panel; páginas provisionales tipadas.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** shell editor, shell admin, menú móvil abierto, gate 2FA, sin permiso, error.
- **Verificación:** VB con `t05`/`T05`.
- **Riesgos:** Foco y scroll al abrir la hoja; `aria-current`; barra fija inferior y teclado del móvil.

## Criterios de aceptación (texto de spec.md)

- **CA-32 (C-24 · T05)** — Shell del panel: barra lateral de 248px, hoja en móvil, navegación por rol, deshabilitada con gate, encabezado de pantalla con acción principal (fija abajo en móvil), «Saltar al contenido», sin permiso y error del panel. · Verificación: VB con `t05`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- El shell **no** repite la guardia: los datos (`user`, `step`) vienen de los layouts de T03 y la barrera real es `requireRole`. Las páginas de admin vistas por un editor muestran «Sin permiso» sin pedir datos.
- Con 2FA pendiente, la navegación se ve deshabilitada, con aviso y enlace a «Mi cuenta». `aria-current`, foco de vuelta al disparador al cerrar la hoja, Escape, scroll de la página bloqueado y restaurado sin saltos, «Saltar al contenido» como primer tabulador, y la barra de acción inferior no tapa campos con el teclado del móvil abierto.
- «Cerrar sesión» con el cliente de auth de T03 (`callAuth`), con estado de carga, error y red caída.
- `t03-session.e2e.ts` debe seguir en verde: lo usa la suite integrada. Enlaces con `resolve()` a rutas provisionales tipadas; cada provisional muestra solo su título.
- E2E por rol: editor, admin, admin sin 2FA y anónimo, en 375 y 1280, con axe, teclado y `captureCspViolations`.
- Reutiliza `ui/**` (T01), `admin/base/**` (T04) y lo de T03 sin modificarlos. Textos en el módulo `ui-text` de la tarea; los de demostración, en una exportación aparte que solo importa la sección de `/dev/ui`. Ningún texto de UI en el componente.
- Sin desborde horizontal a 375 (`scrollWidth` ≤ `clientWidth`, con prueba); objetivos ≥ 44 px medidos con desplazamiento; separación `gap-*` entre contenido y botones; nada que aparezca (carga, error) desplaza lo que el usuario está tocando; estados de error con icono.
- Puerto 5205 (preview 5405) con `scripts/frontend/dev.sh T05`; ciérralo al terminar. Capturas con `captureShot`. **Mira cada captura** en 375 y 1280 antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos.** Avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas; `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**` y el resto de `packages/shared/**`. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T05 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T05.md"`.
