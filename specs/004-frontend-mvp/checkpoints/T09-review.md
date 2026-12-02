# T09 — revisión

- Fecha: 2026-12-02 10:22 CST (America/Mexico_City)
- Feature: 004-frontend-mvp; tarea: T09; rol: reviewer; estado: en curso
- Rama: feat/004-t09-dialogs; worktree: /home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T09
- Base: 29d2f2c; HEAD: b2eacf8
- Pendiente sin commit: este checkpoint, en curso.
- Pruebas: pendientes.
- Bloqueo: ninguno.
- Siguiente acción: revisar documentos, diff y ejecutar pruebas del encargo.
- Coordinador: t6g; sesión Concord: codex:27cae4b3.

## Avance

- Diff y log revisados: 3 commits, archivos dentro del alcance del implementer; HEAD coincide.
- Vitest: 19 archivos, 47 pruebas aprobadas. `scripts/frontend/check-tokens.sh`: aprobado. `screenshots.sh T09 --check`: aprobado.
- Playwright T09 en curso; revisión de contrato y diseño en curso.

## Hallazgos

**Veredicto: cambios.**

1. **Bloqueante — el conflicto no muestra el mensaje de la API.** `apps/web/src/lib/components/admin/dialogs/conflict-dialog.svelte:6` y `:44`: la API pública solo admite `changes` y `onreload`; siempre pinta `t.conflictDescription`, que atribuye el cambio a otra persona. Para reproducir, pasar un `EDIT_CONFLICT` producido por una actualización automática: no existe prop para mostrar el `message` recibido y la explicación resulta incorrecta. El inventario C-16 y `apps/web/AGENTS.md` §4 exigen mostrar el mensaje del servidor. Aceptar y renderizar el mensaje recibido, conservando las dos acciones y la alternativa de copia.

2. **Bloqueante — el respaldo de sesión acepta y persiste cualquier dato sin contrato de exclusión.** `apps/web/src/lib/components/admin/dialogs/session-expired-dialog.svelte:14` y `:26`: `value: unknown` se guarda íntegro al abrir; `apps/web/src/lib/drafts/index.ts:12` también serializa cualquier valor. Reproducción: un formulario consumidor pasa su objeto completo con contraseña, token u otro campo sensible; ese dato queda en `localStorage` por siete días. La cabecera solo dice «contenido actual» y no exige seleccionar campos seguros, pese al requisito de no guardar datos sensibles. Definir un contrato explícito y seguro para el contenido respaldable, exigir al consumidor una selección no sensible y cubrirlo con pruebas; no pasar formularios completos por defecto.

3. **Bloqueante — sin reintento accesible de comprobación de sesión tras un fallo.** `apps/web/src/lib/components/admin/dialogs/session-expired-dialog.svelte:30` y `:57`: si `get-session` falla al volver del login, aparece «Inténtalo de nuevo», pero solo se comprueba en el evento `focus`; no hay acción de reintento ni retroalimentación para sesión nula o usuario distinto. Reproducción: abrir login, completar acceso y devolver el foco mientras falla la red; recuperar la red: el diálogo permanece abierto sin control para verificar de nuevo. Agregar «Ya inicié sesión / Reintentar», anunciar comprobación y resultado, y mantener la relectura al volver el foco.

**Observaciones de los casos solicitados:** El botón ×, Escape y cierre externo cierran el diálogo sin borrar el formulario ni su respaldo; la guardia de cambios sigue dependiendo del consumidor. Un siguiente guardado solo reabre A-07 si el formulario vuelve a tratar el 401; no hay consumidor real en esta tarea para verificarlo. El componente destructivo recibe título y descripción como props y muestra el nombre en la etiqueta; el texto genérico está en la demostración (`packages/shared/src/ui-text/dialogs.ts`), por lo que sugiero nombrar el elemento también en el título de ejemplo, sin clasificarlo como bloqueo de la API. Con sesión válida del mismo usuario, el evento de foco cierra el diálogo y conserva el texto según E2E; no anuncia éxito ni estado pendiente, y el fallo queda cubierto por el hallazgo 3.

**Otros contratos:** `draftKey` separa usuario y recurso, caduca, captura cuota, escucha `storage` y ofrece `removeDraft`; la limpieza tras guardar y desactivación de `unsavedGuard` se ejemplifican en la sección de demostración y dependen del consumidor. `beforeunload` y navegación interna están implementados; la navegación de guardado requiere que el consumidor marque limpio antes de navegar. No existe aquí un formulario real para comprobar el flujo sin cambios con `redirectTo` seguro ni integración de T20/T24/T29. La API de confirmación/destructivo admite textos y acciones; coincidencia exacta y anuncio de habilitación están implementados. La alternativa manual de copia está probada.

## Pruebas y evidencia

- `pnpm --filter @fo/web test`: 19 archivos, 47 pruebas aprobadas.
- `scripts/frontend/check-tokens.sh`: aprobado.
- `FO_TASK=T09 pnpm --filter @fo/web test:e2e t09-`: 10 aprobadas en Chromium móvil y escritorio, incluyendo axe de destructivo, sesión y alternativa de conflicto.
- `scripts/frontend/screenshots.sh T09 --check`: aprobado. Revisadas las 12 capturas existentes de 375 y 1280: jerarquía y alineación coherentes; no se observó desborde evidente. La prueba de desborde y Escape/foco cubre destructivo; no se verificó independientemente trampa y retorno de foco para todos los diálogos ni se midieron todos los objetivos de 44 px. No se generaron capturas propias.
- Puerto 5209 cerrado después de Playwright. Diff dentro del alcance del encargo implementer. No se editó código ni se creó commit.

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento o comando | Resultado |
|---|---|---|
| Taste Skill | checklist de bordes, sistema, teclado, textos y tamaños sobre capturas y código | Jerarquía y sistema coherentes; hallazgos de sesión y contrato arriba. |
| Impeccable | context, craft-floor, mode-operate, audit y critique A/B; `impeccable detect --json apps/web/src/lib/components/admin/dialogs/*.svelte` | Detector `[]`; auditoría parcial: accesibilidad 2/4, rendimiento 3/4 (sin perfilado), tema 4/4, responsive 3/4, integridad 2/4. La comprobación manual completa de foco y objetivos queda pendiente. |
| Review animations | SKILL y STANDARDS; revisión de reutilización de primitivas y capturas | Sin animación nueva propia en estos componentes; no se midieron curvas ni reduced motion en ejecución. |

- Corregido: nada; revisión sin editar código.
- Descartado: cambio de identidad visual o más movimiento, por DESIGN.md.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

## Cierre

- Fecha: 2026-12-02 10:23 CST (America/Mexico_City).
- Estado: revisión terminada, cambios solicitados; bloqueo operativo: ninguno.
- Pendiente sin commit: este checkpoint. Siguiente acción: coordinador reproduce y decide los hallazgos antes de devolver T09 al implementer.
