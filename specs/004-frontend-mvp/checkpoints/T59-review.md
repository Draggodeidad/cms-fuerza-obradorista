# T59 — Revisión

- Fecha: 2026-12-05 00:47 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T59 · Rol: reviewer · Estado: hecho
- Rama: `feat/004-t59-a11y-coverage` · Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T59`
- Base: `9c20a10` · HEAD: `c9c480f` · Terminal coordinador: `t6g` · Sesión: `01a244f1-55cb-7bd1-b5a4-9a029785c61b`
- Veredicto: **cambios**.

## Hallazgos

1. **Bloqueante — reposo de axe no garantizado** (deducido), `apps/web/e2e/t59-dialogs.e2e.ts:151`. `axeAtRest` espera la desaparición de `data-starting-style` y dos cuadros, pero una transición de opacidad de 120 ms puede seguir activa después. Al abrir un diálogo con esa transición, axe puede medir colores intermedios y producir resultados de contraste incorrectos. Esperar la finalización de las animaciones y transiciones finitas relevantes, y comprobar que no queden activas antes de ejecutar axe; conservar una espera acotada para diagnosticar animaciones infinitas.
2. **Sugerencia — el muestreo no garantiza capturar cada animación** (deducido), `apps/web/e2e/t59-dialogs.e2e.ts:35`. `getAnimations()` se consulta una vez por cuadro: una animación creada y cancelada o terminada entre dos muestras, o retirada con su nodo antes de la muestra, puede pasar inadvertida. Reproducción conceptual: crear y cancelar una animación de transform entre dos callbacks de `requestAnimationFrame`. Instrumentar creación y eventos de animación/transición, o documentar ese límite en la evidencia; el control positivo de 200 ms sí valida la detección de una animación suficientemente larga en la misma página.

## Comprobaciones

- `git diff 9c20a10..HEAD` y log: cambios en pruebas T59, filas/límites de evidencia y checkpoint del implementer, dentro del alcance.
- Inventario cotejado con `rg "Dialog.Root|AlertDialog.Root|Sheet|Popover|DropdownMenu|Select.Root" apps/web/src --glob '*.svelte'` y usos de producto: no se identificó una superficie omitida. Las listas y confirmación nativas quedan fuera del DOM de axe, como documenta el checkpoint.
- Solo hay un `test.fixme` condicional: cuatro combinaciones axe de T59-D1; casos de movimiento siguen activos. D1 está documentado y tiene seguimiento T61. No se identificaron otros `fixme`; hay ocho omisiones de superficies móviles en escritorio.
- Sin `waitForTimeout` ni localizadores por orden; recursos temporales revisados con UUID y limpieza en `finally`.
- Única ejecución autorizada: `FO_TASK=T59 pnpm --filter @fo/web test:e2e t59- --workers=3` con mutación temporal de `app.css`: se reintrodujo escala en estados de `motion-pop` y en la propiedad global de transición reducida. Resultado esperado ante mutación: **98 fallos, 116 aprobadas, 12 omitidas**; errores registran `transitionProperty: scale`. La mutación se ajustó durante la ejecución, así que las primeras pruebas corrieron con la versión inicial. No se ejecutó una suite limpia independiente por el límite del encargo; el implementer registra 214 aprobadas y 12 omitidas.
- `git diff --exit-code -- apps/web/src/app.css`: correcto tras restauración. `git diff --check`: correcto para archivos seguidos.

## Archivos pendientes (sin commit)
- `specs/004-frontend-mvp/checkpoints/T59-review.md`: este informe; sin commits según encargo.

## Bloqueo
Ninguno para entregar la revisión. CA-44 sigue pendiente por T59-D1.

## Siguiente acción
Coordinador: verificar el hallazgo de reposo y devolver T59 para ajustar la espera antes de axe; conservar seguimiento de T59-D1 en T61.
