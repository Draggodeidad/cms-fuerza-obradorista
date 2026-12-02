# Encargo T08 — implementer (arreglo de integración)

- Feature: 004-frontend-mvp
- ID: T08 (Tabla con filtros y paginación)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t08-data-table`
- HEAD de partida: `74564a7`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T08`
- Alcance: solo `apps/web/e2e/t08-table.e2e.ts` y `specs/004-frontend-mvp/checkpoints/T08.md`.
- Coordinador: terminal `t6g`

## Qué pasa (verificado por el coordinador)

En la rama de integración, con T14 ya integrada, `t08-table.e2e.ts:65` («filtros, tamaño, menú y objetivos táctiles») falla en los dos proyectos con *strict mode violation*. `page.getByRole('option', { name: 'Borrador' })` encuentra dos elementos: la opción del `ui/select` de T08 y un `<option>` nativo de la demo de T14 en `/dev/ui` (`t14-editorial.svelte:55`, selector «Estado»). En tu rama no pasa porque T14 aún no está en ella.

## Cambio pedido

- Acota la búsqueda de opciones al contenido del `ui/select` que abriste: por ejemplo `page.getByRole('listbox').getByRole('option', …)`, o el contenedor del portal de Bits UI asociado al disparador (`aria-controls`). No uses `.first()`.
- Revisa el resto de `t08-table.e2e.ts`: todo localizador a nivel `page` que pueda chocar con otras secciones de `/dev/ui` (opciones, botones «Listo», diálogos) se acota a la sección `#t08` o al diálogo o listbox que corresponde.
- Para comprobarlo contra el estado integrado, trae temporalmente `t14-editorial.svelte` de la rama de integración (`git show feat/004-frontend-mvp:apps/web/src/routes/dev/ui/sections/t14-editorial.svelte > /tmp/...` y cópialo a su ruta). Corre la prueba, y **antes de commitear devuelve ese archivo a como estaba** (`git checkout -- <ruta>` o bórralo si no existía). El commit lleva solo tu E2E y tu checkpoint.

## Pruebas
- `pnpm --filter @fo/web lint && FO_TASK=T08 pnpm --filter @fo/web test:e2e t08- --workers=4`, con y sin la sección de T14 copiada.

## Reglas
- Un commit acotado (`test(tabla): acotar opciones del filtro a su listbox`), sin push y sin `Co-authored-by`. Checkpoint: añade una entrada. Árbol limpio al terminar, salvo `T08-review.md` y `evidence/T08/review-2/`.
- Al terminar o bloquearte: `hc send t6g "T08 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T08.md"`.
