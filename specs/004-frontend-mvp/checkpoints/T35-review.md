# T35 — Checkpoint de reviewer

- Fecha: 2026-12-04 12:59 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T35 · Rol: reviewer · Estado: en-curso
- Rama: `feat/004-t35-feeds` · Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T35`
- Commit base: `58c69d0` · Último commit: `a7e7f71`
- Terminal coordinador: `t6g` · Sesión Codex: desconocida
- Avance: encargo, instrucciones y rama verificados; revisión pendiente.
- Archivos pendientes: este checkpoint, sin commit.
- Pruebas: pendientes.
- Bloqueo: ninguno.
- Siguiente acción: revisar diff y ejecutar pruebas del encargo.

## Revisión final — 2026-12-04 13:01 CST (America/Mexico_City)

**Veredicto: cambios.**

### Hallazgos

1. **Bloqueante — XML 1.0 inválido con caracteres de control**: `apps/web/src/routes/(feeds)/xml.ts:2`, usado por `apps/web/src/routes/(feeds)/notas/rss.xml/+server.ts:21`. Reproducido con una nota propia creada por la API de admin con título `T35 control \u0001 prueba`, resumen y portada válidos: crear respondió 201, publicar 200, y el RSS respondió 200 con U+0001 literal. Se borró la nota (204). El esquema `packages/shared/src/schemas/posts.ts:34` limita longitud pero no impide ese carácter; XML 1.0 lo prohíbe y el documento deja de ser válido (CA-26). Corrección: filtrar o reemplazar los caracteres no permitidos por XML 1.0 antes de escapar, incluyendo valores de configuración; agregar prueba del feed con entrada real y parser XML.

2. **Bloqueante para el requisito expreso del encargo — BOM aceptado por el validador**: `scripts/deploy-smoke.mjs:44`. Reproducido invocando la función sobre el robots del repositorio con `\uFEFF` antepuesto: devuelve `true`, porque `trim()` lo elimina. El encargo pide rechazar BOM. El `Response.text()` de Fetch puede eliminar un BOM inicial antes de esta función, así que comprobar también los bytes si se exige su rechazo a través del smoke HTTP. Corrección: detectar BOM antes de normalizar y agregar prueba HTTP con bytes BOM. No se ha demostrado una apertura de seguridad por este BOM.

### Comprobaciones

- Diff y log `58c69d0..a7e7f71`: archivos dentro del alcance; HEAD esperado; sin ruta SvelteKit para robots.
- Política estática: cuatro bots indicados con `/admin` y `/api` denegados, `*` con `/` denegado. Función de smoke reproducida: rechaza bot adicional, ausencia de cada bloqueo, apertura de `*`, falta de `Disallow: /`, cambio de mayúsculas en ruta, reordenación y directiva extra; acepta CRLF y comentarios. Comentarios son inocuos y se aceptan conforme al encargo; BOM es la excepción señalada.
- Smoke exige `noindex` y la suite comprueba ausencia en cada paso. Enlaces de RSS y sitemap proceden de `PUBLIC_SITE_URL` mediante los servicios públicos; fechas RSS usan `toUTCString`, GUID es permalink, content types y raíces comprobados por E2E. El código construye estructuras válidas sin items; no se aisló una base vacía. Escape de cinco caracteres y `]]>` comprobado por E2E; problema de controles indicado arriba.
- `pnpm test:deploy`: 119 aprobadas. `node --test scripts/deploy-smoke.test.mjs scripts/deploy-http.test.mjs`: 69 aprobadas. `FO_TASK=T35 pnpm --filter @fo/web test:e2e t35- --workers=2`: 4 aprobadas.
- Puerto 5235 cerrado; ningún proceso escuchando. Sin cambios de código ni commits. Pendiente sin commit: este checkpoint.
- Bloqueo: ninguno. Siguiente acción: coordinador verifica hallazgos y devuelve T35 al implementer para corrección.
