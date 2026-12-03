# T18 — Checkpoint de reviewer

- Fecha: 2026-12-02 20:21 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T18 · Rol: reviewer · Estado: en-curso
- Rama: `feat/004-t18-dashboard`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T18`
- Commit base: `01f29ef` · Último commit: `df0201a`
- Terminal Herdr: coordinador `t6g` · Sesión Codex: `01a239b4-e07a-7163-a003-17ac5cbbbf03`

## Avance
- [x] Encargo, rol y ubicación verificados.
- [ ] Revisar contrato, diseño y pruebas.

## Archivos pendientes (sin commit)
- Este checkpoint, en curso.

## Pruebas
- Pendientes.

## Bloqueo
Ninguno.

## Siguiente acción
Revisar el diff y los documentos del encargo.

### Avance 2026-12-02 20:22 CST (America/Mexico_City)
- Diff y alcance revisados; dos commits y archivos dentro del encargo. Contrato examinado; identificados posibles fallos de request-id en creación y desplazamiento al aparecer el error.
- Vitest: 22 archivos, 59 pruebas aprobadas. E2E y tokens en curso.
- Siguiente acción: terminar pruebas y contrastar capturas y estados.

### Avance visual 2026-12-02 20:22 CST (America/Mexico_City)
- Revisadas las ocho capturas comprometidas. En móvil, la carga reserva menos alto que cinco filas con título largo: la segunda tarjeta se desplaza al resolver la primera. El error de álbum también inserta contenido antes de ambas tarjetas. El espacio bajo el aviso y la tarjeta estirada en escritorio son consecuencia visible de la reserva y de la cuadrícula.
- `scripts/frontend/check-tokens.sh` y `scripts/frontend/screenshots.sh T18 --check`: aprobados.
- Siguiente acción: esperar E2E y cerrar hallazgos con líneas y severidad.

### Resultado 2026-12-02 20:23 CST (America/Mexico_City)
- Estado: hecho. Veredicto: **cambios**. Bloqueo operativo: ninguno.
- `FO_TASK=T18 pnpm --filter @fo/web test:e2e t18- t03- --workers=2`: 42 aprobadas, incluyendo axe en los estados con datos. `scripts/frontend/dev-env.sh T18`: completado. Puerto 5218 cerrado.
- Vitest: 59 aprobadas; tokens y comprobación de capturas aprobados. Las pruebas automáticas no cubren los desplazamientos ni el identificador de error del POST descritos abajo.
- Pendiente sin commit: este checkpoint. Sin cambios de código ni commits.

## Hallazgos

1. **Bloqueante — Falta request-id en errores de creación.** `apps/web/src/routes/admin/(session)/(panel)/(gated)/+page.svelte:71` y `:80`: ante un POST `/api/admin/albums` fallido con cabecera `x-request-id`, tanto el error estructurado como el inesperado muestran mensaje sin identificador. Reproducir interceptando el POST con 500, cabecera `x-request-id: ejemplo` y cuerpo `{ "error": { "code": "INTERNAL_ERROR", "message": "Error de prueba" } }`: el aviso no contiene `ejemplo`. Capturar y mostrar el identificador también para este POST, conservando el mensaje de API, y probar ambos formatos de error.
2. **Bloqueante — Controles se desplazan al cambiar estados.** `+page.svelte:109` y `:128`: el aviso de creación se inserta antes de las tarjetas y las mueve al fallar; además `min-h-sidebar` reserva solo 248 px para el listado, menos que cinco filas. En 375, comparar `carga-375.jpg` con `datos-375.jpg`: la tarjeta inferior baja al resolver recientes, especialmente con título largo. Una persona puede estar tocando «Ver todas» de borradores cuando cambia su posición. Reservar espacio acorde con los estados reales o rediseñar la disposición para mantener estables los controles; verificar posiciones durante carga, éxito y error de creación.

## Sugerencias

- `+page.svelte:128`: los ~75 px bajo el error móvil y el vacío aún mayor en estado vacío son espacio muerto visible. Afinar la reserva junto con la solución de estabilidad; reducirla sin resolver el desplazamiento empeoraría el problema.
- `+page.svelte:112` y `:153`: la cuadrícula estira borradores hasta la altura de recientes y el título largo ocupa cinco líneas en escritorio (más en móvil). Considerar `align-items: start` y un límite de líneas que preserve el título completo accesible; equilibrar con la estabilidad de la tarjeta inferior móvil.
- `apps/web/e2e/t03-session.e2e.ts:138`: `.first()` y `.last()` dependen del orden de avisos. Acotar el primer reintento a la sección de «Notas recientes» y el segundo al aviso de sesión. La adaptación conserva las intenciones originales de gate y navegación en las pruebas ejecutadas.

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
| --- | --- | --- |
| Taste Skill | Jerarquía, bordes, sistema, texto, teclado y objetivos táctiles; capturas en ambos tamaños. | Acciones claras y filas coherentes; se detectó desplazamiento y espacio muerto. |
| Impeccable | `context`, craft-floor, modo operate, auditoría y crítica A/B secuenciales; `detect --json` sobre la página: `[]`. | Accesibilidad 3/4, rendimiento 3/4, tema 4/4, responsive 2/4, integridad 2/4: reservas por verificar y fallos anteriores; axe y medidas de objetivos pasan. |
| Emil Kowalski | `review-animations` y estándares: Antes / Después / Por qué. | Antes: cambios de estado instantáneos; después: se mantienen sin animación añadida; por qué: no se necesita movimiento decorativo. Bloqueo de doble envío probado. |

- Corregido por reviewer: nada, revisión de solo lectura.
- Descartado: animación adicional y cambios de identidad, por DESIGN.md. La reserva no debe eliminarse sin proteger controles.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

## Siguiente acción
El coordinador verifica los bloqueantes y devuelve T18 al implementer para corregirlos y repetir la revisión.

## Ronda 2

### Inicio 2026-12-02 20:38 CST (America/Mexico_City)
- Estado: en curso. Rama y worktree verificados; base `df0201a`, HEAD esperado `dd39c08`.
- Alcance: revisión, este checkpoint y capturas propias. Sin cambios de código ni commits.
- Pruebas y comprobaciones visuales pendientes; sin bloqueo.

### Avance de revisión
- HEAD coincide; diff y alcance examinados. Vitest: 59 aprobadas; tokens: aprobado. E2E en curso.
- La prueba exploratoria con categoría larga mostró desbordamiento horizontal en 320 y 375 px; se verifica el comportamiento con texto aumentado y el cierre del aviso.

### Resultado 2026-12-02 20:40 CST (America/Mexico_City)
- Estado: hecho. Veredicto: **cambios**. Sin bloqueo operativo. Puerto 5218 cerrado.
- `pnpm --filter @fo/web test`: 22 archivos, 59 pruebas aprobadas. `scripts/frontend/check-tokens.sh`: aprobado. `FO_TASK=T18 pnpm --filter @fo/web test:e2e t18- t03- --workers=2`: 50 aprobadas.
- Ronda 1: identificador del POST corregido para respuestas estructuradas y no estructuradas, con pruebas; aviso ya no mueve tarjetas. La reserva de cinco filas estabiliza los casos probados, y se compactan las tarjetas de escritorio. T03 ahora acota los reintentos. Persisten espacio reservado en móvil y truncamiento de título: el texto completo está en el nombre accesible del enlace, pero no hay vía visual para leerlo sin abrirlo. Los nuevos problemas de legibilidad se detallan abajo.
- Capturas exploratorias sin commit: `specs/004-frontend-mvp/evidence/T18/review-2/texto-320.png` y `texto-375.png`. Se duplicó el tamaño de fuente y de interlínea mediante CSS para simular aumento de texto, no zoom completo del navegador.

### Hallazgos de ronda 2

1. **Bloqueante — Metadatos y título inaccesibles visualmente con texto ampliado y categoría larga.** `apps/web/src/routes/admin/(session)/(panel)/(gated)/+page.svelte:143`, `:175` y `:184`: la columna grid adquiere ancho intrínseco por los metadatos sin saltos; las filas de 96 px ocultan contenido. Reproducir interceptando `/api/admin/posts`, asignando a una categoría «Categoría de nombre muy largo para comprobar» y un título largo; en 320 y 375 px la fila mide 422 px y la fecha queda fuera de la pantalla. Al duplicar fuente e interlínea mide 819 px y el título y metadatos se solapan o recortan (capturas). Permitir que la columna encoja (`minmax(0,1fr)`/`min-w-0`), que metadatos envuelvan y que la fila crezca con el texto; mantener estabilidad sin ocultar información y verificar texto 200 % y reflow.
2. **Bloqueante — Aviso de error persistente sin cierre de teclado.** `apps/web/src/routes/admin/(session)/(panel)/(gated)/+page.svelte:98` y `apps/web/src/lib/components/ui/sonner/sonner.svelte:17`: provocar un 500 en POST de álbum; el toast tiene `aria-live="polite"`, pero carece de botón de cierre. Enfocar el toast y pulsar Escape lo deja visible; `duration: Infinity` lo conserva indefinidamente. Activar un botón de cierre etiquetado y accesible mediante Tab/Enter, o proporcionar otro mecanismo explícito de descarte; probarlo por teclado. La región viva está presente; no se ha comprobado el anuncio real con lector de pantalla.

### Comprobaciones adicionales
- Esqueleto: existe un único `role="status"` por tarjeta, y al terminar su carga el ancestro tiene `aria-hidden` y en escritorio `display:none`; no queda una copia accesible del esqueleto terminado. Las dos cargas simultáneas sí crean dos regiones con la misma etiqueta; no se verificó con lector de pantalla si se anuncian dos veces. Conviene distinguir sus etiquetas o consolidar el anuncio y probar con tecnología asistiva.
- Las pruebas de estabilidad solo usan texto normal y una nota larga; no cubren categorías extensas ni aumento de texto. La vista con datos normales y las ocho capturas del implementer no prueban esos límites.
- `## Skills` de la ronda 1 se conserva. En esta ronda se aplicaron SDD y fechas locales; la revisión visual y de accesibilidad fue exploratoria, sin auditoría completa con lector de pantalla.
- Pendientes sin commit: este checkpoint y las dos capturas propias. Sin código modificado ni commits. Siguiente acción: el coordinador verifica los hallazgos y devuelve la tarea para corrección.
