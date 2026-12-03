# T28 — revisión

- Estado: en curso
- Feature: 004-frontend-mvp; rol: reviewer
- Rama: feat/004-t28-audit
- Worktree: /home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T28
- Base: da78ec0; HEAD esperado: 80203a2
- Archivos pendientes: este checkpoint, sin commit.
- Pruebas: pendientes.
- Bloqueo: ninguno.
- Siguiente acción: revisar documentos, diff y pruebas del encargo.
- Coordinador: t6g; sesión Concord: codex:b7be6b55.
2026-12-03 02:48 CST (America/Mexico_City)

## Avance

- Revisados diff, alcance, contrato y capturas existentes de escritorio y móvil. HEAD coincide; solapamientos Concord solo por directorio, archivos distintos.
- Vitest: 23 archivos, 68 pruebas aprobadas. `scripts/frontend/check-tokens.sh`: aprobado. E2E en curso.
- Siguiente acción: completar E2E, revisar estados y registrar hallazgos con líneas.
2026-12-03 02:48 CST (America/Mexico_City)

## Resultado y hallazgos

**Veredicto: cambios.** Revisión del diff `da78ec0..80203a2` y log: los archivos modificados corresponden al alcance efectivo del encargo y su evidencia; sin cambios de aplicación por este reviewer. Las rutas de la tarjeta usan grupos anteriores a los existentes; se verificó la ruta real equivalente. Contrato revisado: filtros y paginación en URL, sin búsqueda libre de bitácora; límites locales a UTC, validación Zod, traducciones sin HTML crudo, enlaces acordados, filtros rápidos, 403 y request-id. E2E verifica editor, ejemplos de metadatos y fechas. Las pantallas destino pertenecen a otras tareas.

### T28

1. **Bloqueante — detalle de escritorio rompe la lectura de la fila.** `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/bitacora/+page.svelte:201` inserta el detalle en la celda de resumen. Reproducir abriendo «Ver detalle» a 1280; en `evidence/T28/detalle-1280.jpg` la fila crece y fecha, acción, usuario y elemento quedan centrados lejos de sus encabezados. Mostrar el detalle a lo ancho bajo la fila y alinear arriba los datos; si T08 no admite esa extensión, coordinar el cambio en su propietario.
2. **Bloqueante — control de detalle poco reconocible.** `apps/web/src/lib/components/admin/audit/detail.svelte:64`: variante ghost sin indicador visual se confunde con texto, tanto «Ocultar detalle» en escritorio como «Ver detalle» en `datos-375.jpg`. Reproducir en ambos anchos; usar tratamiento reconocible de botón o un indicador de expansión y conservar `aria-expanded`/`aria-controls` y objetivo táctil.
3. **Bloqueante — error de validación del servidor conserva datos de la consulta anterior.** `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/bitacora/+page.svelte:110`: al recibir 400 se actualizan errores pero no `rows` ni `total`; tras una consulta exitosa, cambiar un filtro y recibir `VALIDATION_ERROR` deja filas anteriores bajo la nueva URL. Limpiar u ocultar resultados y paginación al fallar la consulta y mostrar el error de forma visible también en móvil con la hoja cerrada.
4. **Sugerencia — correo fragmentado innecesariamente.** `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/bitacora/+page.svelte:197`: `break-all` parte `admin@example.test` en mitad de palabra en la captura de escritorio. Usar cortes naturales y reservar ruptura arbitraria para cadenas que no caben, con ancho de columna adecuado.
5. **Sugerencia — filtro de usuario ocupa dos niveles.** `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/bitacora/+page.svelte:167`: la búsqueda queda sobre el selector y descuadra la fila. Considerar un combobox accesible con búsqueda integrada si existe en `ui/**`, o disponer ambos controles de manera alineada sin inventar un primitivo.
6. **Bloqueante — E2E no queda verde por precisión de medición.** `apps/web/e2e/t28-audit.e2e.ts:275`: comando solicitado obtuvo 43.999969482421875 frente a 44 en Chromium desktop; móvil pasó. Las fechas sí superaron sus aserciones. Ajustar la comparación a tolerancia de redondeo subpíxel y seguir verificando objetivos reales de 44 px; no se ha demostrado un tamaño visual materialmente inferior.

### T08, separado de T28

- **Bloqueante visual — paginación móvil fragmentada.** `apps/web/src/lib/components/admin/data-table/data-table.svelte:291`: a 375 (`datos-375.jpg`) «Siguiente» queda solo en una tercera línea. Reorganizar la paginación adaptativa en T08. La tarjeta dentro de tarjeta proviene del contenedor y `<li>` de T08 (líneas 199 y 259); ya tiene fix T43, no duplicar como hallazgo de T28.

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento o comando | Resultado |
|---|---|---|
| Taste Skill | Jerarquía, bordes, sistema, copy y lectura de capturas 375/1280 | Hallazgos de detalle, correo y filtros arriba; no se propone otra identidad. |
| Impeccable | `context`, craft-floor, mode-operate, audit, critique A/B secuenciales y `detect --json` | Detector `[]`; audit cualitativo: accesibilidad 3/4, rendimiento 3/4, tema 4/4, responsive 2/4, integridad 2/4. Crítica: detalle rompe alineación y control parece texto; paginación móvil de T08. No se midió rendimiento en laboratorio. |
| Review animations | SKILL y STANDARDS, interacción de expansión y hoja existente | Sin animación nueva que revisar; expansión inmediata y estado accesible. Antes/después/por qué: sin cambio propuesto de movimiento. |

