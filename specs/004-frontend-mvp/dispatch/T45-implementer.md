# Encargo T45 — implementer

- Feature: 004-frontend-mvp
- ID: T45 (`fix`: diálogos a pantalla completa en móvil)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `c41ba0e`
- Rama: `feat/004-t45-fullscreen-dialogs`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T45`
- Documentos (solo lectura): tarjeta T45 (abajo), `docs/frontend/inventario-pantallas.md` (P-08, P-09, P-11: «Consideraciones móviles»), `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`, `specs/004-frontend-mvp/checkpoints/T27-review.md` (hallazgo 2), cabeceras de `ui/dialog/**`, `ui/alert-dialog/**` y `admin/dialogs/**`.
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/lib/components/ui/dialog/**`
  - `apps/web/src/lib/components/ui/alert-dialog/**`
  - `apps/web/src/lib/components/admin/dialogs/**`
  - `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/usuarios/**` (solo para activar la opción)
  - `apps/web/e2e/t45-*.e2e.ts`, `apps/web/e2e/shots/t45.shots.ts`
  - `specs/004-frontend-mvp/evidence/T45/**`, `specs/004-frontend-mvp/checkpoints/T45.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T45`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T45 pnpm --filter @fo/web test:e2e t45- t09- t27- && scripts/frontend/screenshots.sh T45 && scripts/frontend/screenshots.sh T45 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T45.md`
  - `FO_TASK=T45 pnpm --filter @fo/web test:e2e --workers=2` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T45.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T45 — `fix` serial: diálogos a pantalla completa en móvil
- **Objetivo:** cumplir «los diálogos se abren a pantalla completa» en móvil (inventario P-08, P-09, P-11) sin cambiar los demás diálogos.
- **Origen:** revisión de T27 (hallazgo 2, 2026-12-03): a 375 px el diálogo de «Nueva cuenta» y las confirmaciones dejan márgenes y el contenido detrás. `ui/dialog` y los diálogos de T09 no tienen esa variante.
- **Rama:** `feat/004-t45-fullscreen-dialogs` · **Tamaño:** S · **Puerto:** 5245
- **Depende de:** T09, T27 (integrada)
- **Criterios:** VB
- **Alcance:** `apps/web/src/lib/components/ui/dialog/**`, `apps/web/src/lib/components/ui/alert-dialog/**`, `apps/web/src/lib/components/admin/dialogs/**`, `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/usuarios/**` (solo activar la opción), `apps/web/e2e/t45-*.e2e.ts`, `apps/web/e2e/shots/t45.shots.ts`, `specs/004-frontend-mvp/evidence/T45/**`.
- **Entregable:** opción `fullscreen` (por defecto `false`) en el contenido de `dialog` y `alert-dialog`, y propagada por `confirm-dialog` y `destructive-dialog`: por debajo de `md` ocupa todo el viewport (`dvh`, sin radio ni márgenes, cuerpo con desplazamiento propio, pie fijo con los botones, respeta `safe-area`); desde `md` no cambia. Activarla en todos los diálogos de P-11. Los demás consumidores no cambian (P-08 y P-09 la activan en su tarea).
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski**.
- **Verificación:** E2E a 375 (el diálogo mide el viewport, foco atrapado, Escape cierra, sin desborde) y a 1280 (sin cambio); axe; capturas 375/1280; suite completa.

## Instrucciones

- Lee antes: `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md` y las skills que marca (Taste, Impeccable con `reference/craft-floor.md`, Emil Kowalski). Protocolo AGENTS.md §5 con registro en `## Skills`.
- **Opción `fullscreen`** (booleana, por defecto `false`) en `ui/dialog/dialog-content.svelte` y `ui/alert-dialog/alert-dialog-content.svelte`, propagada por `confirm-dialog` y `destructive-dialog` (y por cualquier otro diálogo de `admin/dialogs/**` que tenga sentido). Con `fullscreen` y por debajo de `md`: ocupa todo el viewport (`inset-0`, alto `dvh`, ancho completo, sin radio ni márgenes), encabezado arriba, cuerpo con su propio desplazamiento y pie fijo abajo con los botones (objetivos ≥ 44 px, `safe-area`). Desde `md` el diálogo es idéntico al actual. Sin `fullscreen` nada cambia en ningún tamaño.
- Usa solo tokens de `DESIGN.md`; animación de entrada coherente con la actual y respetando `prefers-reduced-motion`.
- Documenta la opción en la cabecera de cada componente («P-08/P-09/P-11: `fullscreen` en móvil»).
- **Activa** `fullscreen` en todos los diálogos de `usuarios/+page.svelte` (crear, restablecer, cambiar rol, bloquear, desbloquear). No toques otros consumidores.
- **E2E (`t45-*.e2e.ts`):** en `/dev/ui` (o en `/admin/usuarios` con la semilla) a 375: el diálogo con `fullscreen` mide el viewport (±1 px), el foco queda atrapado, Escape cierra y devuelve el foco, el pie es visible sin desplazar la página y no hay desborde horizontal; a 1280 la caja coincide con la de un diálogo sin la opción. axe sin violaciones. Si necesitas una muestra en `/dev/ui` y queda fuera de alcance, usa `/admin/usuarios`.
- Las pruebas existentes de T09 y T27 siguen en verde (`t09-`, `t27-`).
- Capturas 375 y 1280 con `captureShot` (diálogo de crear cuenta y confirmación de bloqueo). **Mira cada captura.**
- **No envíes avisos intermedios.** Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar. Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/**`.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars`, cookies ni contraseñas.
- Al terminar o bloquearte: `hc send t6g "T45 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T45.md"`.
