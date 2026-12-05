# T17 — revisión

- Fecha: 2026-12-02 21:09 CST (America/Mexico_City)
- Feature: 004-frontend-mvp; tarea: T17; rol: reviewer; estado: en curso.
- Rama: feat/004-t17-account; worktree: 004-T17; base: 01f29ef; HEAD: 3c7d1ca.
- Pendiente sin commit: este checkpoint.
- Pruebas: pendientes. Bloqueo: ninguno.
- Siguiente acción: revisar el diff, contrato y diseño; ejecutar pruebas del encargo.
- Coordinador: t6g; sesión: codex:b31f55cb.

## Avance — 2026-12-02 21:10 CST (America/Mexico_City)

- Diff y alcance revisados; HEAD coincide. Vitest: 22 archivos, 59 pruebas aprobadas. `scripts/frontend/check-tokens.sh`: aprobado.
- E2E en curso; alta real y limpieza aprobadas en Chromium. Revisión visual de capturas existentes en ambos anchos; detector Impeccable sin avisos.
- Siguiente acción: terminar E2E, verificar hallazgos, registrar veredicto y cerrar el servidor.

## Resultado — 2026-12-02 21:10 CST (America/Mexico_City)

**Veredicto: cambios.**

### Hallazgo bloqueante

- `apps/web/src/routes/admin/(session)/(panel)/cuenta/+page.svelte:307` y `:312`; `apps/web/src/lib/components/admin/two-factor/enrollment.svelte:174`, `:221` y `:263`: los errores de contraseña de desactivación y los del alta se anuncian como alerta, pero no se vinculan con su campo mediante `aria-describedby` ni se marca el campo inválido. Además el error del diálogo de desactivación no tiene icono. Reproducción: como editor con 2FA, abre Desactivar y envía una contraseña incorrecta; en el alta envía una contraseña o código incorrectos. Al volver al campo, un lector de pantalla no recibe la descripción del error; visualmente el diálogo carece del icono exigido. Corrección: identificadores estables, `aria-describedby` y `aria-invalid` condicionados al error correspondiente, y `CircleAlert` decorativo en el diálogo. El encargo clasifica accesibilidad y errores sin icono como bloqueantes.

### Comprobaciones

- `git log` y `git diff 01f29ef..HEAD`: dos commits; archivos dentro del alcance del implementer. HEAD `3c7d1ca`.
- `pnpm --filter @fo/web test`: 22 archivos, 59 pruebas aprobadas.
- `scripts/frontend/check-tokens.sh`: aprobado.
- `FO_TASK=T17 pnpm --filter @fo/web test:e2e t17- t16- t05- --workers=2`: 63 aprobadas, una omitida intencionalmente en móvil; alta real y limpieza con contexto propio aprobadas en escritorio.
- Puerto 5217 cerrado tras Playwright. No se interrumpió la prueba real; no fue necesario reiniciar la semilla.
- Lectura de seguridad: QR local con `uqr` y SVG, sin HTML inyectado; URI y códigos se limpian al terminar o destruir; impresión en iframe solo con códigos y descarga revoca URL. La regeneración tras cancelar depende del endpoint y no se comprobó con dos altas reales; las pruebas simuladas no demuestran ese caso. No se verificó visualmente la impresión del navegador.
- Se revisaron las capturas existentes del implementer para los siete estados en 375 y 1280; no se generaron capturas propias. No se hizo medición manual de todos los objetivos táctiles ni prueba manual completa con lector de pantalla.

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
|---|---|---|
| Taste Skill | Bordes, sistema, teclado, textos, responsive y revisión de capturas | Jerarquía y secciones coherentes; accesibilidad de errores pendiente. |
| Impeccable | Contexto, craft-floor, audit, critique A/B secuencial y `detect --json` | Detector `[]`; evaluación limitada: accesibilidad 2/4, rendimiento 3/4, tema 3/4, responsive 3/4, integridad 2/4. Capturas y código revisados; no se midió rendimiento ni se realizó recorrido manual completo. |
| Review animations | Checklist y estándares sobre el diff | Sin animación propia nueva en el flujo; se reutilizan diálogos existentes. Sin hallazgo de movimiento en el diff. |

