# Encargo T29 — implementer, cambios de la revisión 1

- Feature: 004-frontend-mvp
- ID: T29 (S-01 Landing) · Rol: implementer
- Commit base: `06fb76a` · HEAD revisado: `b1b546e`
- Rama: `feat/004-t29-home`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T29`
- Encargos vigentes (alcance y reglas): `specs/004-frontend-mvp/dispatch/T29-implementer.md` y `dispatch/T29-implementer-ampliacion.md`
- Revisión: `specs/004-frontend-mvp/checkpoints/T29-review.md` (en tu worktree, sin commit; no la edites ni la borres)
- Coordinador: terminal `t6g`

## Hallazgos verificados por el coordinador

1. **Cinco recientes dejan un hueco** (`(public)/+page.svelte` ~:110; `cinco-recientes-1280.jpg`). CA-16/S-32: 5 o 6 sin huecos. Con 5 en escritorio, la primera tarjeta ocupa dos columnas (fila 1: 2+1, fila 2: 3) o una disposición equivalente sin celdas vacías; con 6, 3+3; en móvil, una columna. Prueba geométrica E2E para 5 y 6 (con el parámetro de desarrollo que ya tienes para «sin destacada»/«cinco recientes»): ninguna celda vacía en la última fila (los bordes de la última tarjeta llegan al borde derecho de la rejilla).
2. **Contraste del subtítulo sobre fotos claras** (~:28). `DESIGN.md` §Hero fija la capa `ink` al 55 %, que sobre blanco da ~4.06:1 para el `body-lg`. **Decisión del coordinador:** se mantiene la capa al 55 % y se añade, solo bajo el bloque de texto, un degradado de protección con el token `ink` (p. ej. `bg-gradient-to-r from-ink/60 to-transparent` o hacia abajo en móvil) para que título, subtítulo y CTA tengan ≥ 4.5:1 incluso con una foto blanca. Sin colores nuevos ni cambios en `DESIGN.md`; anota en el checkpoint la propuesta para `DESIGN.md`. Prueba: imagen blanca interceptada (como hizo el reviewer) y axe sin `color-contrast` en el hero, a 375 y 1280.
3. **Redes con texto largo desbordan en móvil** (~:158). `label` y `handle` admiten 200 caracteres. Limita el ancho del enlace (`max-w-full min-w-0`) y permite partir palabras (`break-words`/`overflow-wrap:anywhere`) manteniendo ≥ 44 px de alto. Prueba a 375 con `label` y `handle` de 200 caracteres sin espacios (datos interceptados o parámetro DEV): `scrollWidth` ≤ `clientWidth`.
4. **Sugerencia aceptada:** separación legible entre nombre y cuenta en los enlaces de redes («Facebook · @cuenta», con espacios y el separador en `ui-text`), sin texto de UI en el componente.

## Verificación

`pnpm --filter @fo/web check && pnpm --filter @fo/web lint && scripts/frontend/check-tokens.sh &&
FO_TASK=T29 pnpm --filter @fo/web test:e2e t29- t07- t06- t03- --workers=2 && scripts/frontend/screenshots.sh T29 &&
scripts/frontend/screenshots.sh T29 --check && node scripts/frontend/bundle-budget.mjs` y, si tocas el hero,
`scripts/frontend/lighthouse.sh T29 /` (≥ 90 en las cuatro, LCP < 2.5 s, CLS < 0.1). Mira `cinco-recientes-1280`,
`completa-375/1280`. La suite completa la corre el coordinador al integrar.

## Reglas

Las de los encargos vigentes. Commits acotados (`fix(inicio): …`), checkpoint añadido (no reescrito) con la ronda 1 y `## Skills` actualizado. Trabaja por bloques sin parar; avisa solo al final:
`hc send t6g "T29 implementer hecho: specs/004-frontend-mvp/checkpoints/T29.md"`.

## Ronda 2 (coordinador, tras verificar `ba3175f`)

Lo demás de la ronda 1 queda aceptado (secuencia de pruebas 62/62, parámetros DEV protegidos, separador en `ui-text`). Dos ajustes visuales, vistos en `cinco-recientes-1280.jpg`:

1. **Degradado del hero a todo el ancho.** El degradado está en el contenedor centrado (`max-w-page-max`), así que a 1280 quedan franjas más claras a los lados. Muévelo a una capa `absolute inset-0` del `section` (junto a la capa del 55 %), p. ej. `bg-linear-to-r from-ink/60 to-transparent` en escritorio y hacia abajo en móvil, con el mismo resultado de contraste (≥ 4.5:1 con foto blanca; la prueba que ya tienes debe seguir verde).
2. **Cinco recientes sin vacío.** Con la primera a dos columnas, la tarjeta de la derecha deja un gran vacío debajo (la imagen grande es mucho más alta). Elige una disposición equilibrada sin celdas ni zonas vacías: p. ej. 2 tarjetas en la primera fila (`md:grid-cols-2` para las dos primeras) y 3 en la segunda, con la misma proporción de imagen en todas. La prueba geométrica debe comprobar también que las tarjetas de cada fila tienen la misma altura de imagen.

Verificación: la de la ronda 1 (incluye Lighthouse si cambia el hero). Commit `fix(inicio): …`, checkpoint añadido. Avisa solo al final: `hc send t6g "T29 implementer hecho: specs/004-frontend-mvp/checkpoints/T29.md"`.
