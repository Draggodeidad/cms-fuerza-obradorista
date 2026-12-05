# T22 — Checkpoint de reviewer

- Fecha: 2026-12-03 08:11 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T22 · Rol: reviewer · Estado: en-curso
- Rama: `feat/004-t22-albums-list`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T22`
- Commit base: `84549b2` · Último commit: `e8104ea`
- Terminal coordinador: `t6g` · Sesión Codex: desconocida

## Avance
- [x] Instrucciones, encargo, rol, worktree y rama verificados.
- [ ] Revisar diff, contrato y diseño; ejecutar pruebas.

## Archivos pendientes (sin commit)
- Este checkpoint, en curso.

## Pruebas
- Pendientes.

## Bloqueo
Ninguno.

## Siguiente acción
Revisar el diff y los documentos del encargo.

## Avance de revisión
- Diff y commits dentro del alcance; contrato principal inspeccionado. `check-tokens.sh` terminó correctamente; Vitest y E2E siguen ejecutándose.
- ⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md).
- Siguiente: inspeccionar capturas y resultados, completar hallazgos y skills.

## Resultado de la revisión

**Veredicto: cambios.**

### Bloqueante 1 — La carga desplaza la paginación
`apps/web/src/routes/admin/(session)/(panel)/(gated)/galeria/+page.svelte:361` y `:483`. Reproducción: abrir la lista con una respuesta lenta y más de tres álbumes (el tamaño predeterminado es 20). Se dibujan exactamente tres esqueletos y la paginación inmediatamente después; al llegar las tarjetas, la rejilla crece y mueve la paginación una o varias filas. Con un resultado vacío sucede el desplazamiento inverso. Esto incumple el requisito explícito de que nada salte al cargar; las capturas `carga-1280.jpg` y `datos-1280.jpg` muestran alturas distintas. Reservar el espacio adecuado para la rejilla durante la carga o evitar que el pie visible cambie de posición, y comprobarlo con respuesta demorada y distintos tamaños de resultado.

### Bloqueante 2 — Paginación fragmentada en móvil
`apps/web/src/routes/admin/(session)/(panel)/(gated)/galeria/+page.svelte:493`. Reproducción: ver `vacio-375.jpg` o `error-375.jpg`: «Resultados por página», «Página 1 de 1» y «Anterior» ocupan una línea y «Siguiente» queda sola debajo, separada de su pareja. La agrupación copiada de T08 también usa `flex-wrap`, pero en esta pantalla el resultado visible dificulta reconocer los controles como navegación. Agrupar los botones anterior/siguiente en un contenedor que no se parta y distribuir el selector y el indicador en otra fila si hace falta; conservar objetivos de 44 px. Verificar en 375 y 1280 con páginas habilitadas y deshabilitadas.

### Sugerencias
- `+page.svelte:419`: en `datos-1280.jpg` el bloque de texto mide casi lo mismo que la portada. La jerarquía es clara y los datos son requeridos, pero se puede compactar el espacio vertical sin reducir objetivos táctiles. No es por sí mismo un incumplimiento de DESIGN.md.
- `+page.svelte:1`: las 578 líneas mezclan solicitudes, filtros, tarjeta, paginación y diálogos. Separar tarjeta y creación, y estudiar un componente de paginación compartido con T08: su marcado y corrección de URL están duplicados. Esto mejora legibilidad; no asumir que T23 reutilizará la tarjeta sin una necesidad concreta.

### Contrato y límites de verificación
- Diff y log desde `84549b2`: tres commits, archivos dentro del alcance; HEAD `e8104ea`. Sin cambios de código de esta revisión.
- Inspeccionados: normalización y corrección de URL según T08; título validado con esquema compartido, POST sin portada y bloqueo de doble envío; menú por estado y rol, confirmaciones, toasts, retroceso al borrar última fila, errores y handoff de requisitos. Sin contador de fotos.
- Vitest, pruebas de navegador incluidas las pasadas axe, y revisión de capturas indicadas completadas. Las pruebas no ejercitan específicamente el retroceso tras borrar la última fila de una página posterior; la conclusión sobre ese caso procede de la lectura de código.
- Paginación de T08 usa la misma agrupación y objetivos de componentes; no justifica mantener la fragmentación móvil visible. Tarjetas 16:9 reservadas, marcador con icono y borde, título truncado con nombre completo; no se observa desborde en las capturas y la prueba móvil lo comprueba.

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md).

| Skill | Procedimiento | Resultado |
| --- | --- | --- |
| Taste Skill | Bordes, sistema, teclado, texto, 375 y 1280; evidencia visual | Paginación móvil fragmentada; jerarquía de metadatos mejorable. |
| Impeccable | context; craft-floor y mode-operate; audit y critique A/B secuenciales; `detect --json` | Detector `[]`. Auditoría orientativa 0–4: accesibilidad 3, rendimiento 3, tema 4, responsive 2, integridad 3. Carga y paginación requieren corrección. No se midió rendimiento real. |
| Review animations | SKILL y STANDARDS; inspección del diff y componentes compartidos | La pantalla no introduce animación propia; usa diálogos, menú y sheet compartidos. No se detectó una regresión de movimiento nueva en el diff. |

| Antes | Después | Por qué |
| --- | --- | --- |
| Sin movimiento propio nuevo | Conservar componentes compartidos | No se identificó una animación nueva que corregir. |

- Corregido: nada, revisión de solo lectura.
- Descartado: cambiar `ease-in` de salida por criterio de Emil; DESIGN.md lo prescribe.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

## Pruebas y cierre

- `pnpm --filter @fo/web test`: 27 archivos y 75 pruebas correctas.
- `scripts/frontend/check-tokens.sh`: correcto.
- `FO_TASK=T22 pnpm --filter @fo/web test:e2e t22- --workers=2`: 26 pruebas correctas, escritorio y móvil, con axe.
- `scripts/frontend/screenshots.sh T22 --check`: correcto; capturas existentes revisadas en ambas anchuras.
- `ss -ltn '( sport = :5222 )'`: sin proceso escuchando.
- Fecha: 2026-12-03 08:12 CST (America/Mexico_City). Estado: hecho. Bloqueo operativo: ninguno.
- Archivo pendiente sin commit: `specs/004-frontend-mvp/checkpoints/T22-review.md`.
- Siguiente acción: coordinador verifica hallazgos y solicita correcciones al implementer.

## Ronda 2

- Fecha: 2026-12-03 11:07 CST (America/Mexico_City).
- Feature: 004-frontend-mvp · Tarea: T22 · Rol: reviewer · Estado: en curso.
- Rama: `feat/004-t22-albums-list` · Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T22`.
- Base: `e8104ea` · HEAD: `e4122d2` · Coordinador: `t6g` · Sesión: `codex:b7acc08b`.
- Pendientes sin commit: este checkpoint; las capturas propias se guardarán en `evidence/T22/review-2/`.
- Pruebas: pendientes. Bloqueo: ninguno.
- Siguiente acción: inspeccionar diff, pruebas y evidencia visual.
- Concord reporta coincidencias de directorio, sin coincidencias de archivo; el implementer está detenido según el encargo.

