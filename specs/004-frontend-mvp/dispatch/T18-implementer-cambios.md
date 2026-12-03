# Encargo T18 — implementer (cambios)

- Feature: 004-frontend-mvp
- ID: T18 (P-02 Inicio)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t18-dashboard`
- HEAD de partida: `df0201a`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T18`
- Revisión: `specs/004-frontend-mvp/checkpoints/T18-review.md` (sin seguimiento; no la incluyas en commits)
- Alcance: el mismo de `dispatch/T18-implementer.md` (puedes crear componentes en `apps/web/src/lib/components/admin/dashboard/**`).
- Coordinador: terminal `t6g`

## Cambios pedidos (verificados por el coordinador)

1. **Request-id en el error de «Nuevo álbum».** `createAlbum` (`+page.svelte:67-86`) no captura `x-request-id`; el listado sí. Extrae la captura a una sola función que usen el listado y la creación, y muestra el identificador en el error estructurado de la API y en el inesperado. E2E con un `POST` interceptado (500, cabecera `x-request-id` y cuerpo `{ error: { code, message } }`) y con un fallo sin cuerpo.
2. **Nada se desplaza al cambiar de estado.**
   - El error de «Nuevo álbum» no se inserta encima de las tarjetas. Muéstralo con el `toast` de `$lib/components/admin/toaster` (el `Toaster` ya está montado en `routes/admin/+layout.svelte`; `DESIGN.md` §toasts), con icono, mensaje y request-id, y deja el botón con el foco.
   - La reserva de cada tarjeta corresponde a cinco filas reales. Crea un esqueleto propio en `components/admin/dashboard/` con `ui/skeleton` y la forma de una fila (título + línea de badge y metadatos). Limita el título de la fila a dos líneas (`line-clamp-2`; el nombre accesible del enlace conserva el título completo). Así el alto con datos queda acotado por el de la carga.
   - Error y vacío ocupan esa misma reserva, con el contenido alineado al inicio y sin huecos enormes: centra el vacío si queda mejor, pero que la tarjeta inferior en móvil no cambie de posición entre carga, datos, vacío y error.
   - Quita `min-h-sidebar`: es un token de ancho de la barra lateral, no un alto. Usa la reserva del punto anterior.
   - E2E en 375: la posición `y` del encabezado de «Borradores pendientes» es la misma en carga y con datos, con títulos largos de la semilla y con un título forzado muy largo (`page.route`).
3. **Sugerencias aceptadas:**
   - En escritorio, cada tarjeta mide lo que su reserva (`items-start` en la cuadrícula, o la reserva común), sin estirar una vacía hasta el alto de la otra.
   - `t03-session.e2e.ts:138`: el primer «Reintentar» se acota a la sección «Notas recientes» (región o encabezado), y el segundo al aviso de sesión. Sin `.first()` ni `.last()`.

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T18 pnpm --filter @fo/web test:e2e t18- t03- --workers=2 && scripts/frontend/screenshots.sh T18 && scripts/frontend/screenshots.sh T18 --check`
- `FO_TASK=T18 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Mira las capturas a 375 y 1280 (datos, carga, vacío, error) y compara la posición de la segunda tarjeta.

## Reglas
- Commits acotados por bloque (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint: añade, no reescribas; actualiza `## Skills`. Árbol limpio salvo `T18-review.md`.
- No pares entre cambios; «bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T18 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T18.md"`.
