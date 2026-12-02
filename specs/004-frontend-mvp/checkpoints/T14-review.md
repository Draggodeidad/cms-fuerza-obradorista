# T14 — Checkpoint de reviewer

- Fecha: 2026-12-02 15:14 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T14 · Rol: reviewer · Estado: en-curso
- Rama: `feat/004-t14-editorial`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T14`
- Commit base: `d9649be` · Último commit: `9bd1b53`
- Terminal Herdr: desconocida · Sesión Codex: desconocida

## Avance
- Verificados encargo, rama y worktree; revisión pendiente.

## Archivos pendientes (sin commit)
- Este checkpoint.

## Pruebas
- Pendientes.

## Bloqueo
Ninguno.

## Siguiente acción
Revisar diff, contratos y diseño; ejecutar las pruebas del encargo.

## Resultado de revisión
- Fecha de comprobación: 2026-12-02 15:15 CST (America/Mexico_City).
- Veredicto: **cambios**.
- Diff y log: dos commits; archivos dentro del alcance ampliado del encargo del implementer. No se modificaron los diálogos T09.

### Hallazgos
1. **Bloqueante — demostración de requisitos no representa el contrato**, `apps/web/src/routes/dev/ui/sections/t14-editorial.svelte:12` y `:74`. Abrir `/dev/ui`, seleccionar nota publicada o álbum: el panel aparece desde el inicio y mezcla los campos de ambas API, incluso sin un intento fallido. Todos sus enlaces apuntan al mismo input, por lo que la prueba tampoco verifica la navegación por campo o imagen. Conservar `missing` vacío hasta recibir `PUBLISH_REQUIREMENTS`, usar los faltantes correspondientes al tipo y asociar cada uno a su destino real; limpiar al resolverse y probar cada destino. El componente independiente sí se oculta con arreglo vacío, pero la integración demostrada no lo ejercita.
2. **Bloqueante — jerarquía y ritmo del panel**, `apps/web/src/lib/components/admin/editorial/requirements.svelte:26` y `:31`; `transitions.svelte:77`. En las capturas de 375 y 1280 el bloque entero usa tratamiento de error rojo, separa visualmente cada enlace unos 52 px y queda un hueco de unos 70 px después de las acciones por el mensaje vacío reservado. Parece una falla general y dificulta leer la lista de requisitos. Usar tratamiento de aviso discreto y compactar el ritmo conservando blancos táctiles de 44 px; reservar el espacio de errores sin separar excesivamente la siguiente sección.
3. **Bloqueante — campo de demostración sin etiqueta visible**, `apps/web/src/routes/dev/ui/sections/t14-editorial.svelte:75`. En ambas anchuras aparece un input vacío entre el panel y la dirección sin explicar su propósito. Tiene `aria-label`, pero no etiqueta visible. Sustituirlo por campos de ejemplo identificados con etiquetas visibles y destinos adecuados.
4. **Bloqueante — prefijo visual fuera del campo**, `apps/web/src/lib/components/admin/editorial/slug-field.svelte:37`. En 375 y 1280 `/notas/` queda separado del borde del input, de modo que la dirección no se percibe como un único control. Integrar el prefijo en un contenedor de campo coherente, manteniendo etiqueta y foco visibles.
5. **Sugerencia — peso visual del badge**, `transitions.svelte:66`. Se ve muy pequeño frente a los botones en las capturas. El componente reutilizado sí sigue `DESIGN.md` (label-sm y padding de badge); revisar la jerarquía de la barra sin alterar ese contrato compartido.

### Contrato y límites de verificación
- Las acciones por estado coinciden con ambas API; se usan confirmaciones T09, se deshabilitan acciones y se expone `aria-busy`. Los mensajes de `INVALID_TRANSITION` y `EDIT_CONFLICT` se muestran. Los errores de requisitos requieren que el consumidor conserve `details.missing`; la firma de retorno solo declara `code` y `message`, por lo que debe documentarse y probarse explícitamente esa integración.
- Se reutilizan los esquemas compartidos para validar y `slugify`; el error está asociado por `aria-describedby`. La ayuda de nota respeta la redirección y la de álbum advierte sobre enlaces anteriores.
- La prueba axe pasa para el estado cubierto; no acredita todos los diálogos ni los destinos individuales. No se verificó visualmente cada estado de las capturas existentes, solo requisitos a ambas anchuras.

## Skills
⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
|---|---|---|
| Taste Skill | bordes, sistema, teclado, copy y responsive; revisión visual de capturas | Hallazgos 2–5; sin desborde en prueba E2E. |
| Impeccable | context, craft-floor, mode-operate, audit, critique A/B y `detect --json` | Detector `[]`. Auditoría parcial (0–4): accesibilidad 2, rendimiento 3 por inspección, tema 3, responsive 3, integridad 2; no es medición de rendimiento. Crítica: jerarquía, densidad y etiqueta en hallazgos. |
| Review animations | SKILL y STANDARDS; barra y diálogos | No se añadió animación propia; diálogos T09 reutilizados. Sin hallazgo de movimiento. |

- Corregido: nada; rol de revisión.
- Descartado: aumentar el badge por sí solo como incumplimiento, pues respeta el token de `DESIGN.md`.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

## Pruebas ejecutadas
- `pnpm --filter @fo/web test`: 22 archivos, 59 pruebas, correcto.
- `scripts/frontend/check-tokens.sh`: correcto.
- `FO_TASK=T14 pnpm --filter @fo/web test:e2e t14- --workers=2`: 4 pruebas, correcto en Chromium móvil y escritorio, incluida axe.
- Puerto 5214: sin proceso escuchando al finalizar las pruebas.

## Estado final
- Estado: hecho. Bloqueo: ninguno. Archivo pendiente sin commit: este checkpoint.
- Siguiente acción: coordinador verifica los hallazgos y devuelve T14 al implementer para corrección.
