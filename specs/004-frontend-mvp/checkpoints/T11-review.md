# T11 — Checkpoint de reviewer

- Fecha: 2026-12-02 11:36 CST (America/Mexico_City)
- Feature: 004-frontend-mvp
- Tarea: T11
- Rol: reviewer
- Estado: en-curso
- Rama: `feat/004-t11-media-picker`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T11`
- Commit base: `fd6e555`
- Último commit: `09d2050`
- Terminal coordinador: `t6g` · Sesión Codex: `codex:8ed79493`

## Avance
- [x] Encargo, instrucciones de rol, rama y worktree verificados.
- [ ] Revisar contrato, diseño y pruebas.

## Pruebas
Pendientes.

## Bloqueo
Ninguno.

## Siguiente acción
Leer documentos y revisar diff.

## Avance de revisión
- Diff y alcance revisados; HEAD coincide con el encargo. Vitest: 22 archivos, 59 pruebas aprobadas. `scripts/frontend/check-tokens.sh`: aprobado. El intento `pnpm --filter @fo/web check-tokens` falló porque no existe ese script; se usó el comando del plan.
- Fotografías existentes de biblioteca en 375 y 1280 inspeccionadas; revisión de contrato y e2e en curso.

## Hallazgos

**Veredicto: cambios.** Los siguientes hallazgos bloquean la entrega:

1. **Bloqueante — avisos de contenido se pierden entre ediciones** — `apps/web/src/lib/components/admin/media-picker/media-picker.svelte:126`. Cambia el alt de una imagen usada en una nota publicada; antes de actualizar la nota edita solo el crédito de otra imagen (o de la misma). El segundo PATCH devuelve `staleContent: []` y `stale = content` borra el aviso pendiente; también se borra al cerrar el selector (línea 57). El HTML publicado conserva el alt anterior sin aviso. Acumular los pendientes por tipo/ID y entregar su estado al consumidor o resolverlo explícitamente antes de cerrar; retirar solo los realmente atendidos.
2. **Bloqueante — resultados de re-render obsoletos o engañosos** — `apps/web/src/lib/components/admin/media-picker/stale-notice.svelte:26`. Ejecuta una actualización de notas y después una de sitio que falle: `result` conserva el éxito previo junto al error. Si falla una tanda de notas, se muestra igualmente «Actualizadas: 0. Omitidas: 0» sin indicar cuántas quedaron sin procesar; además la API permite éxito parcial dentro de una tanda fallida. Reiniciar el resultado al iniciar cada operación y distinguir fallo/resultado parcial y elementos no confirmados; no afirmar que terminaron todos.
3. **Bloqueante — resultados antiguos seleccionables bajo una búsqueda fallida o en carga** — `apps/web/src/lib/components/admin/media-picker/media-picker.svelte:76` y `:172`. Tras cargar imágenes, busca otro término y retrasa o falla el GET: el estado anuncia carga/error pero la rejilla anterior sigue activa, por lo que se pueden seleccionar resultados que no corresponden a la consulta. Ocultar o deshabilitar los elementos mientras no corresponden a la consulta y presentar el estado de error sin datos obsoletos como si fueran actuales.
4. **Bloqueante — pestañas sin semántica ni teclado de pestañas** — `apps/web/src/lib/components/admin/media-picker/media-picker.svelte:142`. Abrir el selector y enfocar Biblioteca: flechas no cambian a Subir nueva, los controles se anuncian como botones pulsables independientes. DESIGN exige dos pestañas y el encargo pide `ui/tabs`. Usar tablist/tab/tabpanel y navegación con flechas, conservando foco visible.
5. **Bloqueante — jerarquía y selección poco claras** — `apps/web/src/lib/components/admin/media-picker/media-picker.svelte:136`, `:180` y `:194`. En las capturas 1280 el diálogo mide aproximadamente 480 px y desperdicia espacio; las acciones de edición de tres líneas dominan las miniaturas, y al seleccionar solo aparece texto bajo el nombre. En 375 la misma acción ocupa altura considerable. Ampliar la biblioteca en escritorio y sus columnas, dar a la tarjeta seleccionada borde y marca visibles además del texto, y reducir la acción de edición a un control con nombre accesible completo. `aria-pressed` sí existe y la prueba confirma su cambio; no se comprobó el anuncio con lector de pantalla.
6. **Bloqueante — huecos y paginación sin contexto** — `apps/web/src/lib/components/admin/media-picker/media-picker.svelte:166`, `:206` y `apps/web/src/lib/components/admin/media-picker/media-edit.svelte:104`. En capturas 375 y 1280 hay unos 90 px vacíos tras búsqueda y otro hueco antes de los botones de edición; la paginación solo dice «Página 1» aunque se conoce `total`. Reservar espacio sin huecos excesivos y mostrar rango/total conforme a DESIGN.
7. **Bloqueante — nombres accesibles ambiguos o vacíos** — `apps/web/src/lib/components/admin/media-picker/media-picker.svelte:189` y `:194`. Cuando `originalName` es null y `altText` vacío, el botón de selección no tiene nombre; todos los botones de edición tienen exactamente el mismo nombre sin identificar la imagen. Reproducir con medios sin nombre/alt o varias imágenes; aportar una etiqueta alternativa identificable y nombre contextual para editar.

## Contrato y límites de verificación
- GET usa `q` recortado, `page` y `pageSize=20`; PATCH envía campos permitidos, límites 1000/500 y `credit: null`, comprueba cambios, muestra el mensaje de `EDIT_CONFLICT` y delega 401 a A-07. Re-render de notas usa lotes de 50 y `updated`/`skipped`; el de sitio solo se ofrece al admin. `requireAlt`, `exclude`, selección múltiple y subida confirmada están implementados. Una subida `unconfirmed` muestra aviso y no se selecciona sin respuesta; no se probó ese caso en navegador. Las cabeceras exponen `onselect` siempre como arreglo, `userId` obligatorio y `isAdmin` opcional: los consumidores deberán respetarlo.
- Teclado: prueba automatizada confirma Space y `aria-pressed`; no verifica recorrido completo, flechas, retorno de foco ni Escape entre diálogos. La prueba comprueba tamaño de botones habilitados y ausencia de desborde del documento en un estado, no de todos los estados. No se realizó una pasada manual de lector de pantalla ni una comprobación propia de diálogo sobre diálogo; queda pendiente para la siguiente revisión. No se crearon capturas propias; se inspeccionaron las capturas existentes de biblioteca en ambas anchuras, no todos los estados.
- Las pruebas no cubren 401, subida no confirmada, fallos parciales, ni acumulación de avisos. El diff no muestra cambios de código fuera del alcance previsto del implementer.

## Pruebas
- `pnpm --filter @fo/web test -- --run`: 22 archivos y 59 pruebas aprobadas.
- `scripts/frontend/check-tokens.sh`: aprobado. El intento `pnpm --filter @fo/web check-tokens` falló: no existe ese script.
- `FO_TASK=T11 pnpm --filter @fo/web test:e2e t11- --workers=2`: 12 aprobadas, incluye axe en el estado cubierto.
- `scripts/frontend/screenshots.sh T11 --check`: aprobado. Puerto 5211 cerrado al finalizar.

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
|---|---|---|
| Taste Skill | bordes, sistema, teclado y ritmo | Problemas de jerarquía y espacio detallados arriba. |
| Impeccable | context, craft-floor, audit y critique A/B en un contexto; `detect --json` | Detector `[]`; auditoría parcial: accesibilidad 1/4, rendimiento 3/4, tema 3/4, responsive 2/4, integridad 1/4. Puntuaciones limitadas a evidencia revisada; faltan estados manuales. |
| Review animations | SKILL y STANDARDS, inspección de composición | Los componentes heredan el diálogo común; no se verificó movimiento ni reduced motion en navegador. |

- Corregido: nada; revisión de solo lectura.
- Descartado: cambios de identidad, colores, tipografía o animación que contravengan DESIGN.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

## Cierre
- Fecha: 2026-12-02 11:38 CST (America/Mexico_City)
- Estado: hecho, con cambios solicitados y límites de verificación arriba.
- Archivo sin commit: `specs/004-frontend-mvp/checkpoints/T11-review.md`.

## Segunda revisión — 2026-12-02 15:17 CST (America/Mexico_City)

- Estado: en curso; rol reviewer; rama `feat/004-t11-media-picker`, worktree `004-T11`, base `fd6e555`, HEAD `43e1773`; coordinador `t6g`, sesión `codex:e2be0181`.
- Alcance pendiente sin commit: este checkpoint y capturas propias en `evidence/T11/review-2/`.
- Pruebas: pendientes. Bloqueo: ninguno. Siguiente acción: leer contrato, diff y skills de revisión.

- Avance: diff revisado; cambios de código en alcance, más checkpoint del implementer y capturas. Vitest: 22 archivos, 59 pruebas aprobadas; `scripts/frontend/check-tokens.sh`: aprobado. Playwright en curso. Detector Impeccable: `[]`. Siguiente acción: completar E2E, capturas y comprobación de intermitencia.

### Resultado de los siete bloqueantes

**Veredicto: cambios.**

1. **Resuelto:** `media-picker.svelte:142–153` fusiona por tipo e ID y expone `bind:stale`; `t11-review.e2e.ts:51–74` cambia alt, luego crédito y cierra. Sin la fusión/reten­ción anterior fallan las dos comprobaciones de «Nota pendiente». El consumidor debe conservar y mostrar el estado enlazado, como demuestra `t11-media-picker.svelte:46–65`.
2. **Resuelto:** `stale-notice.svelte:27–86` reinicia resultados, distingue errores y cuenta sin confirmar. `t11-review.e2e.ts:75–120,227–259` fuerza fallo de segunda tanda y fallo de sitio después de notas; el código anterior conservaría el resultado y no contaría la tanda pendiente. La API puede haber procesado parte de una tanda fallida: se mantiene completa como no confirmada.
3. **Resuelto:** `media-picker.svelte:177–195` oculta la rejilla mientras cambia la consulta, carga o falla; `t11-review.e2e.ts:122–140` retiene y falla la petición y exige ausencia de la tarjeta anterior, lo que falla con el código previo.
4. **Resuelto:** `media-picker.svelte:165–171` usa Tabs de Bits UI; `t11-review.e2e.ts:141–147` comprueba roles, flecha, foco y panel. Los botones anteriores no satisfacen esos roles ni la flecha.
5. **Resuelto:** capturas propias `review-2/seleccion-375.png` y `seleccion-1280.png`: diálogo de ancho completo en móvil y aproximadamente 640 px en escritorio; dos y cuatro columnas previstas, selección con borde, marca y texto, edición con icono. `media-picker.svelte:203–246,339–345`. La captura contiene dos elementos, así que la cuarta columna se comprueba por `sm:grid-cols-4`, no con cuatro imágenes.
6. **Resuelto:** las mismas capturas muestran separación sin los huecos anteriores y «1–2 de 2»; `media-picker.svelte:250–277` calcula rango y total; `media-edit.svelte:104` ya no reserva el hueco de error. El código previo mostraba solo número de página.
7. **No resuelto por completo — bloqueante:** `media-picker.svelte:103–107,208–242`. Dos medios sin nombre ni alt creados el mismo día reciben el mismo nombre de selección y edición: `formatDate` solo aporta fecha. Reproducir con dos respuestas de medios con `originalName: null`, `altText: ''` y el mismo día; ambos botones de edición se anuncian igual. La prueba `t11-review.e2e.ts:149–170` usa un solo medio y comprueba únicamente que exista nombre, por lo que no detecta esta ambigüedad. Añadir identificador breve estable u otra característica que distinga cada medio y probar dos entradas coincidentes. El nombre vacío original sí está corregido.

### Intermitencia y alcance

La prueba `t11-picker.e2e.ts:201–225` pasó en ambos proyectos en la corrida propia. No se identificó causa demostrada: rutas simuladas son por página, cada prueba recibe página aislada, y el segundo `goto` crea estado nuevo; no hay evidencia de contaminación de `staleContent`. `t11-media-picker.svelte:9–15` fija el rol en `onMount`; el botón adquiere su manejador con la hidratación, pero la visibilidad de `#t11` no acredita explícitamente que la inicialización de rol haya terminado. Hipótesis a comprobar: arranque en frío/hidratación y navegación doble en `beforeEach` + prueba, no un diagnóstico confirmado. Reproducir con `FO_TASK=T11 pnpm --filter @fo/web test:e2e t11-picker --grep 'editor ve aviso' --workers=4 --repeat-each=30`, reiniciando el servidor entre rondas; para preview usar `FO_PREVIEW=1` y reiniciar preview entre rondas, teniendo en cuenta que utiliza 5411. Registrar traza y distinguir si falla al abrir, guardar o esperar el aviso antes de modificar código.

