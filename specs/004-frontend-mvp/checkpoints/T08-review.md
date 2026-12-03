# T08 — Checkpoint de reviewer

- Fecha: 2026-12-02 11:42 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T08 · Rol: reviewer · Estado: en-curso
- Rama: `feat/004-t08-data-table`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T08`
- Commit base: `a23c748` · Último commit: `820343a`
- Terminal Herdr: desconocida · Sesión Codex: desconocida

## Avance
- [x] Encargo, rol, instrucciones generales, rama y worktree verificados.
- [ ] Revisar contrato y diseño; ejecutar pruebas y registrar resultados.

## Archivos pendientes (sin commit)
- Este checkpoint, en curso.

## Pruebas
- Pendientes.

## Bloqueo
Ninguno.

## Siguiente acción
Leer fuentes de diseño y diff; ejecutar pruebas del encargo.

## Avance de revisión
- Diff y commits dentro del alcance del implementer. HEAD coincide con el encargo.
- Vitest: 22 archivos, 59 pruebas aprobadas. `scripts/frontend/check-tokens.sh`: aprobado. E2E T08 con dos workers: 4 aprobadas, escritorio y móvil, incluye axe.
- Revisadas las capturas existentes de datos a 375 y 1280 y hoja a 375; el puerto 5208 quedó cerrado tras Playwright.

## Hallazgos

### Bloqueante 1 — páginas inválidas o fuera de rango aparentan un listado vacío
`apps/web/src/lib/components/admin/data-table/data-table.svelte:52` y `:183`; demostración `apps/web/src/routes/dev/ui/sections/t08-table.svelte:26`. Abrir `/dev/ui?page=99#t08`: hay 134 registros pero se muestra «Aún no hay resultados» y «Mostrando 0–0 de 134»; el usuario debe retroceder muchas páginas. Además `page=2abc` se interpreta como 2 en el componente y como 1 en la demostración; `pageSize=7` es válido para la API pero no figura entre las opciones y el selector no refleja el valor. Valores como `pageSize=999` quedan sin normalizar en la URL y el consumidor puede enviarlos a la API estricta. Normalizar enteros y límites en una fuente compartida antes de consultar, corregir URL y resolver página posterior al último resultado; representar todo tamaño válido o restringir y normalizar explícitamente. Añadir pruebas de URL directa y datos cambiantes.

### Bloqueante 2 — la API de filtros no cubre las pantallas consumidoras
`apps/web/src/lib/components/admin/data-table/data-table.svelte:19` y `:107`. Los filtros solo admiten listas de opciones estáticas, y el buscador `q` es obligatorio. Bitácora (P-13) requiere rangos de fecha y filtros de usuario, acción y entidad; la bitácora no admite `q`, y los listados tienen vacíos y mensajes específicos. No existe snippet de filtros ni forma de ocultar búsqueda o personalizar vacíos: obliga a duplicar controles o mostrar controles no compatibles con la API. Permitir configuración/snippet tipado para filtros, búsqueda opcional y textos de vacío específicos; probar consumidores representativos contra los parámetros reales.

### Bloqueante 3 — controles no usan el sistema y texto demasiado pequeño
`apps/web/src/lib/components/admin/data-table/data-table.svelte:109` y `:255`. Los dos `<select>` nativos heredan `text-label-sm` (12 px), también el input de búsqueda en `:132`; el sistema define controles con `body-md` y el frontend exige componentes `ui/`. Reproducir en las capturas de ambos tamaños: texto pequeño frente al resto y apariencia distinta a `ui/select`. Usar `ui/select` y el input del sistema con tipografía de control, conservando etiqueta, foco y tamaño táctil.

### Bloqueante 4 — la demostración no usa badge de estado
`apps/web/src/routes/dev/ui/sections/t08-table.svelte:54`. Borrador y Publicada se muestran como texto plano en escritorio y móvil pese a que `DESIGN.md` define badges y P-03 los requiere. El snippet sí permite suministrar un badge, pero el ejemplo no demuestra el patrón. Renderizar `admin/base/status-badge` con valores de estado reales.

