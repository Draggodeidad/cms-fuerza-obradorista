# T20 — Checkpoint de reviewer

- Fecha: 2026-12-03 11:19 CST (America/Mexico_City)
- Feature: 004-frontend-mvp
- Estado: en-curso
- Rama: `feat/004-t20-post-editor` · base: `cceb9e0` · HEAD: `f1bc254`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T20`
- Coordinador: t6g

## Avance
- Verificados encargo, rol, rama y worktree. Concord informa coincidencias de directorio con otras tareas; los archivos de checkpoint son distintos y el implementer de T20 está detenido según el encargo.
- Pendiente: revisión de contrato, diseño y pruebas.

## Avance de revisión
- Diff y commits dentro del alcance. La captura móvil abre explícitamente la hoja; la captura de requisitos simula faltantes de título y resumen aunque la semilla los contiene.
- `screenshots.sh T20 --check`: correcto. `impeccable context` correcto y `detect --json`: `[]`.
- Pruebas unitarias, tokens/presupuesto y E2E en curso.

## Hallazgos — veredicto: cambios

1. **Bloqueante — pérdida de cambios al cambiar estado**, `apps/web/src/lib/components/admin/post-editor/post-editor.svelte:432` y `:460`. Reproducción: editar título o cuerpo sin guardar y archivar, despublicar o restaurar; solo publicar llama a `save`, y la respuesta de la transición pasa a `apply`, que sustituye los valores y el baseline por los del servidor. La confirmación de archivo no advierte que se perderá el texto. Guardar primero o conservar los cambios locales y su estado pendiente; cubrir las tres transiciones con cambios.
2. **Bloqueante — portada inexistente sin resaltado visible**, `apps/web/src/lib/components/admin/post-editor/post-editor.svelte:614`. Ante `details.mediaIds` con el ID de portada se fija `aria-invalid`, pero el botón no tiene estilo de error ni mensaje asociado; el aviso general no identifica cuál imagen falló. Reproducir interceptando PATCH con ese ID y abrir Detalles. Añadir indicación visible y accesible junto a portada, como se hace en el cuerpo, y probarla.
3. **Bloqueante — foco del error de categoría**, `apps/web/src/lib/components/admin/post-editor/post-editor.svelte:155` y `:575`. Si `details[].path` o `details.fields` indica `categoryId`, el código busca `post-categoryId`, pero el control se llama `post-category`; en móvil tampoco abre la hoja. Reproducir devolviendo un error de categoría al guardar. Mapear explícitamente el campo al ID real, abrir la hoja y enfocar el control.
4. **Bloqueante — hoja móvil repite el mismo texto tres veces**, `apps/web/src/lib/components/admin/post-editor/post-editor.svelte:539` y `:821`. Abrir Detalles a 375 px: título, descripción y encabezado dicen «Detalles». Usar un título y una descripción útil o visualmente oculta, sin repetir el encabezado interior. Es un problema visual evidente del estado solicitado.
5. **Bloqueante — evidencia móvil de portada incompleta**, `apps/web/e2e/shots/t20.shots.ts:188` y `apps/web/src/lib/components/admin/post-editor/post-editor.svelte:595`. La captura `borrador-375.jpg` muestra el encabezado Portada seguido de una zona blanca, aunque la captura de escritorio muestra la imagen. El guion abre la hoja y captura sin esperar la carga de la imagen. Esperar imagen decodificada y generar evidencia verificable; comprobar también la presentación real en móvil. No se ha demostrado que la imagen permanezca blanca tras cargar.
6. **Sugerencia — espacio y consistencia del selector**, `apps/web/src/lib/components/admin/post-editor/post-editor.svelte:575`. En escritorio el hueco tras la ayuda del slug se debe al espacio reservado para el error vacío en `admin/editorial/slug-field.svelte:63`; Categoría usa un select nativo distinto de `ui/select`. Reducir el espacio vacío y evaluar el componente compartido respetando su alcance.

## Comprobaciones adicionales
- El estado inicial móvil no abre la hoja: `detailsOpen` inicia en `false`; el guion abre Detalles para las capturas de borrador, publicada y archivada. La imagen de portada en blanco es evidencia incompleta, no prueba concluyente de fallo permanente.
- Requisitos de la captura son simulados: `t20.shots.ts` devuelve título y resumen faltantes aunque la semilla los contiene. Los enlaces a título y resumen apuntan a controles existentes; los de categoría y portada abren la hoja en móvil. El caso de alt abre edición de imagen. No se verificó cada enlace mediante interacción individual en navegador.
- Badge: se usa `StatusBadge` con variante `draft`; el fondo coincide con el fondo general en escritorio, por eso parece texto suelto. Revisar contraste visual del badge en ese contexto.
- El chunk de Tiptap es importado dinámicamente por el editor; el código también se usa en la ruta de desarrollo `dev/ui`. No se verificó la red de todas las rutas. El chunk generado mide 121097 bytes gzip; no hay referencia directa en nodos de ruta y el presupuesto pasa.
- El componente tiene 936 líneas; no se solicita división por tamaño exclusivamente. Los defectos anteriores son concretos.
- La revisión estática confirma PATCH diferencial con `updatedAt`, actualización en `apply`, respaldo validado, guardado previo a publicación, handoff y control de rol para borrar. No se ejecutaron individualmente todos los casos de error del contrato.

## Pruebas
| Comando | Resultado |
|---------|-----------|
| `pnpm --filter @fo/web test` | 27 archivos, 75 pruebas correctas |
| `scripts/frontend/check-tokens.sh` | correcto |
| `node scripts/frontend/bundle-budget.mjs` | correcto; advertencia preexistente de password-form |
| `FO_TASK=T20 pnpm --filter @fo/web test:e2e t20- --workers=2` | 14 correctas, incluye axe |
| `scripts/frontend/screenshots.sh T20 --check` | correcto; comprueba existencia, no calidad visual |
| `ss -ltn 'sport = :5220'` | puerto libre al terminar |

## Skills
⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
|-------|---------------|-----------|
| Taste Skill | Bordes, sistema, teclado, copy y capturas 375/1280 | Duplicación y evidencia móvil señaladas; selector y espacio como sugerencia. |
| Impeccable | context, craft-floor, audit, critique secuencial y detect | `detect --json`: `[]`; accesibilidad 2/4, rendimiento 3/4, tema 3/4, responsive 2/4, integridad 2/4 por hallazgos y límites indicados. |
| Emil Kowalski | review-animations y estándares: foco, interrupción y movimiento | Sin hallazgo específico de movimiento; foco de categoría reportado. |

- Corregido: nada, rol reviewer.
- Descartado: cambio de curvas de salida; prevalece DESIGN.md. No se pide dividir por número de líneas.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

## Estado final
- Estado: hecho; revisión requiere cambios. Sin commits ni cambios de código.
- Siguiente acción: coordinador verifica hallazgos y devuelve bloqueantes al implementer.

## Ronda 2

### Checkpoint inicial
- Fecha: 2026-12-03 11:28 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · tarea: T20 · rol: reviewer · estado: en curso
- Rama: `feat/004-t20-post-editor` · worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T20` · base: `f1bc254` · HEAD esperado: `230cc55`
- Pendiente sin commit: este checkpoint; evidencia propia autorizada si se genera. Pruebas: pendientes. Bloqueo: ninguno.
- Siguiente acción: revisar diff y ejecutar pruebas del encargo. Coordinador: t6g; sesión Concord: `codex:c8b821e2`.

