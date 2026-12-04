# T25 — Checkpoint de reviewer

- Fecha: 2026-12-03 23:07 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · tarea: T25 · rol: reviewer · estado: en curso
- Rama: `feat/004-t25-social` · worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T25`
- Commit base: `88a0cac` · último commit: `d5a5cfd`
- Terminal: desconocida · sesión Codex: desconocida
- Archivos pendientes: este checkpoint sin commit.
- Pruebas: pendientes.
- Bloqueo: ninguno.
- Siguiente acción: revisar diff, contrato y pruebas del encargo.

## Avance y pruebas
- Diff y log revisados: archivos dentro del alcance; HEAD coincide con el encargo.
- `pnpm --filter @fo/web test`: 27 archivos, 75 pruebas aprobadas.
- `scripts/frontend/check-tokens.sh`: aprobado.
- `FO_TASK=T25 pnpm --filter @fo/web test:e2e t25- --workers=2`: 14 aprobadas, incluidas pruebas axe.
- `scripts/frontend/screenshots.sh T25 --check`: aprobado; inspeccionadas las 14 capturas existentes de móvil y escritorio. Puerto 5225 sin listener al terminar.
- Revisión de contrato y capturas completada; hallazgos derivados de código y evidencia señalados abajo.

## Hallazgos

1. **Bloqueante — respuestas tardías pisan cambios posteriores** · `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/redes/+page.svelte:80` y `:198`. Deducido del código: `load` aplica cualquier respuesta sin generación ni cancelación y `toggle` reemplaza la fila completa con la respuesta del PATCH. Para reproducir, retrasar con `page.route` un GET iniciado tras guardar, completar después un cambio de visibilidad y liberar el GET antiguo; o retrasar un PATCH de visibilidad mientras se edita esa misma red, y liberar la respuesta antigua después de la recarga de la edición. El estado mostrado vuelve a datos anteriores aunque el servidor ya tenga cambios nuevos. Secuenciar o invalidar solicitudes y reconciliar solo campos vigentes; añadir pruebas con respuestas deliberadamente invertidas.
2. **Bloqueante — interruptores activos que ignoran la acción** · `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/redes/+page.svelte:185` y `:291`. Deducido del código: mientras se guarda una red, solo su interruptor queda deshabilitado, pero `if (busyId) return` descarta los cambios en todas las demás. Con dos redes y un PATCH lento, tocar el interruptor de la segunda no envía petición ni comunica que está ocupado. Permitir operaciones independientes por ID o deshabilitar y comunicar de forma coherente todos los interruptores mientras se serializan.
3. **Bloqueante — errores del formulario sin icono** · `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/redes/+page.svelte:352`. Reproducido visualmente en `crear-errores-375.jpg` y `crear-errores-1280.jpg`: el error de URL aparece en rojo con texto pero sin icono, igual que los demás mensajes de validación y error general del formulario. `DESIGN.md` exige icono y mensaje para el estado de error. Incorporar un icono accesible/decorativo junto a cada mensaje de error pertinente.

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
|-------|---------------|-----------|
| Taste Skill | Bordes, sistema, texto, controles y capturas 375/1280 | Sin desborde evidente en evidencia; fallo de estado de error arriba. |
| Impeccable | context, craft-floor, audit y critique A/B secuencial; `detect --json` | Detector `[]`; auditoría manual: accesibilidad 3/4, rendimiento 3/4, tema 3/4, responsive 3/4, integridad 2/4. Las carreras y el error sin icono requieren corrección. |
| Review animations | SKILL y STANDARDS; lectura de reorder y diálogos compartidos | No se añade animación propia en T25; reorder y diálogos son compartidos. No se verificó movimiento en dispositivo real. |

- Corregido: nada; rol reviewer de solo lectura.
- Descartado: cambios de paleta, fuente y movimiento, por reglas del proyecto.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

## Veredicto
**cambios**. Los tres hallazgos son de T25; no se atribuyen defectos a componentes compartidos. Los escenarios de concurrencia son inferencias del código, no reproducción en navegador. Las capturas muestran los estados exigidos; su inspección no sustituye una prueba de hardware real.

- Estado: hecho · bloqueo operativo: ninguno.
- Siguiente acción: coordinador reproduce los escenarios de concurrencia y asigna las correcciones al implementer; volver a revisar después.