- Corregido: ninguno, revisión de solo lectura.
- Descartado: nuevas fuentes, colores o animaciones por DESIGN.md; tarjeta anidada ya cubierta por T43.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

## Pruebas y cierre

- `pnpm --filter @fo/web test`: 23 archivos, 68 pruebas aprobadas.
- `scripts/frontend/check-tokens.sh`: aprobado.
- `FO_TASK=T28 pnpm --filter @fo/web test:e2e t28- --workers=2`: 19 aprobadas, 1 fallida por precisión subpíxel detallada arriba; incluye casos axe aprobados hasta ese punto, pero el axe posterior a la aserción fallida no se ejecutó en ese caso desktop.
- Puerto 5228: sin listener al terminar (`ss -ltn`).
- Archivos sin commit: este checkpoint. Sin commits ni push. Bloqueo operativo: ninguno.
- Siguiente acción: coordinador verifica hallazgos y devuelve cambios al implementer; T08/T43 se gestiona por separado.
2026-12-03 02:49 CST (America/Mexico_City)

## Ronda 2

- Inicio: 2026-12-03 03:03 CST (America/Mexico_City).
- Feature 004-frontend-mvp · T28 · reviewer · estado: en curso.
- Rama `feat/004-t28-audit`; worktree `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T28`; base `80203a2`; HEAD `c6d0eb1`.
- Sesión Codex `01a23b24-2c56-7ff2-95ca-fcc11d2aec47`; coordinador `t6g`.
- Pendiente sin commit: este checkpoint, conservando la ronda 1; capturas propias en `evidence/T28/review-2/` si se generan.
- Pruebas: pendientes. Bloqueo: ninguno.
- Siguiente acción: inspeccionar diff, pruebas y evidencia visual; ejecutar verificaciones del encargo.

- Revisión de diff y capturas 375/1280: diálogo, botón, alineación, correo y filtros comprobados; paginación y tarjeta de T43 excluidas. `pnpm --filter @fo/web test`: 23 archivos y 68 pruebas aprobadas; `scripts/frontend/check-tokens.sh`: aprobado. E2E en curso.

### Veredicto: aprobado

Sin hallazgos en los cambios de esta ronda. El diff `80203a2..c6d0eb1` contiene los archivos de la corrección, pruebas, evidencia y checkpoint del implementer; no modifica `data-table`. El detalle usa diálogo, restaura el foco con Escape y alinea las celdas arriba; el control es un botón delineado. La validación fallida limpia filas y total y muestra aviso fuera de la hoja. La medición conserva el umbral de 44 px con tolerancia de 0.01 px. Correo y campos de usuario se ven alineados en las capturas. La paginación y tarjeta móvil corresponden a T43 y no se evalúan contra T28.

### Pruebas y comprobaciones

- `pnpm --filter @fo/web test`: 23 archivos y 68 pruebas aprobadas.
- `scripts/frontend/check-tokens.sh`: aprobado.
- `FO_TASK=T28 pnpm --filter @fo/web test:e2e t28- --workers=2`: 22 aprobadas, incluyendo foco, axe y 400 tras resultados en escritorio y móvil.
- Comprobación independiente Playwright a 375 × 667 con movimiento reducido: diálogo 375 × 667, sin desborde horizontal, tres acciones dentro del ancho, axe sin infracciones; cada acción de filtro cierra el diálogo y aplica sus parámetros en la URL. El primer intento de medición ocurrió durante la animación de entrada; la comprobación estable se repitió con movimiento reducido.
- Capturas existentes de datos, detalle, filtros y rango a 375 y 1280 inspeccionadas; puerto 5228 cerrado y sin listener.

### Skills

Se mantiene la sección `## Skills` de la ronda 1. En esta ronda se aplicaron SDD y local-dates; se revisaron visualmente jerarquía, controles, estados y adaptación a ambos anchos contra DESIGN.md. Sin nuevos cambios de movimiento ni propuestas de tokens. Sin subagentes por instrucciones del repositorio.

### Cierre

- 2026-12-03 03:05 CST (America/Mexico_City) · estado: hecho · bloqueo: ninguno.
- Rama `feat/004-t28-audit`, base `80203a2`, último commit `c6d0eb1`; sin commits ni push de revisión.
- Pendiente sin commit: `specs/004-frontend-mvp/checkpoints/T28-review.md`, con ambas rondas. Sin capturas propias nuevas.
- Siguiente acción: coordinador verifica el veredicto e integra según el flujo SDD.