Diff `09d2050..43e1773`: componentes, textos, pruebas T11, catálogo y capturas en alcance; también incluye checkpoint del implementer, permitido por el flujo. Sin cambios de aplicación ajenos. No se hizo lectura manual con lector de pantalla.

### Pruebas y evidencia

- `pnpm --filter @fo/web test -- --run`: 22 archivos, 59 pruebas aprobadas.
- `scripts/frontend/check-tokens.sh`: aprobado.
- `FO_TASK=T11 pnpm --filter @fo/web test:e2e t11- --workers=4`: 26/26 aprobadas, incluye axe.
- `scripts/frontend/screenshots.sh T11 --check`: aprobado. Capturas propias de selección en ambas anchuras; puerto 5211 cerrado y comprobado con `ss`.

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
|---|---|---|
| Taste Skill | bordes, sistema, teclado y ritmo en capturas y código | Jerarquía y selección corregidas; ambigüedad de nombres pendiente. |
| Impeccable | context, craft-floor, mode-operate, audit y critique A/B; detect | Detector `[]`; evaluación limitada a estados revisados: accesibilidad 2/4, rendimiento 3/4, tema 3/4, responsive 3/4, integridad 3/4. |
| Review animations | SKILL y STANDARDS; inspección del diálogo compartido | Sin cambios de movimiento en diff; reduced motion no probado manualmente. |

- Corregido: nada, revisión de solo lectura. Descartado: alterar identidad o animación, fuera de DESIGN. Propuestas a DESIGN.md / AGENTS.md: ninguna. Questions skipped: encargo no interactivo.

### Cierre

- Fecha: 2026-12-02 15:19 CST (America/Mexico_City); estado hecho, cambios solicitados; bloqueo operativo ninguno.
- Sin commit: checkpoint y capturas `evidence/T11/review-2/`. Siguiente acción: distinguir los nombres de medios sin metadatos y revisar la prueba intermitente con trazas en frío.
