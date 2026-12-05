# Encargo T25 — implementer, cambios de la revisión 1

- Feature: 004-frontend-mvp
- ID: T25 (P-09 Redes sociales) · Rol: implementer
- Commit base: `88a0cac` · HEAD revisado: `d5a5cfd`
- Rama: `feat/004-t25-social`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T25`
- Encargo principal (alcance y reglas vigentes): `specs/004-frontend-mvp/dispatch/T25-implementer.md`
- Revisión: `specs/004-frontend-mvp/checkpoints/T25-review.md` (en tu worktree, sin commit; no la edites ni la borres)
- Coordinador: terminal `t6g`

## Hallazgos verificados por el coordinador (los tres bloqueantes)

1. **Respuestas tardías pisan el estado** (`redes/+page.svelte` `load` ~:80 y `toggle` ~:198). `load` aplica
   cualquier respuesta sin secuencia, y `toggle` reemplaza la fila entera con la respuesta del PATCH.
   Corrección: contador de secuencia en `load` (solo la última aplica `items`/`total`/`error`/`loading`);
   en `toggle`, aplica solo `visible` de la respuesta (o descártala si una recarga o edición posterior
   ya cambió esa fila). Mismo patrón que T23/T24 (secuencia capturada antes del `await`).
2. **Interruptores activos que ignoran la acción** (~:185 y ~:291). Con un PATCH en curso, `if (busyId) return`
   descarta en silencio los toques de las demás filas, cuyos interruptores siguen habilitados (y pueden
   quedar visualmente invertidos). Corrección preferida: ocupado **por id** (`Set` de ids en curso);
   cada fila se bloquea solo a sí misma y las demás funcionan. El interruptor muestra siempre
   `item.visible` y, si falla, vuelve a su valor con el error.
3. **Errores del formulario sin icono** (~:352, visible en `crear-errores-*.jpg`). `DESIGN.md` exige icono +
   mensaje. Añade un icono decorativo (`aria-hidden="true"`) junto a cada mensaje de error de campo y al
   error general del formulario, con tokens de `DESIGN.md`; reutiliza lo de `admin/base` o el patrón de
   T27/T23 si ya existe, sin modificar archivos fuera de tu alcance.

## Pruebas nuevas (E2E en `t25-social.e2e.ts`)

- GET viejo retrasado con `page.route` liberado después de un cambio de visibilidad: la UI conserva el valor nuevo.
- Dos redes propias; PATCH lento en la primera; el interruptor de la segunda envía su PATCH y ambos terminan bien.
- El error de URL del formulario muestra el icono (localizador acotado al diálogo).

## Verificación

`pnpm --filter @fo/web check && pnpm --filter @fo/web lint && scripts/frontend/check-tokens.sh &&
FO_TASK=T25 pnpm --filter @fo/web test:e2e t25- --workers=2 && scripts/frontend/screenshots.sh T25 &&
scripts/frontend/screenshots.sh T25 --check` (mira `crear-errores-375/1280` y `datos-375`). La suite completa
la corre el coordinador al integrar.

## Reglas

Las del encargo principal. Commits acotados (p. ej. `fix(redes): …`), checkpoint añadido (no reescrito) con
la ronda 1 y `## Skills` actualizado. Trabaja por bloques sin parar; avisa solo al final:
`hc send t6g "T25 implementer hecho: specs/004-frontend-mvp/checkpoints/T25.md"`.
