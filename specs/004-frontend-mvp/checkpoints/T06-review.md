# T06 — Checkpoint de reviewer

- Fecha: 2026-12-02 10:26 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T06 · Rol: reviewer
- Estado: hecho · Veredicto: **cambios**
- Rama: `feat/004-t06-public-shell`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T06`
- Commit base: `2e76da0` · HEAD revisado: `f86b535`
- Terminal coordinador: `t6g` · Sesión: `codex:246400d4`

## Hallazgos

1. **Bloqueante — menú móvil no cumple el diseño ni cierra con Escape** — `apps/web/src/lib/components/public/layout/header.svelte:27`. A 375 px abrir «Menú» con Enter y pulsar Escape: permanece abierto (reproducido en Chromium con JS deshabilitado); el foco tampoco vuelve al disparador por cierre. Es un desplegable absoluto que tapa el título, no la hoja móvil prevista en DESIGN.md (§Motion: `sheet` 280 ms). El panel sí tiene fondo `paper`, aunque se confunde con la página; no afirmar que carece de fondo. Al seguir un enlace se recarga y cierra correctamente. Corregir presentación y comportamiento de cierre/foco, conciliando explícitamente la restricción de 0 KB JS con Escape y reduced motion; agregar prueba de teclado. La ausencia de icono en el disparador reduce su identificabilidad.
2. **Bloqueante — tarjetas sin imagen desalinean la rejilla** — `apps/web/src/lib/components/public/cards/card-news.svelte:10` y `cards/card-album.svelte:10`. En `evidence/T06/tarjetas-1280.jpg`, la noticia sin portada comienza junto a las imágenes y sus títulos quedan a otra altura que las tarjetas con portada. Reproducir con contenido mixto en `/dev/ui#t06`. Reservar el espacio 16:9 o establecer una variante sin imagen coherente para toda la rejilla. La prueba titulada «tarjetas reservan imagen» solo verifica las imágenes existentes y no detecta esta condición.
3. **Bloqueante — pie desproporcionado con redes** — `apps/web/src/lib/components/public/layout/footer.svelte:18` y `:24`. Con las nueve redes de la semilla, `shell-1280.jpg` muestra una columna muy larga en el extremo derecho y un gran hueco central; en `menu-375.jpg` la lista domina el pie. Agrupar redes en una fila o rejilla adaptable con nombres accesibles completos, y separar visualmente contacto y privacidad conservando objetivos táctiles.
4. **Bloqueante — 404 con exceso de espacio y símbolo improvisado** — `apps/web/src/routes/+error.svelte:15`. Con shell, `min-h-screen` se suma a la altura de cabecera y pie; en `404-375.jpg` el contenido queda muy bajo y el vacío es evidente. Usar altura adaptable al marco y un icono del sistema coherente; conservar centrado independiente del fallback sin BD. El mismo componente afecta al 5xx.

## Contrato y alcance

- `git log 2e76da0..HEAD` y diff inspeccionados. Los archivos corresponden al alcance de T06 y evidencia; el coordinador amplió expresamente el alcance a `scripts/frontend/bundle-budget.mjs` según el checkpoint del implementer.
- `csr=false` en layout raíz; build medido: 0 bytes gzip en las cuatro rutas presentes. Las rutas `t06-error` y `t06-seo` devuelven 404 en preview de producción; el comodín lanza 404. La excepción del presupuesto acepta 404 en parámetros de resto o `/(public)/tNN-*`, sigue midiendo el HTML y falla para otros estados. No prueba que futuras rutas concretas funcionen: debe mantenerse la verificación integrada cuando existan.
- `public-reader.ts` compone dependencias por petición. El layout consulta ajustes y redes en paralelo; ante fallo solo el comodín degrada a 404 mínimo sin datos, mientras otras rutas propagan el fallo al error genérico. El 5xx no muestra diagnóstico; la prueba cubre caída simulada y cabeceras/CSP.
- SEO: título, descripción, canonical, OG y dimensiones; serialización JSON-LD escapa caracteres hostiles, verificada en E2E y unitarias. `noindex` en errores y cabeceras comprobadas. No se midió CPU facturable en staging; permanece el riesgo de rendimiento documentado por implementer.
- Revisadas capturas existentes de 375 y 1280; no se generaron capturas propias. Paginación y enlaces táctiles comprobados por E2E. Puertos 5206 y 5406 libres al terminar.

## Pruebas

| Comando | Resultado |
|---------|-----------|
| `pnpm --filter @fo/web test` | 19 archivos, 46 pruebas correctas |
| `scripts/frontend/check-tokens.sh` | correcto |
| `node --test scripts/dev-headers.test.mjs` | 1 correcta |
| `FO_TASK=T06 pnpm --filter @fo/web test:e2e t06- t03-` | 36 correctas, incluye axe y CSP |
| `node scripts/frontend/bundle-budget.mjs` | correcto; cuatro rutas, 0 bytes gzip |
| `scripts/frontend/screenshots.sh T06 --check` | correcto |
| Chromium preview sin JS: Enter, Escape y navegación | Enter abre; Escape no cierra; navegación cierra |

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md).

| Skill | Procedimiento | Resultado |
|-------|---------------|-----------|
| Taste Skill | §5 bordes, sistema, teclado, copy, rendimiento; revisión de capturas | Bordes consistentes; pie y tarjetas presentan problemas de composición; teclado del menú incompleto. |
| Impeccable | context, craft-floor, audit y critique A/B secuenciales, `detect --json` | Accesibilidad 2/4, rendimiento 3/4, tema 4/4, responsive 2/4, integridad 2/4; detector `[]`. Hallazgos arriba; axe no reemplaza revisión de teclado y diseño. |
| Review animations | SKILL y STANDARDS; revisión de menú y reduced motion | No hay transición ni hoja: no se puede verificar interrupción o duración; resolver junto con contrato sin JS. |

- Corregido: nada; revisión sin editar código.
- Descartado: animación decorativa, colores y tipografías alternativos por DESIGN.md.
- Propuestas a DESIGN.md / AGENTS.md: aclarar cómo conciliar Escape y sheet con 0 KB de JS si no existe solución compatible.
- Questions skipped: encargo no interactivo.

## Archivos pendientes (sin commit)
- `specs/004-frontend-mvp/checkpoints/T06-review.md`.

## Bloqueo
Ninguno para la revisión. Los hallazgos requieren cambios del implementer.

## Siguiente acción
Coordinador verifica hallazgos y despacha correcciones de T06.