### Bloqueante 5 — jerarquía y columna de acciones en escritorio
`apps/web/src/lib/components/admin/data-table/data-table.svelte:191`. En captura de 1280 el encabezado Acciones es solo para lectores de pantalla y la columna ocupa ancho excesivo: el menú queda flotando lejos del borde, sin encabezado visible. Dificulta identificar y recorrer las acciones. Dar encabezado visible y ancho ajustado/alineación consistente a la columna, dejando el espacio principal al contenido; verificar con columnas reales.

### Sugerencias
- `data-table.svelte:224`: en móvil cada tarjeta repite «Título» y «Estado», elevando la longitud de una lista de 20. Permitir un encabezado de tarjeta con título y badge, y reservar etiquetas para metadatos que las necesiten.
- `data-table.svelte:250`: añadir «Página n de m» a la paginación para orientar al usuario. El rango actual satisface el texto exigido, pero no comunica directamente el número de página.
- `data-table.svelte:88`: cancelar el temporizador pendiente al navegar por historial o cambiar filtro/página; una búsqueda escrita y una navegación inmediata pueden aplicar después una consulta obsoleta.

## Comprobaciones de contrato
- `goto` usa `replace` y `reset: false`, equivalentes vigentes en el SvelteKit instalado a reemplazar historial y conservar foco. E2E comprueba atrás/adelante de paginación y retorno del foco de la hoja; no prueba historial durante el retardo.
- Rango `aria-live` depende de resultados y URL, no de cada tecla; carga, vacío, vacío filtrado, error con request-id y reintento están presentes y los cubre E2E. Las filas/acciones son snippets genéricos; la limitación de filtros se describe arriba.
- Los objetivos visibles, ausencia de desborde y nombre accesible del menú pasan la prueba E2E. El menú y la hoja usan componentes del sistema. No se verificó anuncio real con lector de pantalla.

## Skills
⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
| --- | --- | --- |
| Taste Skill | §5: bordes, un sistema, teclado, texto, responsive; revisión de capturas | Controles inconsistentes y acciones desalineadas; ver hallazgos. |
| Impeccable | `context`, craft-floor, mode-operate, audit y critique A/B en secuencia; `detect --json` | Detector `[]`; auditoría estimada sobre lo comprobado: accesibilidad 3/4, rendimiento 3/4, tema 2/4, responsive 3/4, integridad 2/4. Crítica: filtros genéricos insuficientes y jerarquía visual deficiente. Rendimiento no medido con perfilador. |
| Review animations | SKILL.md y STANDARDS.md; inspección de uso de sheet y menú | Se reutilizan componentes existentes; sin movimiento nuevo en la tabla. No se midieron tiempos ni reduced motion en navegador. |

- Corregido: nada; rol de revisión sin edición de código.
- Descartado: exigencias de animación, fuentes y paletas de las skills que contradicen DESIGN.md.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

## Veredicto
**cambios**: hay bloqueantes de contrato y diseño. Los resultados verdes no cubren URL inválida/fuera de rango ni consumidores con filtros distintos.

## Cierre del checkpoint
- Fecha: 2026-12-02 11:44 CST (America/Mexico_City)
- Estado: hecho. Sin bloqueo. Archivo pendiente sin commit: este checkpoint.
- Siguiente acción: el coordinador verifica los hallazgos y devuelve los bloqueantes al implementer.
- Pruebas: `pnpm --filter @fo/web test` (59 aprobadas); `scripts/frontend/check-tokens.sh` (aprobado); `FO_TASK=T08 pnpm --filter @fo/web test:e2e t08- --workers=2` (4 aprobadas).

## Segunda revisión — 2026-12-02 15:24 CST (America/Mexico_City)

