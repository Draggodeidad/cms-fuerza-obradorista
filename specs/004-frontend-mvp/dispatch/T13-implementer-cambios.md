# Encargo T13 — implementer (cambios 1)

- Feature: 004-frontend-mvp
- ID: T13
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `4a3ee4eda78933b873100acd379d54ca110bf765`
- Rama: `feat/004-t13-reorder`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T13`
- Alcance: el de `dispatch/T13-implementer.md` (misma lista). No toques `T13-review.md` (léelo: sus 5 hallazgos están confirmados).
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T13.md` (añade, no reescribas; corrige la cabecera, que tiene campos vacíos y «en-curso»)
- Coordinador: terminal `t6g`

Partes de `c8e8834`. Antes de editar lee `apps/web/AGENTS.md`, `DESIGN.md` (movimiento y línea 347), `docs/frontend/skills.md` y la documentación de `svelte-dnd-action` 0.9.81 instalada. Trabaja en tres bloques con commit, sin parar entre ellos, y avisa solo al final.

**Bloque 1 · estado**
1. Separa la lógica de orden en un módulo puro `.ts` (sin DOM) con pruebas Vitest. Reglas: (a) `items` externos durante un **guardado**: los datos de cada elemento se actualizan al momento y el orden confirmado manda; si el guardado falla, vuelve el orden anterior con los datos nuevos; altas al final y bajas fuera, en ambos casos. (b) `items` externos durante un **arrastre**: se aplazan hasta soltar y se concilian igual; el orden emitido contiene exactamente los ids vigentes, sin sombra, sin repetidos y sin faltantes. (c) Desmontar durante un guardado no falla ni cambia el foco. (d) Vacía, un elemento y 50 elementos.
2. La sombra de la librería (`SHADOW_ITEM_MARKER_PROPERTY_NAME`) no se entrega al snippet como elemento editable ni con su id ficticio: hueco inerte (`inert`, `aria-hidden`) del mismo tamaño.
3. Foco tras mover: el botón pulsado o, si queda deshabilitado, el **otro de ordenar** de la misma fila; nunca un control del snippet. Tras arrastrar con ratón, el foco no queda en la zona ni en `body`.
4. Anuncios: dos iguales seguidos se vuelven a anunciar (vaciar y emitir); prueba que observe las mutaciones.

**Bloque 2 · interacción y diseño**
5. `DESIGN.md` 347: el levantado sube 2px con la sombra de elementos flotantes y los demás se recolocan con `enter` (duración y curva de los tokens, con `animate:flip` y `flipDurationMs`); con movimiento reducido, sin transformaciones. Sin el contorno azul de la librería: si la zona recibe foco, el foco del sistema.
6. Un solo camino de teclado: los botones. El asa, las filas y la zona no entran en el orden de tabulación ni reaccionan a Enter/Espacio, y el asa no se anuncia como botón. Las instrucciones nombran los botones.
7. Error visible con icono, no solo color, y `role` coherente con el anuncio (sin anunciarlo dos veces).

**Bloque 3 · catálogo, pruebas y evidencia**
8. Textos de demostración en un `export const reorderDemoText` aparte, que solo importa la sección. Casilla con `ui/checkbox` y etiqueta. Ejemplos: lista con contenido interactivo en el snippet (botón propio), rejilla con fotos (marcador de posición del sistema), etiqueta larga, deshabilitada y vacía.
9. E2E: los casos 1–6 en un consumidor real (cambio externo durante arrastre y guardado, con éxito y con fallo; foco; Tab que no pasa por el asa; pulsación larga sin bloquear el scroll con un gesto corto; movimiento reducido), axe en reposo y con error, sin desborde a 375. Sin `waitForTimeout` donde baste una espera con condición.
10. Capturas: `levantado` a media distancia, con elevación visible en lista y rejilla; guardando; error; botones en móvil con etiqueta larga (hoy es idéntica a `lista`). Míralas todas.

Verificación: `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && pnpm --filter @fo/web test:e2e t13- && scripts/frontend/screenshots.sh T13 && scripts/frontend/screenshots.sh T13 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T13.md && pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`. `## Skills` al día. Commits Conventional en español con ámbito (`fix(ui): …`), sin `Co-authored-by`; árbol limpio salvo `T13-review.md`. «Bloqueado» solo por un archivo fuera de alcance, red o permiso. Aviso: `hc send t6g "T13 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T13.md"`.
