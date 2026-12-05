# Encargo T08 — implementer (cambios, ronda 2)

- Feature: 004-frontend-mvp
- ID: T08 (Tabla con filtros y paginación)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t08-data-table`
- HEAD de partida: `a303f40`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T08`
- Revisión: `specs/004-frontend-mvp/checkpoints/T08-review.md`, sección «Segunda revisión» (sin seguimiento; no la incluyas en commits, ni `evidence/T08/review-2/`)
- Alcance: el mismo de `dispatch/T08-implementer.md`.
- Coordinador: terminal `t6g`

Cambios pedidos (verificados por el coordinador en el código):

1. **Tarjeta móvil sin `dt`** (`data-table.svelte:264`).
   - `columns.slice(0, 2)` pinta `<dd>` sin `<dt>`: HTML inválido en `<dl>`, y el lector de pantalla no sabe qué es cada valor. En P-13 las dos primeras columnas pueden ser fecha y acción, no título y badge.
   - Cada `<dd>` lleva su `<dt>`. En el encabezado de la tarjeta, el `<dt>` puede ir visualmente oculto (`sr-only`); las demás columnas conservan su etiqueta visible.
   - Prueba: en 375, cada valor de la tarjeta tiene su término asociado (también los dos primeros).
2. **Fecha de la demo de bitácora fuera de contrato** (`routes/dev/ui/sections/t08-table.svelte:101`).
   - Hoy el snippet manda `from=2026-12-01`, pero `docs/api/audit.md` exige ISO 8601 UTC con milisegundos y `Z`. La ficha P-13 pide además interpretar la fecha en hora de Ciudad de México.
   - El snippet convierte en los dos sentidos: valor local de `type="date"` ↔ `from` en ISO UTC (inicio del día en America/Mexico_City). Haz lo mismo con `to` (fin del día, inclusivo). Si `$lib/format` ya tiene utilidades de zona horaria, úsalas.
   - La demo filtra sus filas por `from` y `to`, para que se vea el efecto.
   - Prueba: fijar «Desde» deja en la URL un ISO UTC válido (`/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/`) que corresponde a las 00:00 de Ciudad de México, y las filas se filtran.
   - Los textos «Desde», «Hasta» y «Ejemplo de bitácora» están escritos en el componente: muévelos a `ui-text/data-table.ts` (en un objeto de demostración, como hicieron otras tareas).
3. **Sugerencia aceptada:** Vitest para `normalizePagination` (`pagination.ts`), con tabla de casos: `0`, negativos, `1e3`, espacios, ceros a la izquierda, `50`, `51`, enteros inseguros y ausencia.

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T08 pnpm --filter @fo/web test:e2e t08- --workers=4 && scripts/frontend/screenshots.sh T08 && scripts/frontend/screenshots.sh T08 --check`
- `FO_TASK=T08 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final). Si solo falla `t06-public.e2e.ts:101` (alineación en móvil), es conocido: la rama es anterior al arreglo T40. Anótalo y sigue. · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Mira las capturas de la tarjeta móvil y del ejemplo de bitácora a 375 y 1280.

## Reglas
- Commits acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint: añade, no reescribas; actualiza `## Skills`. Árbol limpio salvo `T08-review.md` y `evidence/T08/review-2/` (no son tuyos).
- No pares entre cambios ni cortes el turno; «bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T08 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T08.md"`.
