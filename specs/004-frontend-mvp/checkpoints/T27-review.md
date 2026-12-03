# T27 — Checkpoint de reviewer

- Fecha: 2026-12-03 12:52 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T27 · Rol: reviewer · Estado: en-curso
- Rama: `feat/004-t27-users` · Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T27`
- Commit base: `154df52` · Último commit: `6ae67ee`
- Terminal coordinador: `t6g` · Sesión Codex: `01a23d3f-83f2-7253-bd3f-12dadb9e3a2e`

## Avance
- [x] Encargo, reglas y rol leídos; rama, worktree y HEAD verificados.
- [ ] Revisar contrato, seguridad, diseño y pruebas.

## Archivos pendientes (sin commit)
- `specs/004-frontend-mvp/checkpoints/T27-review.md`: revisión en curso.

## Pruebas
Pendientes.

## Bloqueo
Ninguno. Concord señala coincidencias de directorio con otras tareas; los archivos reclamados son distintos y el implementer T27 está detenido según el encargo.

## Siguiente acción
Leer los documentos de T27 y revisar el diff `154df52..6ae67ee`.

## Avance de revisión — 2026-12-03 12:52 CST (America/Mexico_City)
- Diff y commits dentro del alcance. Revisados P-11, contrato y código; generador usa rechazo para evitar sesgo, y el cierre limpia `password` del estado. Sin persistencia ni contraseña en toasts observada en el código de T27.
- `pnpm --filter @fo/web test`: 27 archivos y 75 pruebas correctas. `scripts/frontend/check-tokens.sh`: correcto. E2E en curso.
- Identificados para veredicto: diálogo móvil no ocupa pantalla completa y carrera de respuestas tras cerrar o reabrir formulario. Capturas con datos usan una fila simulada; no evidencian la propia.
- Siguiente acción: terminar E2E, revisar evidencia y documentar hallazgos con líneas.

## Pruebas y comprobaciones — 2026-12-03 12:53 CST (America/Mexico_City)
- `FO_TASK=T27 pnpm --filter @fo/web test:e2e t27- --workers=2`: 28/28 correctas, incluidas axe, editor sin permiso, errores y cuentas propias; la prueba real indica limpieza mediante bloqueo.
- `scripts/frontend/screenshots.sh T27 --check`: correcto. Puerto 5227 y preview 5427 sin escucha al terminar.
- Leídos criterios CA-14/43/44/56/57, diseño del plan, P-11, contrato de API, cabecera T08 y diálogos T09. El diff contiene únicamente archivos del alcance implementer. No se cambió código ni se creó commit.

## Hallazgos

**Veredicto: cambios.**

1. **Bloqueante — respuesta tardía corrompe el flujo de contraseña.** `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/usuarios/+page.svelte:138` y `:189`: el diálogo sigue cerrable durante `submit`; el cierre borra `password`, pero al resolverse la petición se escribe `saved = true` y se consulta el `mode` mutable. Reproducción propuesta por lectura: retrasar el POST, enviarlo, cerrar y volver a abrir el formulario antes de responder. La respuesta anterior puede presentar como guardada una contraseña vacía o la recién escrita para otra operación, y elegir el toast según el modo nuevo. También puede perderse la única copia de la contraseña enviada aunque la cuenta se haya creado. Corregir impidiendo el cierre y los cambios durante la petición, o diseñar explícitamente el ciclo de vida por operación para que conserve la contraseña correcta hasta que se confirme y no aplique respuestas obsoletas a otro diálogo. Añadir prueba de petición demorada y cierre/reapertura. Hallazgo deducido del código; no se ejecutó reproducción interactiva.

2. **Bloqueante — diálogos móviles no son de pantalla completa.** `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/usuarios/+page.svelte:418`, y confirmaciones en `:379`: P-11, `docs/frontend/inventario-pantallas.md:568`, exige diálogos a pantalla completa en móvil. Abrir Nueva cuenta a 375 px; `contrasena-visible-375.jpg` muestra márgenes y contenido detrás. `Dialog.Content` acepta `class` y permite evaluar una variante local para crear/restablecer; los confirmadores T09 no exponen esa variante, y modificarlos está fuera del alcance. Coordinar una corrección compartida o una excepción explícita al inventario, sin alterar T09 desde esta revisión. La reutilización obligatoria no elimina el requisito.

3. **Bloqueante — formulario fuera de la arquitectura acordada.** `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/usuarios/+page.svelte:176` y `:432`: validación manual con `safeParse` y formulario propio; `apps/web/AGENTS.md` §2 y `plan.md` §Diseño exigen Superforms + Formsnap con el esquema compartido, modo SPA. Reproducir inspeccionando el formulario de crear/restablecer; no usa esos mecanismos. Migrar ambos flujos conservando el borrado de contraseña, o solicitar al coordinador una excepción documentada si el patrón no permite satisfacer seguridad y contrato.

4. **Sugerencia — evidencia de datos no muestra lista real ni fila propia.** `apps/web/e2e/shots/t27.shots.ts:15` y `:47`: incluso `datos` intercepta el listado y devuelve una sola cuenta ficticia. Las capturas de 375 y 1280 no muestran la semilla ni el aspecto de la fila propia. Mantener simulaciones para estados controlados y añadir o sustituir evidencia con listado real de semilla sin revelar secretos; la prueba E2E sí verifica la fila propia. No se afirma que CA-57 exija explícitamente datos reales.

5. **Sugerencia — menú vacío en fila propia.** `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/usuarios/+page.svelte:296` y `apps/web/src/lib/components/admin/data-table/data-table.svelte:250`: se ocultan correctamente los elementos, pero T08 siempre dibuja el botón de acciones. En la cuenta propia abre un menú vacío; conviene permitir al componente compartido omitir el disparador para filas sin acciones. T08 queda fuera del alcance T27.

- «Quitar filtros» es comportamiento compartido T08 y fue aceptado expresamente; no se registra contra T27. Paginación en vacío/error aceptada expresamente.
- Seguridad por lectura: generador de 24 caracteres con `crypto.getRandomValues` y rechazo, sin almacenamiento local, URL, consola ni secreto en toasts en esta pantalla. El efecto limpia la contraseña al cerrar; la carrera anterior afecta la asociación y disponibilidad del resultado. Las capturas usan contraseña ficticia del fixture, no semilla. No se inspeccionó memoria interna del navegador tras cierre.

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md).

| Skill | Procedimiento o comando | Resultado |
|-------|-------------------------|-----------|
| Taste Skill | Bordes, sistema, copy, teclado y responsive; inspección de datos en 375/1280 y contraseña móvil | Jerarquía y sistema coherentes en capturas inspeccionadas; pantalla completa móvil pendiente. |
| Impeccable | `context`, craft-floor, mode-operate, audit, critique A/B, `detect --json` | Detector `[]`. Auditoría acotada: accesibilidad 3/4 (axe pasa, menú vacío), rendimiento 3/4 (sin perfil), tema 4/4, responsive 2/4 (diálogos), integridad 2/4 (carrera y patrón de formulario). Crítica: acciones agrupadas y textos claros; la interrupción de petición puede confundir. |
| Review animations | `SKILL.md` y `STANDARDS.md`, revisión de componentes compartidos | Sin animación nueva en T27; diálogos reutilizan movimiento compartido. No se evaluó interacción visual en vivo ni reduced motion en esta pasada. |

- Corregido: nada; revisión de solo lectura.
- Descartado: cambios a T08/T09 fuera del alcance; `ease-in` de salida se conserva por DESIGN.md.
- Propuestas a DESIGN.md / AGENTS.md: ninguna; resolver con coordinador la variante móvil compartida.
- Questions skipped: encargo no interactivo.

## Estado final — 2026-12-03 12:53 CST (America/Mexico_City)
- Estado: hecho, veredicto cambios. Pendiente sin commit: este checkpoint; sin capturas propias.
- Bloqueo: ninguno para la revisión. La corrección de los componentes compartidos requiere coordinación por el alcance.
- Siguiente acción: coordinador verifica hallazgos y despacha correcciones; revisar de nuevo la carrera con petición demorada y los diálogos móviles.
