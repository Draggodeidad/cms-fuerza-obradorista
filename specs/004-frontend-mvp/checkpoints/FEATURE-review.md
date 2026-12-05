# FEATURE — Checkpoint de reviewer

- Fecha: 2026-12-05 00:04 CST (America/Mexico_City)
- Feature: 004-frontend-mvp
- Tarea: FEATURE
- Rol: reviewer
- Estado: en-curso
- Rama: HEAD separado
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-FREV`
- Commit base de revisión: `main...c8da6eb`
- Último commit: `c8da6eb`
- Terminal coordinador: `t6g` · Sesión Codex: desconocida

## Avance
- [x] Encargo, instrucciones y worktree verificados.
- [ ] Revisión transversal y trazabilidad.

## Archivos pendientes (sin commit)
- Este checkpoint, en curso.

## Pruebas
- Ninguna todavía.

## Bloqueo
Ninguno.

## Siguiente acción
Inspeccionar el diff, seguridad transversal y la evidencia de criterios.

## Avance de revisión transversal
- Inspeccionados los puntos de render HTML, CSP, sesión y cabeceras; sin conclusión de vulnerabilidad en esta pasada.
- La evidencia T37 reconoce cobertura parcial de accesibilidad y dos fallos de foco asignados a T56 en curso. Se contrasta su alcance contra los criterios.
- Lint y typecheck en ejecución.

## Comprobaciones intermedias
- `pnpm lint`: correcto; incluye arquitectura, Prettier y tokens.
- Trazabilidad: CA-44 y CA-46 exigen alcance completo, mientras T37 declara diálogos y transiciones sin recorrer; CA-45 conserva dos aserciones omitidas, objeto de T56.

## Hallazgos y veredicto

**Veredicto: cambios** para el cierre sobre `c8da6eb`. T56–T58 están en curso y esta revisión no presupone su resultado.

### Bloqueante 1 — CA-45: retorno de foco sin acreditar
- **Evidencia existente reproducida por T37, no repetida en esta revisión:** `specs/004-frontend-mvp/evidence/T37/auditoria.md:44` y `apps/web/e2e/t37-dialogs.e2e.ts:381` documentan D5/D6; las aserciones siguen en `fixme` en este HEAD.
- **Reproducción:** editar una nota, provocar 401 o 409 al guardar y cerrar el diálogo con Escape; T37 observó pérdida del foco en ambos tamaños. CA-45 requiere todos los flujos con teclado.
- **Corrección:** completar T56, reactivar las aserciones de foco y ejecutar ambos escenarios en escritorio y móvil; actualizar evidencia de cierre.

### Bloqueante 2 — CA-44 y CA-46: cobertura declarada parcial
- **Deducido de la evidencia, no se afirma defecto visual concreto:** `docs/frontend/evidencia.md:48`, `:52` y `:71` reconocen diálogos y transiciones sin barrido completo; `specs/004-frontend-mvp/spec.md:139` y `:141` exigen axe en todas las pantallas y sus diálogos y ausencia de transformaciones con movimiento reducido. La tabla de trazabilidad asigna ambos a T37, pero las pruebas documentadas solo acreditan la muestra.
- **Reproducción:** comparar los alcances de los criterios y la evidencia citada; `apps/web/e2e/t37-reduced-routes.e2e.ts:5` espera reposo y su caso de diálogos cubre los primeros, por lo que no demuestra todas las transiciones.
- **Corrección:** completar un inventario de diálogos y transiciones, verificar los pendientes con axe y movimiento reducido, y registrar comandos y resultados; o elevar explícitamente al usuario una modificación del alcance de los criterios antes del cierre.

## Pruebas y límites
- `pnpm lint`: correcto.
- `pnpm typecheck`: correcto, 0 errores y 1 aviso de reactividad en `apps/web/src/lib/components/admin/password-form/password-form.svelte:39`; corresponde a T57 en curso.
- Lectura de diff, cabeceras, puntos de HTML, sesión, rutas dev y trazabilidad. Sin suite E2E ni Lighthouse, conforme al encargo. No se ha demostrado una vulnerabilidad transversal en la muestra; no es una auditoría exhaustiva.

## Estado final
- Fecha: 2026-12-05 00:05 CST (America/Mexico_City)
- Estado: hecho; sin commits. Archivo pendiente: este checkpoint.
- Bloqueo: ninguno para entregar la revisión; hallazgos bloquean cierre de feature según alcance examinado.
- Siguiente acción: coordinador verifica hallazgos, integra T56–T58 y completa la evidencia de CA-44–46 antes de cerrar.
