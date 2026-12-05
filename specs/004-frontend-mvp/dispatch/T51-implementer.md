# Encargo T51 — implementer

- Feature: 004-frontend-mvp
- ID: T51 (`fix`: resolución de rutas en el servidor, CA-49)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `1c9541f`
- Rama: `feat/004-t51-server-routing`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T51`
- Documentos (solo lectura): tarjeta T51 (abajo), `spec.md` (CA-49), `docs/adr/0036*.md`, `apps/web/AGENTS.md`, la documentación de SvelteKit para `router.resolution` (en `apps/web/node_modules/@sveltejs/kit/types/index.d.ts`, busca `resolution`).
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/vite.config.ts` (solo la opción `router` de `sveltekit()` y su comentario)
  - `apps/web/e2e/t51-*.e2e.ts`
  - `specs/004-frontend-mvp/checkpoints/T51.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T51`
  - `node scripts/frontend/bundle-budget.mjs` antes y después del cambio (anota S-05 en ambos)
  - `FO_TASK=T51 pnpm --filter @fo/web test:e2e t51- t05- t03- t33- --workers=2`
  - `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
  - **Ritmo de cuota:** no corras la suite E2E completa (la corre el coordinador). Filtra las salidas (`| tail -n 40` o `grep -E 'passed|failed|✘'`). No leas `DESIGN.md` ni skills de diseño (sin UI).
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T51.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T51 — `fix` serial: resolución de rutas en el servidor (CA-49)
- **Objetivo:** que S-03 y S-05 no crezcan con cada ruta nueva y vuelvan a caber en ≤ 60 KB gzip.
- **Origen:** 2026-12-04: tras integrar T32 y T33, S-05 mide 61 539 B en la raíz (61 436 B en el worktree de T33). SvelteKit envía al cliente la lista completa de rutas en el chunk de entrada, así que cada ruta nueva suma bytes a toda página pública con CSR. Medición del coordinador (sin commit) con `router: { resolution: 'server' }`: S-05 58 241 B.
- **Rama:** `feat/004-t51-server-routing` · **Tamaño:** S · **Puerto:** 5251
- **Depende de:** T01, T33
- **Criterios:** CA-49, VB
- **Alcance:** `apps/web/vite.config.ts` (solo la opción `router` de `sveltekit()`), `apps/web/e2e/t51-*.e2e.ts`, `specs/004-frontend-mvp/checkpoints/T51.md`.
- **Entregable:** `router: { resolution: 'server' }` con un comentario que cite CA-49 y este origen. El panel (CSR) sigue navegando; CSP sin cambios.
- **Skills:** no aplica.
- **Verificación:** `node scripts/frontend/bundle-budget.mjs` (S-05 ≤ 61 440 B y menor que antes; anota S-05 y el resto); E2E `t51-` que navegue en cliente dentro del panel (p. ej. de Inicio a Notas y a Galería) y a una ruta del panel no visitada, sin violaciones de CSP; `t05-`, `t03-`, `t33-` en verde; `pnpm build && pnpm lint && pnpm typecheck`.

## Instrucciones

- Añade `router: { resolution: 'server' }` a las opciones de `sveltekit()` en `apps/web/vite.config.ts`, con un comentario breve (CA-49: el cliente no recibe la lista de rutas y el JS público no crece con cada ruta). Nada más en ese archivo.
- E2E `t51-*.e2e.ts`: con la sesión de admin (`e2e/.auth/*.json`), carga `/admin` y navega **en cliente** (clic en enlaces del menú, sin `goto`) a dos o tres secciones no visitadas; comprueba que cambia la URL y el encabezado, y que no hay violaciones de CSP (`captureCspViolations` de `e2e/fixtures/csp.ts`). Localizadores acotados a la navegación del panel, `{ timeout: 30_000 }` tras cada navegación, sin `.first()`/`.last()` de orden.
- Si el cambio rompe algo que no puedes arreglar en tu alcance (p. ej. una prueba existente que dependa de la resolución en cliente), es un **bloqueo** con el detalle.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T51 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T51.md"`.