### Avance
- Diff y alcance revisados; guardado previo y mapa de foco presentes. Pruebas unitarias: 27 archivos y 75 pruebas correctas; tokens: correcto. E2E en curso.
- Siguiente acción: comprobar avisos, fallo de transición, concurrencia y evidencia visual.
- Inspeccionadas capturas de borrador 375/1280, error de portada 375/1280 y categoría 375: portada visible, superficie y mensajes presentes. Hallazgo estático: dos toasts de éxito por transición con guardado previo (`save` y `transition`).
- `apply` conserva la respuesta PATCH completa y el siguiente PATCH usa `post.updatedAt`; las transiciones envían `{}` y la API lee su propia versión, no recibe `updatedAt`. `busy` se libera antes de la transición y el componente de transición usa `finally`; falta prueba dinámica del fallo.

### Hallazgo — veredicto: cambios
1. **Bloqueante — dos avisos de éxito por una transición con cambios**, `apps/web/src/lib/components/admin/post-editor/post-editor.svelte:437` y `:472`. Reproducción: editar el título y archivar, despublicar, restaurar o publicar con éxito; `transition` llama a `save`, que muestra «Cambios guardados.», y después muestra otro toast con el resultado de la transición. Corrección: permitir guardado silencioso cuando es parte de una transición y mostrar un único aviso final; agregar prueba que cuente los toasts.

### Comprobaciones y límites
- Las 26 E2E incluyen persistencia de título al archivar, despublicar y restaurar, y foco de categoría y portada a ambos tamaños. El código detiene la transición si falla el guardado; la prueba existente no cubre cada fallo posible.
- Por inspección, `save` libera `busy` antes de iniciar la transición y `transitions.svelte` libera su propio estado en `finally`. `apply` guarda la respuesta PATCH completa, cuyo `updatedAt` se usa para el próximo PATCH; los endpoints de transición reciben `{}` y no aceptan ese campo. No se demostró dinámicamente el escenario de transición fallida seguido de edición.
- Se intentó interceptar un fallo de publicación tras guardar: el PATCH tuvo éxito, pero la espera del texto de error inyectado no se completó; se interrumpió la comprobación y se eliminó la nota propia como admin (204). No se afirma resultado dinámico para el indicador o el mensaje en ese caso.
- Las capturas existentes verificadas muestran portada decodificada en móvil, hoja sin encabezado repetido, superficie de escritorio y errores de portada/categoría. La asociación y el foco pasan las E2E. No se generaron capturas propias.

### Pruebas
| Comando | Resultado |
|---------|-----------|
| `pnpm --filter @fo/web test` | 27 archivos, 75 pruebas correctas |
| `scripts/frontend/check-tokens.sh` | correcto |
| `FO_TASK=T20 pnpm --filter @fo/web test:e2e t20- --workers=2` | 26 correctas |
| Comprobación adicional interceptada | incompleta; nota propia eliminada con 204 |

### Skills
- SDD y local-dates: procedimiento de reviewer y registro local. Se conserva la sección `## Skills` de la ronda 1; revisión visual de los cambios solicitados, sin nuevas auditorías completas de diseño.

### Estado final
- Fecha: 2026-12-03 11:31 CST (America/Mexico_City)
- Estado: hecho; veredicto **cambios**. Sin commits, sin cambios de código. Pendiente sin commit: este checkpoint. Bloqueo: ninguno.
- Siguiente acción: coordinador verifica el toast duplicado y devuelve el cambio; cubrir fallo de transición y guardado posterior con E2E.
