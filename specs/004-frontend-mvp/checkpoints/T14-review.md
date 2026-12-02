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

## Segunda revisión — 2026-12-02 15:26 CST (America/Mexico_City)

Estado: en curso. Worktree y rama verificados; HEAD `52bb036`. Se revisará el diff, contrato, diseño y pruebas del encargo.

Avance: diff y contrato revisados; Vitest 59/59, tokens y E2E 8/8 correctos. Se verifica foco, errores y evidencia visual propia.

### Resultado

Veredicto: **cambios**. Diff `9bd1b53..52bb036` y log desde `d9649be`: archivos de componentes, demo, pruebas, evidencia y checkpoint dentro del alcance T14.

**Bloqueante — estado inválido y foco del campo de dirección**, `apps/web/src/lib/components/admin/editorial/slug-field.svelte:37` y `:48`. En `/dev/ui`, escribir `Mala dirección` y enfocar el campo a 375 o 1280: el input tiene `aria-invalid=true` y mensaje, pero su borde de error tiene ancho computado 0; el borde del contenedor permanece neutral. Además el contenedor usa `outline-primary` guinda, mientras `DESIGN.md` exige el token azul `focus`; el foco nativo del input deja un segundo contorno parcial. Evidencia `review-2/direccion-{375,1280}.png`. Aplicar el estado inválido al borde del contenedor y un único foco visible con token `focus`; probar estilos computados y teclado, no solo el atributo ARIA.

### Revisión de puntos anteriores y encargo

1. **Resuelto**: requisitos inicialmente ocultos; E2E simula 400 con faltantes de nota y álbum, comprueba foco del campo y de imagen por `mediaId`, limpieza al editar y al publicar. La prueba verifica que `onrequirements` entrega `details.missing` al consumidor; sin conexión el panel y los destinos no aparecen.
2. **Resuelto**: `transition` acepta `details` y entrega faltantes mediante `onrequirements`; inspección de cabecera y E2E anterior. La demostración consume el callback.
3. **Resuelto parcialmente**: aviso usa warning, `status`, lista compacta y foco inicial; cambios de `missing` no vuelven a enfocar mientras siga visible por la guarda `visible`. Es coherente al volver del botón Publicar; no se ejecutó lector de pantalla. El hueco vacío desapareció; mensajes aparecen debajo de los botones, que permanecen en su posición. E2E verifica `INVALID_TRANSITION` y diálogo `EDIT_CONFLICT`; requisitos muestran panel en lugar del mensaje.
4. **Resuelto**: demo usa etiquetas visibles por destino, ver capturas nuevas.
5. **No resuelto completamente**: prefijo integrado y sin desborde en ambos anchos, pero invalidación y foco del contenedor fallan como indica el hallazgo.
6. **Resuelto**: separación de badge y acciones mediante `gap-md`, sin modificar badge compartido; capturas muestran jerarquía legible.

Las pruebas nuevas de requisitos fallarían sin la conexión del callback y la demo anteriores por sus aserciones de foco y presencia; las pruebas de álbum y publicación detectan ausencia de limpieza. Esto se comprobó por inspección de aserciones y diff, sin ejecutar mutaciones sobre el código. Las pruebas actuales no detectan el borde inválido ni el token de foco.

## Skills
⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
|---|---|---|
| Taste Skill | bordes, sistema, teclado, texto y responsive; capturas a 375 y 1280 | Hallazgo de foco y borde; sin desborde medido. |
| Impeccable | context, craft-floor, mode-operate, audit y critique A/B; `detect --json` | Detector `[]`; auditoría parcial 0–4: accesibilidad 2, rendimiento 3 por inspección, tema 3, responsive 3, integridad 2. Sin medición de rendimiento ni lector de pantalla. |
| Review animations | SKILL y STANDARDS; inspección de barra y diálogos | Sin animación propia nueva; reutiliza diálogos existentes. |

- Corregido: nada; revisión sin edición de código.
- Descartado: cambiar badge, paleta o animación por preferencia; respetan el sistema.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

### Pruebas y cierre — 2026-12-02 15:27 CST (America/Mexico_City)

- `pnpm --filter @fo/web test`: 22 archivos, 59 pruebas correctas.
- `scripts/frontend/check-tokens.sh`: correcto.
- `FO_TASK=T14 pnpm --filter @fo/web test:e2e t14- --workers=4`: 8 correctas, Chromium escritorio y móvil, incluida axe; Playwright utilizó 2 workers.
- Capturas propias en `evidence/T14/review-2/`, inspeccionadas a 375 y 1280. Puerto 5214 cerrado.
- Estado: hecho; sin commits ni push. Siguiente acción: coordinador verifica el hallazgo y solicita corrección.
