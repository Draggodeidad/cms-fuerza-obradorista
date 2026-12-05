# T13 — Checkpoint de reviewer

- Fecha: 2026-12-01 10:33 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T13 · Rol: reviewer · Estado: en-curso
- Rama: `feat/004-t13-reorder`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T13`
- Commit base: `4a3ee4eda78933b873100acd379d54ca110bf765` · Último commit: `c8e883492cb3b100ca1f7a66185ac4f5c241ad40`
- Terminal coordinador: `t6g` · Sesión Codex: desconocida

## Avance
- [x] Encargo, rol y ubicación verificados; Concord indica coincidencias de directorio con tareas T03/T04, sin coincidencia de archivo.
- [ ] Revisar contrato, diseño y pruebas.

## Archivos pendientes (sin commit)
- Este checkpoint, en curso.

## Pruebas
Pendientes.

## Bloqueo
Ninguno.

## Siguiente acción
Leer documentos y skills del encargo y revisar el diff.

### Avance intermedio
- 2026-12-01 10:34 CST (America/Mexico_City): diff y contrato revisados; Vitest 11 archivos / 22 pruebas en verde; `scripts/frontend/check-tokens.sh` en verde; `pnpm --filter @fo/web test:e2e t13-` 6 en verde, 2 omitidas por plataforma. `impeccable detect` devuelve `[]`. Pendiente: evaluar carreras y cerrar hallazgos; comprobar cierre del puerto.

## Hallazgos adicionales

**Veredicto: cambios.** Además de los cinco puntos ya comunicados por el coordinador, se identificaron los siguientes por inspección del código; los escenarios de concurrencia requieren pruebas de regresión en un consumidor controlado.

1. **Bloqueante — cambios externos durante el guardado pisan el resultado** (`apps/web/src/lib/components/admin/reorder/reorder.svelte:32`, `:49`, `:59`). Reproducción: iniciar guardar `[B,A]`, y antes de resolver sustituir `items` por una copia externa `[A,B]` (por ejemplo, al actualizar datos de una fila). Al resolver correctamente, `previous` se fija en `[B,A]`, pero `finally` reemplaza ambos arreglos por `pendingItems` `[A,B]`; la UI vuelve al orden viejo aunque el servidor aceptó el nuevo. Si falla también se sustituye la devolución por los datos pendientes, aunque el aviso afirma que se restableció el orden anterior. Definir reconciliación por identidad y versión, preservar el orden confirmado o resolver conflicto explícitamente, y probar éxito y fallo con cambios externos.
2. **Bloqueante — actualizar elementos mientras se arrastra rompe la instantánea** (`reorder.svelte:32`, `:85`, `:88`). Reproducción: levantar un elemento y reemplazar `items` en el padre antes de soltar. El efecto reemplaza `ordered` y `previous` aunque haya arrastre activo, eliminando el marcador temporal que usa la librería; al finalizar, el orden emitido puede perder el elemento levantado o ignorar el movimiento. La implementación de la librería (`pointerAction.js:289`) solo reemplaza por el original el elemento marcado como sombra. Diferir o cancelar el arrastre de forma explícita y reconciliar las actualizaciones, con pruebas de adición, eliminación y modificación durante el gesto.
3. **Bloqueante — la sombra se entrega al snippet como si fuera un elemento real** (`reorder.svelte:85`, `:125`, `:139`). Durante un arrastre por puntero, la librería inserta una copia marcada `isDndShadowItem` con id `id:dnd-shadow-placeholder-0000`; el componente la renderiza con el snippet y botones normales. En T23 un snippet con campos o acciones de foto recibe ese id ficticio y duplica controles; al interactuar puede operar sobre un identificador inexistente. Renderizar una representación inerte de la sombra, con el indicador recomendado por la librería, sin pasarla como elemento editable ni permitir acciones; probar con contenido interactivo.
4. **Bloqueante — foco en una acción ajena al mover al extremo** (`reorder.svelte:69`). Reproducción: usar un snippet con un botón propio antes de los controles de ordenar y mover el último elemento al primer lugar con “Mover antes”. Ese botón queda deshabilitado por estar en el extremo y el fallback selecciona el primer `button:not(:disabled)` de toda la fila: el botón del snippet, no “Mover después”. Seleccionar explícitamente el control opuesto de ordenación, y probar con el contenido interactivo de fotos/redes.
5. **Bloqueante — errores consecutivos idénticos no se anuncian de nuevo** (`reorder.svelte:53`, `:103`). Reproducción: hacer fallar dos intentos consecutivos de guardar: ambos asignan el mismo texto a `announcement`, sin cambio del contenido del live region la segunda vez; el lector de pantalla puede no anunciar el segundo fallo. Vaciar el anuncio y esperar un ciclo antes de volver a emitirlo, y cubrirlo con una prueba que observe las mutaciones.

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
|---|---|---|
| Taste Skill | §5: bordes, sistema, teclado, textos y tamaños; capturas propias de lista/rejilla | Bordes consistentes en ejemplos; teclado y contenido interactivo presentan los hallazgos arriba. |
| Impeccable | context, craft-floor, audit, critique A/B y `detect --json` | Detector `[]`. Evaluación limitada: accesibilidad 1/4, rendimiento 2/4, tema 3/4, responsive 2/4, integridad 1/4; la baja refleja defectos constatados o falta de cobertura, no una medición de rendimiento. |
| Emil / review-animations | Checklist, STANDARDS, revisión de gesto y movimiento | Bloqueo por movimiento ya informado por coordinador; tabla abajo. |

| Antes | Después | Por qué |
|---|---|---|
| Sin elevación ni recolocación animada (`reorder.svelte:119`) | Elevación 2px y recolocación con `enter`, según DESIGN.md; sin transformaciones en reduced motion | Comunicar el objeto levantado y cumplir la regla del sistema. |

- Crítica: la instrucción y los botones son claros; los dos controles por fila aumentan la longitud, pero están prescritos. No se propone otra tipografía, color ni animación adicional. No se corrigió código: rol reviewer. Questions skipped: encargo no interactivo.
- Límites: las capturas propias comprueban ejemplos de tres elementos con texto, no fotos, 50 elementos ni etiquetas largas. No se verificaron en un consumidor real los cambios externos, desmontaje, scroll táctil/autoscroll ni foco tras arrastre con ratón; son riesgos pendientes de prueba, no resultados positivos. La lista vacía y de un elemento tampoco se ejercitaron. Las capturas no verifican por sí solas lector de pantalla ni dispositivo físico.

## Cierre
- Fecha: 2026-12-01 10:35 CST (America/Mexico_City) · Estado: hecho · Bloqueo: ninguno.
- Pruebas: `pnpm --filter @fo/web test` 22/22; `scripts/frontend/check-tokens.sh` verde; `pnpm --filter @fo/web test:e2e t13-` 6 aprobadas, 2 omitidas por plataforma; `impeccable detect --json` sin resultados. Puerto 5213 cerrado.
- Archivos sin commit: este checkpoint y capturas propias en `evidence/T13/review/`. Sin cambios de código ni commits.
- Siguiente acción: coordinador reproduce y clasifica los hallazgos, y solicita correcciones y pruebas de regresión al implementer.

## Segunda pasada

- Inicio: 2026-12-02 00:17 CST (America/Mexico_City). Estado: en curso.
- Rama y worktree verificados; HEAD `5211e14`. Concord informa coincidencias solo de directorio con otras tareas, sin coincidencia de archivo.
- Pendiente: documentos, revisión del delta, pruebas y capturas.

### Resultado de la revisión

**Veredicto: cambios.**

**Bloqueante — el guardado recupera el foco aunque la persona ya lo haya movido** (`apps/web/src/lib/components/admin/reorder/reorder.svelte:160`, `:176`). Reproducción en `/dev/ui`: activar «Mover después: Asamblea» y, mientras aparece «Guardando orden…», enfocar «Actualizar elementos». Al resolverse la promesa, el foco salta sin intervención a «Mover después» de Asamblea; comprobado con Playwright (`before Actualizar elementos`, `after Mover después`). Una petición lenta puede interrumpir el trabajo en cualquier otro campo o botón del consumidor T23/T25. Restaurar foco solo si sigue perteneciendo al control que inició la operación o si se perdió por el cambio, sin arrebatárselo a otro control; cubrir éxito y fallo con foco movido durante la espera.

**Sugerencia — el ejemplo no implementa el contrato que documenta** (`apps/web/src/routes/dev/ui/sections/t13-reorder.svelte:19`). `save` guarda `savedIds` pero nunca actualiza `items`; tras reordenar, la rejilla vecina conserva el orden anterior y una actualización posterior del padre puede restablecerlo. Es una demostración, pero T23/T25 podrían copiar un patrón contrario al contrato de `reorder.svelte:20`. Actualizar `items` con el orden confirmado y adaptar el escenario de prueba de cambios externos.

### Comprobación de hallazgos anteriores

1. Cambios durante guardado: corregido para instantáneas externas durante la promesa; `reconcile` conserva orden de éxito o anterior de fallo, aplica datos nuevos, altas y bajas. Vitest y E2E verifican ambos resultados. El padre debe confirmar `items`, como documenta el contrato.
2. Cambios durante arrastre: corregido para el caso ejercitado: se aplazan y concilian al soltar; E2E verifica éxito/fallo y Vitest altas/bajas y unicidad.
3. Sombra: corregido; hueco `inert` y `aria-hidden`, sin snippet ni botones, con pista de librería; E2E lo comprueba.
4. Foco al extremo: corregido para el caso anterior: selecciona explícitamente el otro control de ordenar y E2E lo verifica con botón propio del snippet. Persiste el nuevo problema asíncrono descrito arriba.
5. Anuncios repetidos: corregido mediante vaciado y `tick`; E2E observa dos mutaciones de error.

### Comprobación a–e del coordinador

- a. Elevación y sombra añadidas; `animate:flip` y 220 ms con curva equivalente a `enter`, reducidos a cero con preferencia reducida. Inspección de código y capturas del implementer; no medí curva en dispositivo físico.
- b. Asa y zona fuera de tabulación y sin teclado de la librería; E2E verifica Tab. Los botones ofrecen el camino de teclado.
- c. Capturas de levantado y botones móviles actualizadas; las capturas propias de reposo a 375 y 1280 muestran lista, rejilla, etiqueta larga y separación sin desborde evidente.
- d. Textos de demostración separados en `reorderDemoText`, importados por la sección.
- e. La demostración usa `ui/checkbox` con etiqueta.

### Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
|---|---|---|
| Taste Skill | §5: bordes, sistema, teclado, textos, objetivos y capturas | Sistema y separación coherentes; el salto de foco bloquea. |
| Impeccable | context, craft-floor, mode-operate, audit, critique A/B y detect | `detect --json`: `[]`. Auditoría cualitativa: accesibilidad 2/4 (foco), rendimiento 3/4, tema 3/4, responsive 3/4, integridad 2/4 (ejemplo y contrato); no son mediciones de rendimiento. |
| Emil / review-animations | Checklist y STANDARDS; gesto, duración, curva y reduced motion | `enter` y reduced motion coinciden por inspección; foco asíncrono requiere corrección. |

| Antes | Después | Por qué |
|---|---|---|
| Al resolver guardado se impone foco en la fila | Conservar foco si el usuario ya lo desplazó | Evita interrumpir otra tarea durante una operación asíncrona. |

- Descartado: más animación o cambio de curva de salida, por precedencia de `DESIGN.md`. Sin cambios de código por rol reviewer. Questions skipped: encargo no interactivo.
- Límites: capturas propias de reposo, no de gesto; capturas del implementer para estados. E2E simula táctil en Chromium, no dispositivo físico ni lector de pantalla. Scroll automático durante arrastre y cancelación táctil no fueron verificados; tampoco se probó un consumidor real T23/T25. `pointerZone` se revisó y los gestos básicos pasan, pero esos límites no constituyen aprobación de todos los casos.

### Cierre de segunda pasada

- Fecha: 2026-12-02 00:19 CST (America/Mexico_City) · Feature 004, T13, reviewer · Estado: hecho, veredicto cambios.
- Rama `feat/004-t13-reorder`, worktree indicado arriba, base `4a3ee4e`, HEAD `5211e14`; sin commits ni push.
- Pruebas: `pnpm --filter @fo/web test` 12 archivos y 26 pruebas aprobadas; `scripts/frontend/check-tokens.sh` aprobado; `FO_TASK=T13 pnpm --filter @fo/web test:e2e t13-` 19 aprobadas y 5 omitidas por plataforma; reproducción adicional de foco confirmada. Puerto 5213 cerrado (`ss`).
- Archivos sin commit: este checkpoint y capturas propias `evidence/T13/review/{375,1280}.png`.
- Bloqueo operativo: ninguno. Siguiente acción: coordinador verificar hallazgo de foco y encargar corrección con pruebas.
