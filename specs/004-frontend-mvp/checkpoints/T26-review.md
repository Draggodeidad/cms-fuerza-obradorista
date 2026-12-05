# T26 — Checkpoint de reviewer

- Fecha: 2026-12-03 23:42 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T26 · Rol: reviewer · Estado: en-curso
- Rama: `feat/004-t26-site-settings`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T26`
- Commit base: `314276e` · Último commit: `517e0d2`
- Terminal Herdr: desconocida · Sesión Codex: `01a23f92-9ce6-7033-886b-12bd53004448`

## Avance
- [x] Encargo, instrucciones y ubicación verificados. Solapamientos Concord solo por directorio de checkpoints; archivos distintos.
- [ ] Revisar contrato, diseño y pruebas.

## Archivos pendientes (sin commit)
- Este checkpoint, en curso.

## Pruebas
Pendientes.

## Bloqueo
Ninguno.

## Siguiente acción
Leer documentación del encargo y revisar el diff de `314276e..517e0d2`.

### Avance 2026-12-03 23:43 CST (America/Mexico_City)
- Diff y alcance revisados; sin archivos fuera del alcance declarado.
- `pnpm --filter @fo/web test`: 27 archivos, 75 pruebas aprobadas.
- `scripts/frontend/check-tokens.sh`: aprobado. `node scripts/frontend/bundle-budget.mjs`: aprobado.
- `FO_TASK=T26 pnpm --filter @fo/web test:e2e t26- --workers=2`: 22 aprobadas.
- Revisión visual inicial de todas las evidencias y lectura de implementación; falta reproducir las condiciones de carrera y comprobar barra fija.

## Veredicto: cambios

### Bloqueantes

1. **Respuesta de guardado pisa cambios posteriores — reproducido.** `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/sitio/+page.svelte:333` y `:341`. Retrasar el PUT, editar el nombre de nuevo mientras está pendiente y liberar la respuesta: `apply` sustituye el valor nuevo y `discard` borra el respaldo. El formulario permanece editable durante la petición. Con PUT interceptado, el segundo valor desapareció al responder. Conservar y reconciliar los cambios hechos después de capturar el objeto enviado, actualizar la base/versión sin borrar esos cambios, o impedir la edición durante la operación; probar respuesta tardía.
2. **Conflicto tardío cancela otra fila — reproducido.** `apps/web/src/lib/components/admin/categories/categories.svelte:88`, `:100`, `:110`, `:153`. Retener PATCH de una fila, pulsar Escape, editar otra fila y devolver 409: el `cancel()` de la respuesta antigua elimina la nueva edición. El mismo problema es posible con éxito y `cancel()` en `:91`. Asociar respuestas a la edición/solicitud que las originó o impedir cancelar/cambiar de fila mientras se resuelve; probar éxito y conflicto tardíos.
3. **Hueco vacío excesivo — reproducido visualmente.** `+page.svelte:467` y `:479`: el espacio reservado `min-h-3xl` más las separaciones deja ~100 px vacíos entre descripción y sección en las capturas 375 y 1280; en navegador móvil la distancia del fondo del título al selector fue 171 px. Mantener estable el aviso sin reservar un bloque tan alto, con geometría proporcionada y sin desplazar controles.
4. **Evidencia móvil incompleta — reproducido en `evidence/T26/portada-375.jpg` y otras capturas de página completa.** La barra fija se imprime sobre la etiqueta de imagen de portada; las capturas de conflicto muestran franjas de overlay y contenido bajo el diálogo por la composición de página completa. Capturar estados legibles con desplazamientos/encuadres adicionales, sin ocultar campos. En navegador a 375×812, al desplazar hasta el último campo su borde inferior quedó en y=732 y el botón fijo comenzó en y=752: en ese caso sí hay espacio inferior suficiente; la captura no demuestra que esté permanentemente inaccesible.
5. **Errores sin icono — reproducido en evidencia y deducido del código.** `apps/web/src/lib/components/admin/settings/text-field.svelte:60`, `image-field.svelte:49`, `apps/web/src/lib/components/admin/categories/categories.svelte:160` y `+page.svelte:480`. Los mensajes de campo, imagen y error general son texto rojo sin icono, contraviniendo `DESIGN.md:290`. Añadir icono accesible/decorativo junto al mensaje en todos estos estados.
6. **Diálogo creado por T26 no ocupa pantalla completa en móvil — deducido del código.** `+page.svelte:753` invoca `ConfirmDialog` sin `fullscreen`, cuyo valor predeterminado es `false`; reproducir con cambios y navegar fuera a 375 px. Pasar `fullscreen` como exige el encargo. Los diálogos de conflicto y sesión son compartidos y se anotan aparte.
7. **Request-id ausente en errores — deducido del código.** `+page.svelte:480` solo lo muestra para `NOT_FOUND`; `categories.svelte:50` y `:81` usan `fetch` sin capturarlo. Un error de servidor en guardado o categoría con cabecera `x-request-id` no la muestra. Conservar el identificador de la respuesta correspondiente y presentarlo en errores, incluidos los de fila.

### Componentes compartidos, fuera del bloqueo propio de T26

- `apps/web/src/lib/components/admin/dialogs/conflict-dialog.svelte` y `session-expired-dialog.svelte` usan `Dialog.Content` sin fullscreen móvil; la captura de conflicto muestra un diálogo centrado pequeño. Son componentes de T09; revisar en su tarea, no atribuir su implementación a T26.

### Contrato y límites de verificación

- Comprobados por código y E2E: seis secciones y query, selector móvil, PUT completo con versión y normalización de vacíos, validación y foco anidados, indicadores, tres imágenes, carga diferida de editores, respaldo de dos textos, conflictos, imagen inexistente, 401 conserva formulario, guardado por fila, Escape/Enter y permiso de editor. El diálogo compartido permite comprobar la sesión y volver a guardar; no se probó un inicio real de sesión expirado.
- `stale-notice`: cableado a rerender, conserva cambios y avisa si hay cambios; no se reprodujo una respuesta tardía de rerender/carga. `load()` aplica respuestas sin control de generación (`+page.svelte:250-273`), por lo que una carga tardía también podría pisar edición; requiere prueba dirigida. No se afirma cobertura completa de respuestas desordenadas.
- Request-id y estados de error: fallo indicado arriba. Las pruebas axe de T26 cubren el estado etiquetado `@axe`, no todos los diálogos y estados. No se verificaron todos los objetivos táctiles de cada diálogo; la prueba existente mide controles visibles de la pestaña Quiénes somos.
- Evidencias de las seis pestañas y estados solicitados inspeccionadas en 375/1280; el encuadre tiene los defectos indicados. Sin desborde en los estados cubiertos por E2E.
- No se guardaron datos reales: los PUT/PATCH de las reproducciones se interceptaron. Puerto 5226 cerrado.

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento o comando | Resultado |
|---|---|---|
| Taste Skill | Bordes, sistema, teclado, copy y revisión visual 375/1280 | Hueco y evidencia tapada; ver bloqueantes. |
| Impeccable | `context`, craft-floor, audit, critique A y B en secuencia, `detect --json` sobre archivos T26 | Detector `[]`; auditoría orientativa 2/4 accesibilidad, 3/4 rendimiento, 3/4 tema, 2/4 responsive, 2/4 integridad por hallazgos y cobertura limitada. |
| Review animations / Emil | Revisión de movimiento y estándares, sin cambios | T26 no introduce animación propia; diálogos compartidos fuera de alcance. |

- Corregido: nada; reviewer de solo lectura.
- Descartado: cambios de paleta, fuente y animación por DESIGN.md y reglas del proyecto.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

### Cierre 2026-12-03 23:44 CST (America/Mexico_City)
- Estado: hecho; veredicto cambios. Último commit revisado `517e0d2`; no se crearon commits.
- Pendiente sin commit: este checkpoint. Pruebas: Vitest 75/75, tokens y bundle aprobados, E2E 22/22; reproducciones manuales con respuestas interceptadas como arriba.
- Bloqueo: ninguno. Siguiente acción: coordinador verifica hallazgos y despacha correcciones T26; componente compartido se gestiona aparte.