- Diff y log inspeccionados: dos commits; cambios de aplicación y evidencia corresponden al alcance. El script de captura de paginación altera `total` pero conserva la cantidad real de elementos y no espera `decode()`, a diferencia de datos/nuevo. Pendiente comprobar visualmente las imágenes cargadas.
- `scripts/frontend/check-tokens.sh`: correcto. Vitest y E2E en ejecución.
- `pnpm --filter @fo/web test`: 27 archivos, 75 pruebas correctas. Capturas propias en 375 y 1280 tras decodificar: todas las portadas presentes tienen `naturalWidth=400`; el listado real mostró rango coherente con los elementos. La captura de paginación original no espera las imágenes y simula un total sin completar la página.

### Veredicto: aprobado

Sin hallazgos bloqueantes de pantalla. Las tarjetas permanecen durante la recarga con `aria-busy`, estado y acciones deshabilitadas; la primera carga reserva seis esqueletos. La prueba con respuestas demoradas conserva la posición de «Siguiente» con tolerancia inferior a 1 px en ambas anchuras, con datos simulados de igual altura. Paginación agrupada, oculta en vacío y error; tarjeta y diálogo separados; tarjeta compacta y menú táctil conservado. La prueba no demuestra que dos páginas con cantidades o alturas distintas mantengan la posición después de reemplazar el contenido.

### Hallazgo menor — Evidencia de paginación inconsistente
`apps/web/e2e/shots/t22.shots.ts:41` y `:120`. Reproducción: abrir `paginacion-375.jpg`: las portadas están vacías y aparece «Mostrando 1–16 de 40» con tamaño 20. El mock cambia el total a 40 sin agregar elementos; el rango refleja correctamente los 16 recibidos. Además solo se espera `decode()` en datos/nuevo, no en paginación: la captura ocurre antes de pintar las portadas. Corrección sugerida: generar 20 elementos coherentes con el total simulado y esperar la decodificación antes de capturar. En la comprobación propia con datos reales, las imágenes presentes decodificaron con `naturalWidth=400` y el rango coincidió con el número recibido; no se reprodujo un fallo de carga de la pantalla. Evidencia propia: `evidence/T22/review-2/datos-375.jpg` y `datos-1280.jpg`.

### Skills, pruebas y cierre
- Se conserva la sección `## Skills` de la ronda 1; en esta ronda se revisó diseño, densidad y respuesta en ambas anchuras sobre las capturas y el diff; sin animación nueva ni cambios de código.
- `pnpm --filter @fo/web test`: 27 archivos, 75 pruebas correctas.
- `scripts/frontend/check-tokens.sh`: correcto.
- `FO_TASK=T22 pnpm --filter @fo/web test:e2e t22- --workers=2`: 30 pruebas correctas.
- Puerto 5222 cerrado; sin proceso escuchando.
- Fecha: 2026-12-03 11:09 CST (America/Mexico_City). Estado: hecho. Bloqueo: ninguno.
- Sin commit: este checkpoint y capturas propias en `evidence/T22/review-2/`. Siguiente acción: coordinador verifica el hallazgo menor de evidencia e integra según su flujo.
