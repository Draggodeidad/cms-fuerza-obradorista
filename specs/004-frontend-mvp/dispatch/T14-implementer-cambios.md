# Encargo T14 — implementer (cambios)

- Feature: 004-frontend-mvp
- ID: T14 (Estado editorial: transiciones, requisitos y dirección)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t14-editorial`
- HEAD de partida: `9bd1b53`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T14`
- Revisión: `specs/004-frontend-mvp/checkpoints/T14-review.md` (sin seguimiento; no la incluyas en commits)
- Alcance: el mismo de `dispatch/T14-implementer.md`.
- Coordinador: terminal `t6g`

## Cambios pedidos (verificados por el coordinador en el código)

1. **Requisitos con el contrato real** (`routes/dev/ui/sections/t14-editorial.svelte:12` y `:74`).
   - Hoy `missing` es una lista fija que mezcla campos de nota y de álbum, aparece sin intento de publicar y todos los enlaces van al mismo input.
   - `missing` empieza vacío y solo se llena con `details.missing` de un 400 `PUBLISH_REQUIREMENTS` (`docs/api/posts.md`, `docs/api/albums.md`), con los faltantes del tipo que corresponda. Se limpia al resolverse o al publicar con éxito.
   - Cada faltante lleva a su destino real: un campo con etiqueta visible por campo y, para imágenes, la imagen por `mediaId`. La E2E comprueba el foco en cada destino (al menos un campo y una imagen).
2. **El componente entrega `details.missing` al consumidor.**
   - Hoy el callback `transition` de `transitions.svelte` solo devuelve `{ code, message }`, así que T20 y T26 no pueden llenar el panel.
   - Acepta `details` en el error y expón los faltantes (por ejemplo `onrequirements(missing)` o `bind:missing`). Documenta el contrato en la cabecera del componente; Vitest o E2E lo cubre.
3. **Jerarquía y ritmo del panel** (`requirements.svelte:26` y `:31`; `transitions.svelte:77`).
   - El panel no es un error del sistema: usa el tratamiento de aviso de `DESIGN.md` (no `bg-error-soft` ni borde de error) y anúncialo al aparecer sin `role="alert"` agresivo (región `status` o `aria-live="polite"` con foco en el encabezado al aparecer).
   - Compacta la lista: objetivos de 44 px sin ~52 px de separación entre enlaces.
   - Quita el hueco de ~70 px que deja el mensaje vacío reservado bajo las acciones; reserva espacio solo cuando hay mensaje o con una altura que no separe la siguiente sección.
4. **Campo de la demo sin etiqueta** (`t14-editorial.svelte:75`). Sustitúyelo por campos de ejemplo con etiqueta visible (lo resuelve el punto 1).
5. **Prefijo de la dirección** (`slug-field.svelte:37`).
   - `/notas/` o `/galeria/` queda separado del input.
   - Intégralo en un único control: contenedor con borde del input, prefijo dentro a la izquierda, foco visible en el contenedor (`focus-within`), sin desborde a 375.
6. **Sugerencia** (`transitions.svelte:66`). Revisa la jerarquía de la barra de estado para que el badge no se pierda frente a los botones, sin cambiar el componente compartido de badge.

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T14 pnpm --filter @fo/web test:e2e t14- --workers=2 && scripts/frontend/screenshots.sh T14 && scripts/frontend/screenshots.sh T14 --check`
- `FO_TASK=T14 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final). Si solo falla `t06-public.e2e.ts:101` (alineación en móvil), es conocido: la rama es anterior al arreglo T40; anótalo y sigue. · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Mira las capturas del panel de requisitos, la barra y la dirección a 375 y 1280.

## Reglas
- Commits acotados por bloque (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint: añade, no reescribas; actualiza `## Skills`. Árbol limpio salvo `T14-review.md` (no es tuyo).
- No pares entre cambios ni cortes el turno; «bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T14 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T14.md"`.