- Feature: 004-frontend-mvp · Tarea: T08 · Rol: reviewer-2 · Estado: en-curso.
- Rama: `feat/004-t08-data-table` · Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T08`.
- Base: `a23c748` · HEAD: `a303f40` · Terminal coordinador: `t6g` · Sesión Codex: desconocida.
- Pendiente sin commit: este checkpoint. Pruebas: pendientes. Bloqueo: ninguno.
- Siguiente acción: leer contrato y diff, ejecutar pruebas y revisar capturas.

### Avance — 2026-12-02 15:26 CST (America/Mexico_City)
- Diff `820343a..a303f40` revisado; archivos dentro del alcance T08. Concord confirmó que el dueño del solapamiento del checkpoint anterior está archivado.
- Vitest: 22 archivos, 59 pruebas aprobadas. `scripts/frontend/check-tokens.sh`: aprobado. E2E solicitado: 6 pruebas aprobadas (Playwright ejecutó dos workers efectivos); incluye axe.
- Capturas y comprobaciones adicionales en curso; primer intento de captura encontró el servidor cerrado tras E2E; se inició servidor propio en 5208.
- Siguiente acción: terminar comprobaciones visuales y registrar hallazgos; cerrar servidor.

### Resultado de la segunda revisión

**Veredicto: cambios.** La tabla corrige los problemas visuales originales, pero el ejemplo de bitácora no demuestra un filtro compatible con su API y la tarjeta móvil pierde la asociación semántica de sus dos primeros campos.

#### Hallazgos

1. **Bloqueante — fecha de ejemplo incompatible con el contrato.** `apps/web/src/routes/dev/ui/sections/t08-table.svelte:101`: en móvil abrir «Ejemplo de bitácora» → «Filtros» y fijar «Desde» produce `from=2026-12-01`. `docs/api/audit.md` exige ISO UTC con milisegundos, y P-13 exige convertir desde hora de Ciudad de México. Enviar ese parámetro a la API daría 400; además la demostración no filtra sus filas por `from`. Adaptar el snippet para convertir entre el valor local y el formato de API, y demostrar con datos filtrados o prueba representativa `from`/`to`, usuario, acción y entidad. La interfaz `field` permite implementar esa conversión, pero el ejemplo actual y la única prueba (visibilidad del campo) no prueban el contrato.
2. **Bloqueante — etiquetas de los dos primeros campos ausentes en móvil.** `apps/web/src/lib/components/admin/data-table/data-table.svelte:264`: `columns.slice(0, 2)` renderiza elementos `dd` sin sus `dt`. Reproducir a 375 px: se ven valores pero no se comunica su significado semántico; en P-13 los dos primeros podrían ser fecha y acción, no necesariamente título y badge. Conservar `dt` accesibles (visualmente ocultos cuando proceda) o ofrecer un snippet explícito de encabezado y mantener etiquetas para las demás columnas. Axe actual no detectó esta pérdida.
3. **Sugerencia — cobertura de límites de paginación.** `apps/web/src/lib/components/admin/data-table/pagination.ts:3`: el E2E cubre `2abc`, `999`, 17 y página 99; no cubre `0`, negativos, `1e3`, espacios, 50 ni 51. La lectura del código indica resultados correctos (fallback 1/20, 50 aceptado), pero se recomienda Vitest de tabla para esos límites, enteros inseguros y ceros iniciales; protege la función compartida antes de consultar.

#### Resolución de la revisión anterior y seis puntos

1. **Resuelto para los casos probados; cobertura incompleta.** E2E abrió `page=99`, `page=2abc`, `pageSize=999` y `17`: corrigió URL, última página y selector. La corrección copia la URL y conserva parámetros ajenos: comprobado con `extra=conservar&page=2abc` a ambos tamaños. La condición `!loading && !error && total > 0` evita recorte durante carga y con total cero; el contrato exige al consumidor marcar `loading` mientras desconoce total. No se probó una respuesta asíncrona con total previo obsoleto ni se instrumentó el número de navegaciones; no se observó bucle. Ver sugerencia de límites.
2. **No resuelto en la demostración de contrato.** `search=false`, snippets tipados, opciones y vacíos configurables existen; cada clave puede representar `from`, `to`, `userId`, `action`, `entityType` y `entityId`, así como los filtros de notas, medios y usuarios. P-07 es editor de álbum; la tabla de listados corresponde a P-06. El ejemplo solo prueba un `from` inválido y no filtra, ver hallazgo 1. El contador y limpiar sí funcionan con `field`: con `q=imposible&from=2026-12-01&extra=ok`, contador 1; «Quitar filtros» quitó `from`, dejó `q` y `extra`, y contador 0. Se usó `q` ajeno para provocar el vacío de la demostración.
3. **Resuelto.** Inspección de componentes `Input` y `Select` y capturas 375/1280: controles de sistema y tamaño de texto apropiado; E2E verificó objetivos visibles ≥44 px y foco de hoja. El selector de estado de demostración es independiente de la tabla.
4. **Resuelto.** Capturas muestran `StatusBadge` Borrador/Publicada en ambas vistas.
5. **Resuelto.** Captura 1280 muestra encabezado Acciones visible y menú alineado al extremo con ancho ajustado.
6. **Parcial.** Se muestra «Página n de m» y E2E verifica cancelación al cambiar página y volver por historial. Tarjeta compacta muestra título y badge, pero pierde etiquetas semánticas: hallazgo 2. Cancelación al cambiar filtro se infiere de `navigate`, no se ejercitó directamente.

Las pruebas nuevas de URL y cancelación fallarían contra la implementación anterior por inspección del diff: no normalizaba `2abc`/`999` ni corregía `99`, y no cancelaba el temporizador en navegación. La prueba de bitácora solo comprueba visibilidad de «Desde»: no fallaría ante el formato inválido ni prueba filtros completos. No se ejecutó una mutación ni se modificó el código para demostrarlo. La prueba de tamaño 17 también comprueba su representación; la prueba de búsqueda existente cubre vacío y limpiar.

### Skills
⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
| --- | --- | --- |
| Taste Skill | §5: sistema, bordes, teclado, texto y responsive; capturas propias 375/1280 | Controles, badge y acciones coherentes; semántica móvil en hallazgo 2. |
| Impeccable | `context`, craft-floor, mode-operate, audit y critique A/B en secuencia; `detect --json` | Detector `[]`; estimación: accesibilidad 2/4, rendimiento 3/4, tema 4/4, responsive 3/4, integridad 2/4. Rendimiento sin perfilador; crítica detectó contrato incompleto y etiquetas perdidas. |
| Review animations | SKILL.md y STANDARDS.md; diff de tabla y uso de hoja/menú | Sin animación nueva en el diff; no se midieron tiempos ni reduced motion. |

- Corregido: nada; revisión de solo lectura del código.
- Descartado: cambios de paleta, fuentes y movimiento que contradigan DESIGN.md. Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

### Cierre — 2026-12-02 15:27 CST (America/Mexico_City)
- Estado: hecho; sin bloqueo. HEAD `a303f40`, sin commits ni push. Pendientes sin seguimiento: este checkpoint y capturas propias en `evidence/T08/review-2/`.
- Pruebas: `pnpm --filter @fo/web test` 59/59; `scripts/frontend/check-tokens.sh` aprobado; `FO_TASK=T08 pnpm --filter @fo/web test:e2e t08- --workers=4` 6/6 (dos workers efectivos), incluye axe. Navegador: URL ajena, filtro y limpieza comprobados manualmente. Capturas propias en 375 y 1280; puerto 5208 cerrado (`ss`).
- Siguiente acción: coordinador reproduce los dos hallazgos y devuelve cambios al implementer.
