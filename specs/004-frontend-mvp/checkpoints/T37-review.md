# T37 — Checkpoint de reviewer

- Fecha: 2026-12-04 23:39 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T37 · Rol: reviewer · Estado: hecho
- Rama: `feat/004-t37-hardening`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T37`
- Commit base: `d2029ae` · Último commit: `dc3f4e7`
- Terminal Herdr y sesión Codex: desconocidas · Coordinador: `t6g`

## Veredicto: cambios

## Hallazgos

1. **Bloqueante — INP puede aprobar sin medir una interacción** (deducido del código), `apps/web/e2e/t37-inp.e2e.ts:25` y `:35`. `every` devuelve verdadero con `durations = []`; la existencia de Event Timing no demuestra que se haya observado la interacción. Reproducción conceptual: entrega una lista vacía al predicado; pasa igual que una medición inferior a 200 ms. La ausencia puede ser legítima para eventos inferiores a 16 ms, pero también ocultar una falla del observador; no distingue ambos casos. Corrección: verificar con una señal independiente que la interacción se registró o usar una medición que distinga de forma fiable ausencia por umbral de ausencia de observación, y declarar el límite hasta entonces. CA-48.
2. **Bloqueante — SEO comprueba presencia, no corrección** (deducido), `apps/web/e2e/t37-seo.e2e.ts:14` y `:37`. Una descripción o Twitter Card arbitraria no vacía y JSON-LD `true` pasan, al igual que una nota sin datos `NewsArticle` correctos. Para reproducir, sustituir esos valores por los ejemplos y ejecutar el caso SEO. Comparar tipo y campos esperados con los datos de semilla, incluyendo título, descripción, imagen y URL donde correspondan. CA-50; la tabla ya describe su alcance como presencia y URL, por lo que no acredita el criterio completo.
3. **Bloqueante — tabla de evidencia atribuye comandos y horas incongruentes** (verificado por comparación documental), `docs/frontend/evidencia.md:48` y `:52`. CA-44 atribuye a las 19:36 una ejecución combinada de rutas y diálogos con un worker; el checkpoint registra a esa hora solo las 20 repeticiones móviles de dos casos con tres workers. CA-48 atribuye la prueba INP a las 18:05 cuando el checkpoint registra 17:59; CA-56 carece de hora (`:60`). Reproducción: comparar esas filas con `checkpoints/T37.md` sección Pruebas. Corregir cada fila con comandos y horas realmente registrados y distinguir mediciones separadas.
4. **Sugerencia — movimiento reducido solo comprueba reposo** (deducido), `apps/web/e2e/t37-reduced-routes.e2e.ts:5`. Esperar hasta cinco segundos a cero animaciones no detecta transformaciones o fundidos prolongados que terminaron antes de la comprobación. La evidencia declara este límite; ampliar inspeccionando propiedades y duración durante transiciones si se pretende acreditar CA-46 completo.

## Avance y comprobaciones
- Revisados log y diff: archivos dentro del alcance del implementer; `git diff --exit-code` sin cambios rastreados. El único archivo pendiente es este checkpoint.
- Críticos: comprueban contenido o estado y limpian datos mediante API en `finally`; no hay `.first()`, `.last()` ni puertos fijos en archivos revisados. `t37-inp` tiene una espera fija de 300 ms.
- `test.fixme` se limita a D5/D6 y los identifica; hay además una omisión condicional de hoja móvil en escritorio.
- La espera específica de diálogo comprueba `data-starting-style`, animaciones y opacidad 1; el helper común de axe espera animaciones finitas. No se observó supresión de análisis de contraste en reposo.
- Se inspeccionaron seis capturas: `inicio` a 375 y 1280, `nota` a 375, `panel` a 1280, `panel-notas` a 375 y `panel-redes` a 1280. Son capturas de las pantallas indicadas; imágenes grises son datos de demostración. No se hizo auditoría visual exhaustiva.
- No se hicieron las 2–3 mutaciones solicitadas: el encargo limita la edición exclusivamente a este checkpoint y el rol prohíbe editar código; tampoco se repitió el barrido, limitado a una ejecución. Los hallazgos anteriores identifican expresamente lo deducido.

## Skills
- SDD: revisión contra criterios, plan, límites y evidencia. Esta revisión no sustituye la pasada propia de Taste, Impeccable y Emil exigida por CA-56; no se ejecutó una auditoría conjunta independiente.

## Pruebas
| Comando | Resultado | Hora |
|---|---|---|
| `FO_TASK=T37 pnpm --filter @fo/web test:e2e critical/ t37- --workers=3` | 183 aprobadas, 5 omitidas; una ejecución | 23:39 CST |
| `git diff --exit-code`, `git diff --check` | correctos para archivos rastreados | 23:39 CST |
| `ss -ltnp 'sport = :5237'` | sin proceso escuchando | 23:39 CST |

## Bloqueo
Ninguno para entregar el dictamen; mutaciones y auditoría propia no verificadas según límites indicados.

## Siguiente acción
Coordinador: verificar los hallazgos y encargar correcciones; resolver D5/D6 en T56 y conservar los límites de CA-44–46.