- Crítica: fortalezas en pasos explícitos, foco y separación por secciones; principal problema: relación de errores con campos. No se modificó código por el rol reviewer.
- Descartado: propuestas de cambios de identidad o movimiento que contradigan DESIGN.md; salida `ease-in` corresponde al sistema vigente.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

- Estado: hecho; bloqueo operativo: ninguno. Archivos pendientes sin commit: este checkpoint. Sin commits ni push.
- Siguiente acción: coordinador verifica el hallazgo y solicita corrección al implementer.

## Ronda 2

- Fecha: 2026-12-02 21:20 CST (America/Mexico_City).
- Feature: 004-frontend-mvp; tarea: T17; rol: reviewer; estado: en curso.
- Rama: feat/004-t17-account; worktree: 004-T17; base: 3c7d1ca; HEAD: f314b45.
- Pendiente sin commit: este checkpoint preexistente. Pruebas: pendientes. Bloqueo: ninguno.
- Siguiente acción: revisar diff, errores y capturas; ejecutar las pruebas del encargo.
- Coordinador: t6g; sesión: codex:b2fb45b4.

### Resultado — 2026-12-02 21:21 CST (America/Mexico_City)

**Veredicto: aprobado**, con observación menor para seguimiento.

- **Menor** — `apps/web/src/lib/components/admin/two-factor/enrollment.svelte:62` y `apps/web/src/routes/admin/(session)/(panel)/cuenta/+page.svelte:112`: tras un error de contraseña o código, un intento posterior que recibe 429 muestra el tiempo de espera como `role="status"`, pero conserva el error anterior y el campo sigue marcado inválido. Reproducción por lectura del flujo: devolver `INVALID_PASSWORD` y después 429 al mismo formulario; la rama de límite no limpia `error` o `disableError`. Corrección sugerida: limpiar el error anterior al comenzar el intento o al recibir 429. No se reprodujo esta secuencia en navegador.
- Diff `3c7d1ca..f314b45`: dos commits, archivos de implementación, prueba, checkpoint y evidencia de T17 dentro del alcance. Los errores de campo incorporan icono, descripción y foco; E2E comprueba los tres campos.
- IDs: son distintos entre sí y solo se asignan al mensaje correspondiente. Cambiar el texto de la constante actualiza ambos lados de la comparación; errores de red se presentan en `role="alert"`, y 429 en `role="status"`. Comprobación por lectura de código; no se hizo prueba manual con lector de pantalla ni se alteraron textos.
- Capturas del implementer `editor-1280` y `qr-375` inspeccionadas: columna alineada con la zona de la miga y acciones separadas, enlace primero. `buttonVariants` aplica `min-h-touch-target` (44 px). No se generaron capturas propias.
- Regeneración: confirmada la nota del implementer por lectura de Better Auth instalado: `enable` invoca `generateRandomString(32)`; `clear()` descarta URI y códigos al cancelar. No se ejecutó una segunda alta real.
- `pnpm --filter @fo/web test`: 22 archivos, 59 pruebas aprobadas. `scripts/frontend/check-tokens.sh`: aprobado. `FO_TASK=T17 pnpm --filter @fo/web test:e2e t17- --workers=2`: 13 aprobadas y una omisión prevista; alta real y limpieza aprobadas. Puerto 5217 cerrado.
- Skills: SDD y fechas locales aplicadas; se conserva la sección `## Skills` de la primera ronda. Sin cambios de código, commits ni push.
- Estado: hecho; bloqueo: ninguno. Pendiente sin commit: este checkpoint. Siguiente acción: coordinador verifica la observación y decide su seguimiento.
