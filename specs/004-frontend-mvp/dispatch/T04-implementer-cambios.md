# Encargo T04 — implementer (cambios 1)

- Feature: 004-frontend-mvp
- ID: T04
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `cffe32e372c3fed67c6a3ce663e2c85a294590d8`
- Rama: `feat/004-t04-dev-ui`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T04`
- Alcance: el de `dispatch/T04-implementer.md`, **más** `packages/shared/src/ui-text/common.ts` y `apps/web/e2e/fixtures/shots.ts`.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T04.md`
- Coordinador: terminal `t6g`

**Bloqueo resuelto:** `pnpm --filter @fo/web lint` falla por un defecto de T01; lo corrige T38 en otro worktree. En esta tarea vale `pnpm lint` (cubre `apps/web`). No toques `package.json` ni el archivo generado.

El coordinador miró `469c194`: los componentes mostrados están bien, pero el catálogo está incompleto para CA-31 y es la referencia visual de las 33 tareas siguientes. Corrige:

1. **Tokens y tipografía:** las 15 utilidades `text-*` de `app.css`, con su nombre y en su contexto (las de display y titulares públicos también), y los tokens de espacio, radio, sombra y movimiento (duración y curva, con una muestra accionable que respete *reduced motion*). Los colores, con contraste o uso previsto cuando aplique.
2. **Botones:** todas las variantes y tamaños de `ui/button`, con icono, solo icono (con nombre accesible), cargando (`aria-busy`, sin cambiar de ancho), deshabilitado, y en fila dentro de una superficie oscura (`focus-on-dark`). Documenta en la página qué acción lleva cada variante.
3. **Campos:** con `ui/field`/`ui/label` o los envoltorios de Formsnap, no con `<label>` sueltos (hoy la etiqueta está pegada al campo): texto, textarea, select, checkbox, radio, switch, fecha y archivo, cada uno en normal, con ayuda, con error (texto más `aria-describedby`), solo lectura cuando exista y deshabilitado (con valor).
4. **Más componentes de `ui/**` que usará el panel:** pestañas, menú, tooltip, popover, paginación, migas, toggle group, progreso, tarjeta, separador, acordeón y avisos (`alert` en info, éxito, advertencia y error según `DESIGN.md`).
5. **Diálogos base:** `dialog` con encabezado, contenido y pie (dos acciones) y `alert-dialog` destructivo; hoja móvil con contenido y acciones; diálogo con contenido largo (desplaza dentro, título y cierre visibles a 375).
6. **`admin/base/**` reutilizable:** además del badge, `empty-state`, `error-notice` (con «Reintentar»), `loading-skeleton` (variantes lista, tabla y formulario) y `page-header` (título y acciones), con textos por *props* o de `common.ts` y prueba Vitest de cada uno. Es lo que pide el título de la tarea («componentes base del panel»); el catálogo debe **usarlos**, no repetir el marcado.
7. **`status-badge`:** es código de producción y hoy importa `devuiText`. Sus textos van a `common.ts` (o los recibe); nada de producción importa `ui-text/devui`.
8. **Tabla vacía:** con `ui/table` y la celda alineada con el encabezado (hoy `p-sm` contra `p-md`), y otra con 3 filas (título largo, badge, fecha, menú de acciones) que a 375px no desborde la página.
9. **Capturas:** el diálogo y la hoja en `fullPage` salen cortados (velo a media página). `captureShot` acepta `fullPage: false` (por defecto sigue igual) y esos estados se capturan en la ventana. `movimiento-reducido` es idéntica a `dialogo` y no demuestra nada: cámbiala por una aserción E2E (duraciones o animaciones efectivas con `reducedMotion: 'reduce'`) y quita su captura. Nuevas capturas: catálogo completo, diálogo, alerta destructiva, hoja, menú abierto, foco claro y oscuro (recortadas o de ventana, para que se vean).
10. **E2E:** recorrido solo con teclado (Tab, Enter, Escape, flechas en pestañas y menú; foco atrapado y devuelto en diálogo, alerta y hoja), objetivos ≥ 44px en 375 (compruébalo midiendo los interactivos), sin desborde horizontal en 375 y 1280, y que una `sections/tNN-*.svelte` aparezca con su ancla `#tNN` (puede ser `sections/t04-…svelte`, propia). `test:e2e t04` debe pasar a la primera con el servidor frío.
11. **Limpieza:** `max-w-admin-max` en vez de `max-w-page-max` (es referencia del panel) e índice con anclas arriba para navegar. Puedes partir el catálogo en varios `sections/_*.svelte`.

Aplica otra vez el protocolo de skills (§5) sobre el resultado y actualiza `## Skills`. **Mira cada captura.** Defectos que encuentres en `ui/**`: no los corrijas; lístalos con reproducción en el checkpoint.

Verificación: `pnpm --filter @fo/web check && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && pnpm --filter @fo/web test:e2e t04 && scripts/frontend/screenshots.sh T04 && scripts/frontend/screenshots.sh T04 --check && pnpm build && FO_TASK=T04 pnpm --filter @fo/web test:e2e t04 --project=preview && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`. Borra de la evidencia las capturas que ya no se declaren. Commits, checkpoint con cabecera al día y aviso: `hc send t6g "T04 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T04.md"`.
