# T04 — Checkpoint de reviewer

- Fecha: 2026-11-30 23:21 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T04 · Rol: reviewer · Estado: hecho
- Rama: `feat/004-t04-dev-ui`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T04`
- Commit base: `cffe32e372c3fed67c6a3ce663e2c85a294590d8` · Último commit: `2b42f31b7ff37b549795fb176afc6dfc98595be7`
- Terminal coordinador: `t6g` · Sesión Codex: desconocida

## Avance
- [x] Encargo, instrucciones de rol y rama verificados.
- [x] Revisar contrato, diseño y pruebas; registrar límites y hallazgos.

## Archivos pendientes (sin commit)
- Este checkpoint.

## Pruebas
Pendientes.

## Bloqueo
Ninguno.

## Siguiente acción
Leer documentos y skills del encargo; revisar diff y ejecutar pruebas.

## Avance intermedio — 2026-11-30 23:23 CST (America/Mexico_City)
- Diff y componentes base revisados; pruebas de Vitest (16/16), tokens y E2E (12 pasan, 2 omitidas) ejecutadas.
- Capturas propias de campos, controles, diálogos y estados a 375 y 1280; revisión visual en curso. El selector conserva «Noticias» al elegir «Comunicados».
- Siguiente: terminar interacción y contraste de capturas, documentar hallazgos y cerrar servidor.

## Veredicto: cambios

Hallazgos adicionales a los ya comunicados por el coordinador (no duplicados):

1. **Bloqueante — selector no muestra la selección.** `apps/web/src/routes/dev/ui/sections/_fields.svelte:79` y `:89`: abrir «Categoría · Normal» y seleccionar «Comunicados»; el disparador sigue mostrando «Noticias» porque el contenido es constante. Vincular el valor y representar la opción elegida; probar ratón y teclado. La referencia induce una implementación engañosa de un control básico.
2. **Bloqueante — tabla móvil no se convierte en tarjetas.** `apps/web/src/routes/dev/ui/sections/_states.svelte:32`: a 375 px la tabla queda recortada y exige desplazamiento horizontal para ver fecha y acciones (captura `review/states-375.png`). `DESIGN.md` exige lista de tarjetas en móvil. Renderizar la versión móvil accesible con título, estado, fecha y acciones; comprobar que no requiere desplazamiento horizontal dentro de la tabla.
3. **Bloqueante — texto nativo de archivo en inglés.** `apps/web/src/routes/dev/ui/sections/_fields.svelte:72`: en Chromium las capturas muestran «Choose File» y «No file chosen» en todos los estados, contrario a la constitución de interfaz en español. Proporcionar control y descripción visibles en español, conservando asociación y acceso al input; comprobar navegador con locale no español.
4. **Bloqueante — encabezado base sin nivel configurable.** `apps/web/src/lib/components/admin/base/page-header.svelte:3` y `:14`: siempre emite `h1`; al reutilizarlo en una sección o dentro de una página con título existente genera jerarquía incorrecta. Aceptar nivel semántico configurable con valor predeterminado apropiado y probarlo, incluyendo acciones y descripción.
5. **Bloqueante — verificación de objetivos incompleta.** `apps/web/e2e/t04-catalog.e2e.ts:99`: mide solo elementos visibles tras cerrar diálogos y menú; omite sus acciones y controles de popover/select. Toma el tamaño de `::after` sin verificar posición ni que realmente amplíe el área accionable. Recorrer cada superficie abierta en 375 y medir rectángulos efectivos o verificar objetivos reales mediante interacción, incluyendo bordes y separación. El verde actual no demuestra el requisito para todos los estados.
6. **Bloqueante — prueba de herencia CSR y descubrimiento insuficiente.** `apps/web/e2e/t04-catalog.e2e.ts:22`: solo comprueba la sección existente en el árbol actual; no prueba un layout raíz con `csr = false`, ni una segunda sección descubierta automáticamente. `+layout.ts` declara `csr = true`, lo que parece correcto por inspección, pero la regresión solicitada no está comprobada. Añadir prueba aislada con layout raíz sin CSR y sección adicional, verificando hidratación, interacción y ancla.
7. **Sugerencia — nombres de variantes en inglés para tecnología asistiva.** `apps/web/src/routes/dev/ui/sections/_states.svelte:73`: los `aria-label` de carga incorporan `list`, `table`, `form`. Mapearlos a textos en español; comprobar el nombre accesible.
8. **Sugerencia — prueba de encabezado no verifica lo que anuncia.** `apps/web/src/lib/components/admin/base/base.test.ts:28`: el caso dice probar título y descripción pero solo comprueba título. Afirmar también la descripción y las acciones configuradas.

## Contrato y límites de verificación
- Diff y log: tres commits; archivos modificados dentro del alcance ampliado del segundo encargo. Reviewer no cambió código ni creó commits.
- La frontera de producción está planteada con `import.meta.env.DEV` y `load` 404; imports de `devui` encontrados solo bajo `routes/dev/ui`. La VB de build/preview es la comunicada por coordinador, no repetida aquí; no afirmo inspección independiente completa de todos los artefactos del build.
- `role=alert` en error, `role=status` en carga y prop `onRetry` presentes; el E2E comprueba trampa y retorno de foco en diálogo, alerta y hoja. Las pruebas unitarias de variantes no comprueban su forma visual.
- Las capturas propias se guardan sin commit en `evidence/T04/review/`. Las capturas inmediatas de diálogo/hoja pueden captar la animación de entrada; no se usan para juzgar el estado final. Los problemas ya vistos por coordinador quedan a su cargo.

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
|---|---|---|
| Taste Skill | Bordes, sistema, teclado, copy, 375/1280 | Tabla móvil y textos nativos señalados; sin gate ni rediseño de identidad por reglas del repo. |
| Impeccable | context; craft-floor; audit y critique A/B secuenciales; `detect --json` | Detector `[]`. Auditoría 0–4: accesibilidad 2, rendimiento 3 (sin medición independiente), tema 3, responsive 2, integridad 2; puntajes orientativos de esta superficie. Crítica: catálogo útil como referencia, pero selección y tabla móvil incumplen expectativas. |
| Emil / review-animations | Checklist y STANDARDS sobre diálogo, hoja, estados y reduced motion | E2E de movimiento reducido pasa para muestra; no demuestra todas las animaciones. Sin cambio de código. Se descarta proponer cambio de `exit` ease-in por mandato de DESIGN.md. |

- Corregido: nada; rol reviewer.
- Descartado: cambios de identidad, modo oscuro y animación adicional; no corresponden al sistema vigente.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

## Pruebas y cierre
- `pnpm --filter @fo/web test`: 8 archivos, 16 pruebas pasan.
- `scripts/frontend/check-tokens.sh`: pasa.
- `FO_TASK=T04 pnpm --filter @fo/web test:e2e t04`: 12 pasan, 2 omitidas; incluye axe en página y tres superficies, móvil y escritorio. El filtro también seleccionó pruebas T02 por la ruta del worktree.
- Playwright manual: elegir Comunicados deja «Noticias»; capturas propias en 375 y 1280.
- Estado: hecho · Bloqueo: ninguno · Pendientes sin commit: checkpoint y capturas propias.
- Siguiente acción: coordinador verifica hallazgos y despacha correcciones; repetir VB tras cambios.

## Segunda pasada

- Inicio: 2026-12-01 10:07 CST (America/Mexico_City) · Estado: en curso.
- Feature: 004-frontend-mvp · Tarea: T04 · Rol: reviewer · Rama: `feat/004-t04-dev-ui` · Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T04`.
- Base: `cffe32e372c3fed67c6a3ce663e2c85a294590d8` · Delta: `2b42f31..HEAD` · HEAD: `ee7f324` · Coordinador: `t6g` · Sesión: `codex:ee576de5`.
- Pendientes sin commit: este checkpoint y capturas propias. Pruebas: pendientes. Bloqueo: ninguno.
- Siguiente: leer criterios y cambios, ejecutar pruebas e inspeccionar capturas.
- Avance 2026-12-01 10:08 CST (America/Mexico_City): inspeccionado el delta de componentes compartidos y contratos; Vitest 22/22 y check-tokens pasan. E2E en curso. Siguiente: terminar E2E y revisar capturas propias.

