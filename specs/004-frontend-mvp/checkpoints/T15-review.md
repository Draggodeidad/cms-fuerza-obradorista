# T15 — Checkpoint de reviewer

- Fecha: 2026-12-02 05:30 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T15 · Rol: reviewer
- Estado: en-curso
- Rama: `feat/004-t15-login`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T15`
- Commit base: `f041e47` · Último commit: `955d4d8`
- Coordinador: `t6g` · Sesión: `codex:af4a617b`

## Avance
- [x] Encargo, rol, rama y worktree verificados; revisión iniciada.
- [ ] Contrato, diseño, skills y pruebas.

## Archivos pendientes
- Este checkpoint, sin commit.

## Pruebas
Pendientes.

## Bloqueo
Ninguno.

## Siguiente acción
Revisar documentos y diff; ejecutar pruebas del encargo.

### Avance de revisión
- Diff y alcance revisados: los archivos modificados corresponden al encargo del implementer.
- Vitest: 18 archivos y 43 pruebas aprobadas. `scripts/frontend/check-tokens.sh`: aprobado. El intento `pnpm check-tokens` no existe; se usó el comando documentado.
- E2E en ejecución; revisión de contrato y diseño en curso.

### Pruebas y comprobaciones
- `pnpm --filter @fo/web test -- --run`: 18 archivos, 43 pruebas aprobadas.
- `scripts/frontend/check-tokens.sh`: aprobado. `pnpm check-tokens` no existe; se ejecutó el script indicado por el encargo del implementer.
- `FO_TASK=T15 pnpm --filter @fo/web test:e2e t15- t03-`: 40 aprobadas en Chromium móvil y escritorio; incluye las pruebas etiquetadas axe de esas suites. No equivale a una auditoría de todas las pantallas y estados.
- `ss -ltn 'sport = :5215'`: sin proceso escuchando.
- Revisados diff, historial, documentos de contrato, rutas de sesión y capturas existentes. La cuenta regresiva está en `aria-live="polite"`, actualizada cada segundo; no se comprobó con lector de pantalla real. El botón TOTP se activa con cualquier contenido, aunque el envío exige seis dígitos; su ayuda indica seis dígitos, pero no explica que se envía automáticamente.

## Hallazgos

1. **Bloqueante — foco perdido al pasar al desafío y entre sus pantallas.** `apps/web/src/lib/components/admin/login-form/login-form.svelte:119` y `:152`. Tras enviar credenciales con 2FA, el botón enfocado desaparece al cambiar a TOTP, sin enfocar el título ni el campo; lo mismo ocurre al pulsar «Usar un código de respaldo» o «Volver», pues se desmonta el control enfocado. Reproducir con teclado: iniciar sesión con 2FA y observar `document.activeElement` tras el cambio; la navegación continúa desde el documento, sin anunciar la nueva pantalla. Corregir enfocando tras `tick()` el encabezado con `tabindex="-1"` o el primer campo apropiado en cada transición, incluido el estado de cuenta bloqueada y el aviso de respaldo; probar con teclado y lector de pantalla.
2. **Bloqueante — acción de verificar habilitada con código TOTP incompleto sin explicar el impedimento.** `apps/web/src/lib/components/admin/login-form/login-form.svelte:131` y `:303`. Introducir uno a cinco dígitos activa «Verificar», pero al pulsarlo `submitCode()` retorna sin mensaje ni acción. La ayuda pide seis dígitos, pero el control activo promete una acción y falla silenciosamente. Mantenerlo deshabilitado hasta seis dígitos con explicación accesible, o validar y mostrar el error al enviar; aclarar que se envía automáticamente al completar.
3. **Sugerencia — falta indicador visual de carga especificado.** `apps/web/src/lib/components/admin/login-form/login-form.svelte:263`. Al demorar el POST, el botón cambia a «Entrando…» y deshabilita los campos, pero no muestra el spinner solicitado por P-01. Añadir indicador accesible sin desplazar el botón.

No se repiten los problemas visuales ya señalados por el coordinador. La revisión visual usó las capturas existentes de T15, no una nueva comparación en navegador ni una prueba con lector de pantalla físico; no se afirma cobertura completa de estados o contraste deshabilitado. El código y pruebas verifican token renovado tras errores, expiración/fallo del widget, códigos traducidos, 429, nextStep y sesión existente. Recargar durante 2FA vuelve al formulario; el desafío no se recupera en UI y se puede iniciar nuevamente. No se detectó escritura de credenciales en URL, consola ni almacenamiento en el diff.

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
|-------|---------------|-----------|
| Taste Skill | §5 bordes, sistema, teclado, copy y responsive; capturas 375 y 1280 | Hallazgos arriba; problemas ya conocidos excluidos. Sin medición completa en navegador. |
| Impeccable | context, craft-floor, audit, critique A/B secuencial y `detect --json` | Detector `[]`; evaluación parcial: accesibilidad 2/4, rendimiento 3/4, tema 4/4, responsive 2/4, integridad 2/4; puntuaciones limitadas a evidencia disponible, sin auditoría de rendimiento instrumental. |
| Review animations | SKILL y STANDARDS; revisión del componente y estados | No hay animación específica añadida; transiciones funcionales requieren gestión de foco. |

- Corregido: nada; reviewer de solo lectura de código.
- Descartado: modo oscuro, cambios de paleta o animación extra por reglas del proyecto.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

## Veredicto
**cambios**. Resolver los hallazgos bloqueantes y volver a verificar teclado, estados y pruebas.

## Estado final
- Fecha: 2026-12-02 05:31 CST (America/Mexico_City)
- Estado: hecho · Bloqueo: ninguno.
- Archivos pendientes: este checkpoint sin commit.
- Siguiente acción: coordinador verifica hallazgos y despacha correcciones.
