# T24 — Checkpoint de reviewer

- Fecha: 2026-12-03 18:21 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T24 · Rol: reviewer · Estado: en-curso
- Rama: `feat/004-t24-media-library`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T24`
- Commit base: `90091b4` · Último commit: `37a7c29`
- Terminal Herdr: desconocida · Sesión Codex: desconocida · Coordinador: t6g

## Avance
- Verificados encargo, instrucciones, rama, worktree y HEAD.
- Pendiente revisión de contrato, diseño, evidencia y pruebas.

## Archivos pendientes
- Este checkpoint, sin commit.

## Pruebas
- Pendientes.

## Bloqueo
- Ninguno.

## Siguiente acción
- Inspeccionar diff, documentos y ejecutar las pruebas del encargo.

## Avance de revisión
- Diff y alcance examinados; HEAD coincide. `check-tokens` y `screenshots.sh T24 --check` terminaron correctamente. Vitest y E2E en curso.
- Impeccable context identificó PRODUCT.md y DESIGN.md; detect devolvió `[]`. Inspección de contrato y capturas en curso.
- Vitest: 27 archivos, 75 pruebas aprobadas. Evidencia visual inspeccionada en ambas anchuras; se detectó hoja móvil parcial y capturas de detalle recortadas. Continúa análisis de carreras y E2E.

## Resultado final
- Fecha: 2026-12-03 18:23 CST (America/Mexico_City)
- Estado: hecho · Veredicto: **cambios**.
- Alcance: los cinco commits y archivos modificados están dentro del alcance del implementer. Sin cambios al código durante la revisión.

### Hallazgos bloqueantes

1. **Hoja móvil no ocupa toda la pantalla** — `apps/web/src/routes/admin/(session)/(panel)/(gated)/medios/+page.svelte:398`. Reproducido visualmente en `evidence/T24/detalle-375.jpg`: queda visible aproximadamente una cuarta parte de la rejilla a la izquierda. `Sheet.Content` aplica `data-[side=right]:w-3/4` con mayor especificidad que `w-full`. CA-10 y el encargo piden hoja a pantalla completa en móvil. Corregir la anchura con una regla de igual especificidad para móvil y comprobar el rectángulo a 375 px.

2. **Respuesta tardía puede abrir confirmación para otra imagen** — `+page.svelte:205` y `:210`. Deducido del código, no reproducido: retrasar el segundo GET de usos iniciado al pulsar Eliminar sobre A, cerrar el detalle y abrir B antes de su respuesta. `loadUsage` descarta la respuesta obsoleta, pero `prepareDelete` continúa y puede abrir el diálogo para B con los usos vacíos actuales, incluso antes de que termine su consulta; `remove` utiliza el `selected` actual. La API sigue impidiendo eliminar un medio en uso, pero puede eliminarse B sin haber completado la comprobación previa específica. Capturar ID y secuencia al iniciar, verificar que siguen vigentes después del await y asociar la confirmación y DELETE al mismo ID; invalidar operaciones al cambiar/cerrar detalle. Igualmente proteger la respuesta tardía de DELETE, que actualmente puede cerrar un detalle nuevo y actualizar su estado.

3. **Un aviso 404 desplaza los controles que ya se pueden tocar** — `+page.svelte:264`. Deducido del flujo y estructura: abrir un enlace directo inexistente con respuesta de detalle demorada; al llegar el 404, `missingError` inserta un aviso encima del buscador y lo desplaza, incumpliendo la regla de que nada que aparezca desplace lo que se toca. Reservar espacio o colocar el aviso sin mover los controles y comprobar posiciones antes/después de la respuesta tardía.

4. **Evidencia del detalle incompleta** — `apps/web/e2e/shots/t24.shots.ts` y `specs/004-frontend-mvp/evidence/T24/detalle-{375,1280}.jpg`. Reproducido al mirar ambas capturas: el detalle se corta antes de mostrar juntos sus acciones y usos; en escritorio se corta incluso el crédito. El chequeo de archivos pasa, pero no verifica legibilidad ni completitud. Capturar la hoja completa, o vistas complementarias legibles del detalle y acciones, en ambas anchuras.

### Componentes compartidos
- Sin hallazgos adicionales atribuidos a componentes compartidos. El ancho de la hoja se corrige desde la llamada de T24; no requiere modificar el componente compartido.

## Skills
⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
|-------|---------------|-----------|
| Taste Skill | Bordes, sistema, teclado, textos y revisión visual de 375/1280 | Jerarquía y sistema coherentes; hoja móvil y evidencia incompleta arriba. Teclado no auditado exhaustivamente. |
| Impeccable | context, craft-floor, audit, critique A/B secuencial, `detect --json` | `detect`: `[]`. Auditoría indicativa 0–4: accesibilidad 3 (axe cubierto, teclado no exhaustivo), rendimiento 2 (carreras y desplazamiento), tema 4, responsive 2, integridad 2. Crítica: las acciones y estados son reconocibles, pero anchura y evidencia incumplen contrato. |
| Review animations | SKILL + STANDARDS: propósito, duración, interrupción y reduced motion | Sin animaciones propias nuevas en la página; diálogo y hoja reutilizan componentes compartidos. No se verificó movimiento cuadro a cuadro. |

- Corregido: nada; rol reviewer sin edición de código.
- Descartado: cambiar curva de salida a ease-out contradice DESIGN.md; se conserva como propuesta.
- Questions skipped: encargo no interactivo.

## Pruebas finales
- `pnpm --filter @fo/web test`: 27 archivos, 75 pruebas aprobadas.
- `scripts/frontend/check-tokens.sh`: aprobado.
- `FO_TASK=T24 pnpm --filter @fo/web test:e2e t24- --workers=2`: 20 aprobadas, incluyendo axe de biblioteca y detalle para ambos roles y tamaños. No cubre todas las carreras descritas.
- `scripts/frontend/screenshots.sh T24 --check`: aprobado para presencia; insuficiente para completitud visual, ver hallazgo 4.
- Puerto 5224: sin listener al finalizar.

## Archivos pendientes (sin commit)
- `specs/004-frontend-mvp/checkpoints/T24-review.md`: este informe.

## Bloqueo
- Ninguno para la revisión; los hallazgos bloquean la aceptación de T24.

## Siguiente acción
- El coordinador verifica los hallazgos y despacha correcciones al implementer; luego repite revisión y pruebas pertinentes.