### Veredicto: cambios

**Bloqueante — la prueba de objetivos sigue sin recorrer el catálogo completo.** `apps/web/e2e/t04-catalog.e2e.ts:22` y `:167`: `expectTargets` omite todo elemento fuera del viewport y se llama sobre la página una sola vez, tras cerrar el menú. Para reproducir, ejecuta `pnpm --filter @fo/web test:e2e t04-`: pasa aunque, por inspección de esas condiciones, no mide los controles situados fuera del viewport en ese momento; la página de campos es mucho más alta que la pantalla. La mejora sí verifica superficies abiertas y el hit test de pseudo-elementos, pero no resuelve toda la cobertura del bloqueante anterior. Recorrer y desplazar cada control visible en su sección antes de medirlo, incluyendo las superficies desplazables, y comprobar los puntos accionables. No afirmo que exista un control concreto menor de 44 px: el defecto comprobado es la cobertura exigida.

### Comprobación de la primera pasada

La primera pasada contiene seis bloqueantes en total; dos fueron descartados expresamente por el coordinador y no se reiteran. De los cuatro restantes:

1. Selector: **resuelto**, pruebas E2E con ratón y teclado reflejan «Comunicados» y «Noticias».
2. Tabla móvil: **resuelto**, tarjetas con título, estado, fecha y acción; inspeccionadas a 375 px (`_states.svelte:70`).
3. Encabezado: **resuelto**, `level` configurable 1–6 y predeterminado 1 (`page-header.svelte:7`); pruebas de componente pasan.
4. Objetivos táctiles: **parcial**, superficies y hit test añadidos; persiste la omisión descrita arriba.

