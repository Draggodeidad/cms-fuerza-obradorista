# Encargo T50 — implementer

- Feature: 004-frontend-mvp
- ID: T50 (`fix`: pruebas intermitentes de T23 y T24)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `4b5de8c`
- Rama: `feat/004-t50-album-drag-test`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T50`
- Documentos (solo lectura): tarjeta T50 (abajo), `apps/web/e2e/t13-reorder.e2e.ts` (prueba «arrastrar con ratón», el patrón de T42), `apps/web/e2e/t23-editor.e2e.ts` (~:519), `apps/web/e2e/t24-media.e2e.ts` (~:5), `apps/web/AGENTS.md`.
- Alcance de edición: `apps/web/e2e/t23-editor.e2e.ts`, `apps/web/e2e/t24-media.e2e.ts` y `specs/004-frontend-mvp/checkpoints/T50.md`. Nada más (si el defecto fuera de la UI, es bloqueo).
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T50`
  - `pnpm --filter @fo/web lint && pnpm exec prettier --check apps/web/e2e/t23-editor.e2e.ts apps/web/e2e/t24-media.e2e.ts`
  - `FO_TASK=T50 pnpm --filter @fo/web test:e2e t23-editor --grep 'arrastre envía' --repeat-each=10 --workers=4` con carga a la vez (`FO_TASK=T50 pnpm --filter @fo/web test:e2e t08- t11-`)
  - `FO_TASK=T50 pnpm --filter @fo/web test:e2e t24-media.e2e.ts:5 --repeat-each=10 --workers=3` a la vez que `FO_TASK=T50 pnpm --filter @fo/web test:e2e t23- --workers=2`; después `t23-` y `t24-` completos en verde.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T50.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T50 — `fix` serial: prueba de arrastre del editor de álbum (T23)
- **Objetivo:** que «arrastre envía el orden completo» de `t23-editor.e2e.ts` no falle bajo carga.
- **Origen:** 2026-12-03: la suite de T29 la reprodujo y, en la raíz sin T29, `--repeat-each=3` dio 1 fallo (`order` sigue `[]` o en el orden original). Suelta el ratón antes de que svelte-dnd-action marque el destino; mismo caso que T42 resolvió en T13.
- **Rama:** `feat/004-t50-album-drag-test` · **Tamaño:** S · **Puerto:** 5250
- **Depende de:** T23, T24, T42
- **Criterios:** VB
- **Alcance:** `apps/web/e2e/t23-editor.e2e.ts` y `apps/web/e2e/t24-media.e2e.ts` (ampliación del 2026-12-04). Solo esas pruebas.
- **Entregable (T24, ampliación):** «biblioteca y detalle @axe» (`t24-media.e2e.ts:5`) toma `items[0]` de `/api/admin/media`, que puede ser una imagen que otra prueba (p. ej. `t23.webp`) crea y borra en paralelo; falló así en la suite de T29 y aislada pasa 12/12. Usar un medio estable de la semilla (por nombre o id conocido) o uno propio creado y borrado por la prueba.
- **Entregable:** como T42 en T13: arrastrar por pasos, esperar a que el destino se marque (`[data-is-dnd-shadow-item-hint="true"]` acotado a la lista de fotos) antes de `mouse.up()`, y `expect.poll` del orden. Sin tiempos fijos ni `.first()`/`.last()` de orden.
- **Skills:** no aplica.
- **Verificación:** `FO_TASK=T50 pnpm --filter @fo/web test:e2e t23-editor --grep 'arrastre envía' --repeat-each=10 --workers=4` en verde con carga (a la vez `FO_TASK=T50 pnpm --filter @fo/web test:e2e t08- t11-`); `t24-media.e2e.ts:5 --repeat-each=10` a la vez que `t23-`; `t23-` y `t24-` en verde; Prettier.
## Reglas
- Sin suite completa (la corre el coordinador). **No envíes avisos intermedios.** Commits acotados (`test(web): …`, Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio. Sin subagentes; no cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T50 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T50.md"`.
