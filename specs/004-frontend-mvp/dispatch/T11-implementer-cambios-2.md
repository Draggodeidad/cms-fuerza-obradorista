# Encargo T11 — implementer (cambios, ronda 2)

- Feature: 004-frontend-mvp
- ID: T11 (Selector de imagen, texto alternativo y contenido por actualizar)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t11-media-picker`
- HEAD de partida: `43e1773`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T11`
- Revisión: `specs/004-frontend-mvp/checkpoints/T11-review.md`, sección «Segunda revisión» (sin seguimiento; no la incluyas en commits, ni `evidence/T11/review-2/`)
- Alcance: el mismo de `dispatch/T11-implementer.md`.
- Coordinador: terminal `t6g`

La segunda revisión da por resueltos 6 de los 7 bloqueantes. Queda esto (verificado por el coordinador en el código):

1. **Nombres accesibles repetidos** (`media-picker.svelte:103–107` y el `aria-label` de edición).
   - Hoy `itemName` cae en «Imagen sin nombre (subida el <fecha>)». Dos medios sin `originalName` ni `altText` del mismo día se anuncian igual, tanto al seleccionar como al editar.
   - Cada medio debe tener un nombre distinguible y estable mientras la lista no cambie: por ejemplo, la posición en el listado («Imagen sin nombre 3 de 12») o la hora además de la fecha, con las dimensiones si hace falta para desempatar.
   - El `aria-label` de edición concatena `` `${t.edit} de ${name}` ``: la palabra «de» está escrita en el componente. Muévela a `ui-text/media.ts` como función o plantilla.
   - Prueba: dos medios con `originalName: null`, `altText: ''` y la misma fecha. Los dos botones de selección y los dos de edición tienen nombres distintos.
2. **Prueba intermitente** «editor ve aviso para solicitar actualización del sitio» (`t11-picker.e2e.ts:201`).
   - Falló al coordinador en frío (escritorio en 1,1 s y móvil por tiempo); después pasó 26/26 y 78/78.
   - La hipótesis del reviewer: `t11-media-picker.svelte:9–15` fija el rol en `onMount`, y la prueba no espera a que eso haya ocurrido; además hay doble navegación entre `beforeEach` y la prueba.
   - Reprodúcela antes de cambiar nada: `FO_TASK=T11 pnpm --filter @fo/web test:e2e t11-picker --grep 'editor ve aviso' --workers=4 --repeat-each=30 --trace=retain-on-failure`, reiniciando el servidor entre rondas para tener arranques en frío.
   - Si aparece la causa, corrígela en el componente o en la sección de `/dev/ui`. Si no aparece, haz que la prueba espere una señal explícita de que el rol quedó aplicado (un atributo que la sección pone en `onMount`) y quita la doble navegación.
   - Anota en tu checkpoint qué viste en la traza.

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T11 pnpm --filter @fo/web test:e2e t11- --workers=4 && scripts/frontend/screenshots.sh T11 --check` (regenera las capturas solo si cambió lo visible).
- `FO_TASK=T11 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final). Si solo falla `t06-public.e2e.ts:101` (alineación en móvil), es conocido: la rama es anterior al arreglo T40. Anótalo y sigue. · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`

## Reglas
- Commits acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint: añade, no reescribas; actualiza `## Skills`. Árbol limpio salvo `T11-review.md` y `evidence/T11/review-2/` (no son tuyos).
- No pares entre cambios ni cortes el turno; «bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T11 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T11.md"`.
