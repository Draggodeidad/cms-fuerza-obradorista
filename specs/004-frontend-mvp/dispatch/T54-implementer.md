# Encargo T54 — implementer

- Feature: 004-frontend-mvp
- ID: T54
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `e226944`
- Rama: `feat/004-t54-root-layout-state`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T54`
- Documentos (solo lectura): tarjeta (abajo), `spec.md` (criterios citados), `MEMORY.md`, `specs/004-frontend-mvp/checkpoints/T37.md` (sección de defectos).
- Alcance de edición: `apps/web/src/routes/+layout.svelte`, `apps/web/src/routes/(public)/+page.svelte` (solo `<svelte:head>`), `apps/web/e2e/t54-*.e2e.ts`, `specs/004-frontend-mvp/checkpoints/T54.md`. Nada más; si necesitas otro archivo, bloqueo.
- **Ritmo de cuota:** sin suite E2E completa (la corre el coordinador); solo las pruebas de la tarjeta. Salidas filtradas. Sin avisos intermedios. No leas `DESIGN.md` ni skills de diseño.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T54.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T54 — `fix` serial: `state_read_outside_render` en el layout raíz
- **Objetivo:** que `/` no responda 500 en el primer arranque de `dev`.
- **Origen:** defecto D1 de T37 (2026-12-04) y registro previo: `apps/web/src/routes/+layout.svelte` lee `page.url` dentro de `<svelte:head>` para precargar la fuente de titulares solo en `/`; en arranque en frío de `dev` lanza `state_read_outside_render` (500). Producción no lo reprodujo.
- **Rama:** `feat/004-t54-root-layout-state` · **Tamaño:** S · **Puerto:** 5254
- **Depende de:** T01, T29
- **Criterios:** CA-51, CA-54
- **Alcance:** `apps/web/src/routes/+layout.svelte`, `apps/web/src/routes/(public)/+page.svelte` (solo `<svelte:head>`), `apps/web/e2e/t54-*.e2e.ts`, `specs/004-frontend-mvp/checkpoints/T54.md`.
- **Entregable:** la precarga de `alfa-slab-one-400.woff2` pasa al `<svelte:head>` de la portada; el layout raíz deja de importar `page` de `$app/state`. Mismo HTML en `/` (un solo `preload` de esa fuente) y en el resto (ninguno).
- **Skills:** no aplica.
- **Verificación:** E2E `t54-` (HTML de `/` con la precarga una vez; `/notas` sin ella); `t29-`, `t06-`, `t02-` en verde; presupuesto (S-01 y S-02 siguen en 0 B); `pnpm build && pnpm lint && pnpm typecheck`.

## Reglas
- `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T54` antes de probar (en T53, primero `pnpm install` para regenerar el lockfile).
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T54 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T54.md"`.
