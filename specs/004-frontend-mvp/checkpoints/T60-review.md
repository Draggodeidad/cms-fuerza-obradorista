# T60 — checkpoint de revisión

- Fecha: 2026-12-05 00:26 CST (America/Mexico_City)
- Feature: 004-frontend-mvp; tarea: T60; rol: reviewer; estado: en curso.
- Rama: feat/004-t60-dev-cold-start; worktree: /home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T60
- Base: e3f1a97; último commit: 98d1d2b.
- Pendientes sin commit: este checkpoint, recién creado.
- Pruebas: pendientes.
- Bloqueo: ninguno.
- Siguiente acción: revisar diff, documentos y ejecutar las pruebas del encargo.
- Coordinador: t6g; sesión Codex: 01a244e2-1292-7170-a812-81242f6e596c.

## Avance
- Diff y handoff revisados; archivos de implementación dentro del alcance de la tarjeta. Se inicia comparación de base y HEAD; la configuración se restaurará mediante trap.
- Base: `check-cold-start.mjs T60 --attempts=2` devolvió 0 y 2/2 rondas 200; no reprodujo el fallo intermitente en esta ejecución. Build y presupuesto de base en curso.
- Base restaurada: `git diff --exit-code -- apps/web/vite.config.ts` limpio. Build y presupuesto base: correctos; galería detalle 58610 B gzip, nota detalle 1683 B gzip; portada y listados 0 B.
- `pnpm lint`: correcto; `pnpm typecheck`: correcto, 0 errores y 0 advertencias.
- Build de HEAD correcto. Prueba de tres arranques, presupuesto de HEAD y E2E filtrada en curso.
- Inspección de Vite 8.4.0: `prepareRolldownScanner` y `prepareRolldownOptimizerRun` reciben `optimizeDeps.rolldownOptions.tsconfig`; no es `build.rolldownOptions`. La transformación habitual de la app es otra ruta; el escaneo sí procesa entradas y omite opciones tsconfig durante él.
- Presupuesto HEAD: correcto, idéntico a base (galería detalle 58610 B, nota detalle 1683 B). Hallazgo reproducido: servidor HTTP ajeno en puerto 5299 devuelve 200 a todo; `check-cold-start.mjs T99 --attempts=1` informó éxito y exit 0 sin comprobar que era su servidor. Esta prueba tocó la misma caché durante la tanda T60; se repetirá la tanda en aislamiento.
- E2E solicitada: 62 aprobadas. Se repiten tres arranques aislados y se examinan fallos y limpieza del script.

## Resultado de revisión

**Veredicto: cambios.** El ajuste parece acotado al optimizador, pero el verificador admite falsos positivos y expone el log completo ante errores. No se reprodujo el 500 de la base en esta sesión; la causa completa descrita por implementer queda sin confirmación independiente.

### Bloqueantes

1. **Falso positivo con puerto ocupado — `scripts/frontend/check-cold-start.mjs:37` y `:94`.** Reproducido: iniciar en 5299 un servidor HTTP ajeno que responde 200 a cualquier ruta y ejecutar `node scripts/frontend/check-cold-start.mjs T99 --attempts=1` devolvió `Intento 1/1 correcto` y código 0. `waitPort` acepta cualquier proceso que escuche, sin comprobar que el hijo siga vivo ni que su servidor esté listo; las peticiones prueban al servidor ajeno. Esto invalida la evidencia del criterio de arranque en frío. Corregir detectando puerto ocupado antes de arrancar y comprobando la salida y preparación del hijo propio; devolver error si falla.
2. **Divulgación y persistencia de log — `scripts/frontend/check-cold-start.mjs:108`–`:114`.** Deducido del código: ante cualquiera de las trazas buscadas se imprime sin filtrar el log íntegro del servidor, que puede incluir datos sensibles; además `process.exit(1)` impide ejecutar el `finally` y deja el log temporal. Reproducción de control de flujo: provocar una traza `TypeError:` con un marcador ficticio en el log del servidor y observar la salida y el archivo temporal; no se reprodujo con datos reales. Corregir imprimiendo solo diagnóstico seguro y sanitizado, asignando `process.exitCode` y dejando que `finally` cierre y elimine el temporal, incluso en error.

### Sugerencia

- **Interrupciones y limpieza — `scripts/frontend/check-cold-start.mjs:59`–`:79`, `:88`–`:91`.** Deducido: el hijo es un grupo desacoplado, pero no hay manejadores de SIGINT/SIGTERM; al interrumpir el verificador el `finally` no está garantizado y puede quedar el servidor. Además se cancela el temporizador SIGKILL al salir el líder, sin comprobar que todos los descendientes hayan salido. Agregar manejo de señales y comprobar que el grupo/puerto quede libre. En los tres arranques normales aislados el puerto 5260 sí quedó libre; no se verificó una interrupción.

## Evidencia y límites

- `git diff e3f1a97..98d1d2b` y log: un commit; archivos dentro de la tarjeta T60. `git diff --exit-code` limpio tras restaurar `vite.config.ts`; solo este checkpoint sin seguimiento.
- Base: `node scripts/frontend/check-cold-start.mjs T60 --attempts=2`: 2/2 rondas 200, código 0; no reprodujo el 500 ni la traza en esta ejecución. HEAD: mismo comando con `--attempts=3`, repetido en aislamiento, 3/3 rondas 200, código 0; puerto libre al terminar. La naturaleza intermitente y el falso positivo descrito limitan la conclusión.
- `pnpm --filter @fo/web build`: correcto en base y HEAD. `node scripts/frontend/bundle-budget.mjs`: correcto en ambos; resultados iguales: detalle galería 58610 B gzip, detalle nota 1683 B, portada/listados 0 B. Esto compara tamaños, no certifica identidad byte a byte.
- Vite 8.4.0 pasa `optimizeDeps.rolldownOptions.tsconfig` tanto a `prepareRolldownScanner` como a `prepareRolldownOptimizerRun` para cliente y SSR; no es la configuración `build.rolldownOptions`. Por lectura de código, afecta la interpretación de tsconfig durante escaneo y preempaquetado, incluyendo archivos procesados por esas fases, por lo que no debe afirmarse que solo afecta dependencias sin matiz. El pipeline normal de transformación de la app y el build tienen configuración separada. `$lib` también está explícito en `resolve.alias`; `paths`, decoradores y JSX durante escaneo/preempaquetado podrían interpretarse distinto, sin prueba específica de todos esos casos. Build y presupuestos actuales no muestran regresión; no garantizan semántica idéntica en todos los módulos.
- `FO_TASK=T60 pnpm --filter @fo/web test:e2e t54- t05- t09- --workers=3`: 62 aprobadas. `pnpm lint`: correcto. `pnpm typecheck`: correcto, 0 errores y 0 advertencias.
- Caché: el borrado explícito apunta únicamente a `apps/web/node_modules/.vite`; no se auditó el comportamiento interno de Vite o de los demás comandos.

## Cierre

- Fecha: 2026-12-05 00:31 CST (America/Mexico_City)
- Estado: hecho, con cambios solicitados; bloqueo operativo: ninguno.
- Pendiente sin commit: este checkpoint. Sin commits ni push.
- Siguiente acción: coordinador verificar hallazgos y devolver al implementer para corregir el verificador y repetir las pruebas.
