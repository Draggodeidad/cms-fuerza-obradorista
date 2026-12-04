# Encargo T49 — implementer

- Feature: 004-frontend-mvp
- ID: T49 (`fix`: `MediaEdit`, `conflict-dialog` y `session-expired-dialog` a pantalla completa en móvil)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `1a4c44d`
- Rama: `feat/004-t49-media-edit-fullscreen`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T49`
- Documentos (solo lectura): tarjeta T49 (abajo), `docs/frontend/inventario-pantallas.md` (P-08, P-09, P-11: «Consideraciones móviles»), `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`, `specs/004-frontend-mvp/checkpoints/T45.md` (cómo se hizo la opción), `specs/004-frontend-mvp/checkpoints/T26-review.md` (hallazgo de los diálogos compartidos), `apps/web/src/lib/components/ui/dialog/dialog-content.svelte`.
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/lib/components/admin/media-picker/media-edit.svelte`
  - `apps/web/src/lib/components/admin/dialogs/conflict-dialog.svelte`
  - `apps/web/src/lib/components/admin/dialogs/session-expired-dialog.svelte`
  - `apps/web/e2e/t49-*.e2e.ts`, `apps/web/e2e/shots/t49.shots.ts`
  - `specs/004-frontend-mvp/evidence/T49/**`, `specs/004-frontend-mvp/checkpoints/T49.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T49`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T49 pnpm --filter @fo/web test:e2e t49- t09- t11- t23- t24- && scripts/frontend/screenshots.sh T49 && scripts/frontend/screenshots.sh T49 --check`
  - `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`, una vez al final
  - **Ritmo de cuota (2026-12-04):** no corras la suite E2E completa (la corre el coordinador). Filtra las salidas (`| tail -n 40` o `grep -E 'passed|failed|✘'`).
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T49.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T49 — `fix` serial: `MediaEdit` a pantalla completa en móvil
- **Objetivo:** que el diálogo de texto alternativo y crédito (`MediaEdit`, T11) use la opción `fullscreen` de T45 como el resto de los diálogos del panel en móvil.
- **Origen:** decisión del coordinador del 2026-12-03 18:31 (T24): `media-edit.svelte` crea su propio `Dialog.Content` sin la opción; lo comparten T23 y T24.
- **Rama:** `feat/004-t49-media-edit-fullscreen` · **Tamaño:** S · **Puerto:** 5249
- **Depende de:** T09, T11, T45
- **Criterios:** VB
- **Alcance:** `apps/web/src/lib/components/admin/media-picker/media-edit.svelte`, `apps/web/src/lib/components/admin/dialogs/conflict-dialog.svelte` y `session-expired-dialog.svelte` (ampliación del 2026-12-03, revisión de T26: usan `Dialog.Content` sin `fullscreen`); E2E `apps/web/e2e/t49-*.e2e.ts`; evidencia `specs/004-frontend-mvp/evidence/T49/**`.
- **Entregable:** `fullscreen` activo en `MediaEdit` y en los diálogos anidados que abre (conflicto, sesión) si los crea él; bajo `md` ocupa el viewport con el pie fijo. Escritorio sin cambios.
- **Skills:** no aplica.
- **Verificación:** E2E a 375 (dimensiones del diálogo, sin desborde, axe) y 1280; `t11-`, `t23-` y `t24-` en verde; capturas 375/1280.

## Instrucciones

- Lee antes `apps/web/AGENTS.md`, `DESIGN.md` y cómo T45 implementó `fullscreen` en `ui/dialog/dialog-content.svelte` (clases, `data-fullscreen`, pie fijo, `safe-area`, regla del botón de envío dentro de `form`).
- **Decisión del coordinador:** los tres diálogos pasan `fullscreen` a su `Dialog.Content` **siempre** (sin prop nueva): son interrupciones modales del panel y el inventario pide pantalla completa en móvil. Desde `md` no cambia nada.
- `MediaEdit`: el pie (`Dialog.Footer`) está dentro del `<form>`; en móvil debe quedar fijo abajo y visible sin desplazar la página, con el cuerpo (texto alternativo y crédito) desplazable si no cabe y el teclado virtual no tapando el botón de guardar (prueba con `page.setViewportSize` 375×667 y foco en el `textarea`). Si la estructura actual del `form` impide el pie fijo, reorganiza solo el marcado de `media-edit.svelte` (p. ej. `form` como contenedor flex con cuerpo `overflow-auto` y pie), sin cambiar su lógica ni sus textos.
- `conflict-dialog` y `session-expired-dialog`: conserva `onOpenAutoFocus`/`onCloseAutoFocus` y el resto de props; solo añade `fullscreen` y ajusta el marcado si el pie no queda fijo.
- **E2E (`t49-*.e2e.ts`)** a 375: cada diálogo (MediaEdit desde la biblioteca `/admin/medios` o el selector; conflicto y sesión expirada desde donde ya los provoque una prueba existente o desde `/dev/ui` si su sección los muestra) mide el viewport (±1 px), el pie es visible, no hay desborde horizontal (`scrollWidth` ≤ `clientWidth` del diálogo y del documento), foco atrapado y Escape devuelve el foco; a 1280 la caja es la de un diálogo normal. axe (`@axe`) sin violaciones. Localizadores acotados al diálogo abierto, sin `.first()`/`.last()` de orden; `{ timeout: 30_000 }` tras cada navegación. No dejes datos de la semilla modificados.
- Las pruebas existentes `t09-`, `t11-`, `t23-` y `t24-` siguen en verde; si alguna mide la caja del diálogo en móvil y cambia por la opción, es un bloqueo (no la edites: está fuera de alcance).
- Capturas 375 y 1280 con `captureShot` (MediaEdit, conflicto y sesión expirada). **Mira cada captura.**
- Puerto 5249 con `scripts/frontend/dev.sh T49`; ciérralo al terminar.
- **No envíes avisos intermedios.** Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar. Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/**` y `ui/**`.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars`, cookies ni contraseñas.
- Al terminar o bloquearte: `hc send t6g "T49 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T49.md"`.
