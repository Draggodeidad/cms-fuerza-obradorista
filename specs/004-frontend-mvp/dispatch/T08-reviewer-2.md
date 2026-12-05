# Encargo T08 — reviewer, segunda ronda

- Feature: 004-frontend-mvp
- ID: T08 (Tabla con filtros y paginación)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `a23c748` · primera revisión sobre `820343a`
- Rama: `feat/004-t08-data-table`
- HEAD a revisar: `a303f40`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T08`
- Documentos: la primera revisión `specs/004-frontend-mvp/checkpoints/T08-review.md`, `specs/004-frontend-mvp/dispatch/T08-implementer-cambios.md` (los 6 puntos pedidos), el checkpoint `specs/004-frontend-mvp/checkpoints/T08.md`, tarjeta T08, `spec.md` (CA-35, CA-43, CA-44, CA-56, CA-57), `docs/api/posts.md`, `users.md`, `audit.md`, `media.md` (parámetros de listado; el orden es fijo), `apps/web/AGENTS.md`, `DESIGN.md`, inventario C-11 y P-03, P-07, P-08, P-11, P-13, `docs/frontend/skills.md`.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T08-review.md`; **añade** al final `## Segunda revisión — <fecha de scripts/sdd/now.sh>` sin borrar la primera (heredoc entre comillas). Capturas propias sin commit en `specs/004-frontend-mvp/evidence/T08/review-2/`. Puerto 5208; ciérralo.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Revisa `820343a..HEAD`: el diff debe caer en el alcance de T08.
3. Para cada bloqueante de la primera revisión y cada uno de los 6 puntos del encargo de cambios: **resuelto** o **no resuelto**, con la reproducción usada. Comprueba que las pruebas nuevas fallarían sin la corrección.
4. Puntos a mirar con atención:
   - el `$effect` que corrige la URL (`data-table.svelte`): sin bucles de navegación, sin perder parámetros ajenos a la tabla, y sin saltar a la última página mientras `loading` o con `total` aún desconocido;
   - `normalizePagination` (`pagination.ts`) no tiene prueba unitaria: valora si los casos límite (`0`, negativos, `1e3`, espacios, `pageSize=50` y `51`) quedan cubiertos por E2E o hace falta Vitest;
   - que la API de `filters` con `field` sirva de verdad para P-13 (`from`/`to`, usuario, acción, entidad) y para P-03, P-07, P-08 y P-11 sin cambiar el componente;
   - el contador de filtros y «Limpiar» con un filtro de tipo `field`.
5. Corre Vitest, `check-tokens` y `FO_TASK=T08 pnpm --filter @fo/web test:e2e t08- --workers=4` (axe).
6. Diseño frente a `DESIGN.md` en 375 y 1280 con las capturas nuevas: controles del sistema, badge, columna de acciones, tarjeta móvil, «Página n de m», ejemplo tipo bitácora. Nada nuevo que rompa lo anterior.

Clasifica: **bloqueante** o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito (aprobada o cambios). Termina todo antes de avisar: `hc send t6g "T08 reviewer-2 hecho: specs/004-frontend-mvp/checkpoints/T08-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