Las dos sugerencias previas también se atendieron: nombres de carga en español y pruebas de descripción y acciones del encabezado. El delta revisado coincide con los alcances ampliados de los encargos; no se cambió código desde esta revisión. Alert, button, breadcrumb, toggle, checkbox, radio, date-picker y sheet revisados como API; los tests y ejemplos cubren estados, sin afirmar exhaustividad para combinaciones arbitrarias de props. Date-picker expone error, descripción, límites y estados; las pruebas comprueban foco y bloqueo de interacción de solo lectura. No se detectaron otros bloqueantes verificables en lo revisado.

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md).

| Skill | Procedimiento y resultado |
|---|---|
| Taste Skill | Revisión de jerarquía, bordes, tokens, copy y capturas propias en 375/1280: tarjetas y superficies se leen coherentemente; sin rediseño ni correcciones por rol reviewer. |
| Impeccable | Auditoría y crítica secuenciales en el mismo contexto: jerarquía, accesibilidad, responsive y estados; queda la cobertura táctil documentada. No se ejecutó detector ni auditoría de rendimiento en esta pasada. |
| Emil Kowalski / review-animations | Revisión de foco, teclado, entrada y reduced motion de las superficies tocadas; E2E verifica foco y muestra de movimiento reducido. No se afirma cobertura de todas las animaciones. |

Corregido: nada, revisión sin edición de aplicación. Descartado: cambiar identidad o añadir movimiento, fuera del sistema vigente. Propuestas a DESIGN.md / AGENTS.md: ninguna.

### Pruebas y cierre

- `pnpm --filter @fo/web test`: 11 archivos, 22 pruebas pasan.
- `scripts/frontend/check-tokens.sh`: pasa.
- `pnpm --filter @fo/web test:e2e t04-`: 16 pasan, incluye axe en página y diálogos, ambos tamaños.
- Capturas propias inspeccionadas: campos, controles, estados, diálogo y hoja en 375 y 1280, bajo `evidence/T04/review/`, sin commit.
- Puerto 5204 cerrado y comprobado con `ss`. Build/preview no repetidos en esta pasada; no se afirma verificación independiente de exclusión en producción.
- Cierre: 2026-12-01 10:09 CST (America/Mexico_City) · Estado: hecho, veredicto cambios · Bloqueo operativo: ninguno · Sin commit: checkpoint y capturas propias.
- Siguiente: coordinador verifica la cobertura táctil y decide corrección; repetir el E2E tras corregir.
