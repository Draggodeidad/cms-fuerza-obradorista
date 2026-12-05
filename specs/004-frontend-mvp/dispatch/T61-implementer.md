# Encargo T61 — implementer

- Feature: 004-frontend-mvp · ID: T61 · Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`, `apps/web/AGENTS.md`
- Commit base: `1aac658` · Rama: `feat/004-t61-select-scroll-a11y`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T61`
- Documentos: tarjeta (abajo), `specs/004-frontend-mvp/checkpoints/T59.md` (T59-D1 y su comando de reproducción), `checkpoints/T59-review.md`, `checkpoints/FEATURE-review-2.md`, `checkpoints/T60.md` (causa del `TypeError`).
- Alcance de edición: el de la tarjeta. Nada más.
- **Cuota semanal escasa:** tarea S; sin suite completa ni Lighthouse; salidas filtradas; sin avisos intermedios. No leas `DESIGN.md` ni skills de diseño.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T61.md` · Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T61 — `fix` serial: región desplazable de `Select` accesible por teclado (T59-D1) y cierre de evidencia
- **Objetivo:** que axe no informe `scrollable-region-focusable` al abrir un `Select` con lista desplazable, sin empeorar la navegación por teclado de las opciones, y dejar la evidencia de CA-44/45/46 coherente con lo integrado.
- **Origen:** T59-D1 (2026-12-05): `[data-select-viewport]` sin foco ni contenido enfocable en bitácora (Acción en 375 y 1280, Usuario en 375) y categoría de notas (375). Sugerencias de las revisiones `T59-review.md` y `FEATURE-review-2.md`.
- **Rama:** `feat/004-t61-select-scroll-a11y` · **Tamaño:** S · **Puerto:** 5261
- **Depende de:** T59
- **Criterios:** CA-44
- **Alcance:** `apps/web/src/lib/components/ui/select/**`; `apps/web/e2e/t59-dialogs.e2e.ts` (solo retirar los `fixme` de T59-D1); `docs/frontend/evidencia.md` (filas CA-44/45/46 y «Límites conocidos»); `apps/web/AGENTS.md` (la frase «No se carga nada de terceros antes del clic»: añadir la excepción S-44 de la miniatura); `apps/web/src/routes/+layout.svelte` (solo el comentario de la precarga); `specs/004-frontend-mvp/checkpoints/T61.md`.
- **Entregable:** (1) corrección en `ui/select` (p. ej. hacer enfocable el viewport desplazable solo cuando desborda, o el patrón que recomiende bits-ui), comprobando que Flechas, Inicio/Fin, Escape y la selección siguen funcionando y que el foco no queda atrapado; (2) `fixme` de T59-D1 retirados; (3) `evidencia.md`: D5/D6 resueltos por T56 (ya no están en `fixme`), CA-45 acreditado, CA-44/46 según T59 y T61, y el límite de muestreo por fotograma de T59 (animaciones más cortas que un cuadro); (4) `AGENTS.md` alineado con S-44; (5) comentario de `+layout.svelte` corregido: la causa del `TypeError` fue la falta de `$app/tsconfig` antes de `svelte-kit sync` (T60), no el import `?url`.
- **Skills:** no aplica.
- **Verificación:** `FO_TASK=T61 pnpm --filter @fo/web test:e2e t59- t37-keyboard t20- --workers=3` en verde sin `fixme` de T59-D1 (y `--repeat-each=3` de los casos de selector); `pnpm lint && pnpm typecheck`.
- Si la corrección exige cambiar componentes fuera de `ui/select/**`, bloquéate con la evidencia.
- Commits locales acotados, sin push y sin `Co-authored-by`. Árbol limpio.
- Al terminar o bloquearte: `hc send t6g "T61 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T61.md"`.
