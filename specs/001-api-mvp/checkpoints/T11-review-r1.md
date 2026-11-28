# T11 — Checkpoint de reviewer

- Fecha: 2026-11-28 12:06 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T11
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t11-posts-state`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T11`
- Commit base: `6597e3bc391012496e1a1b69f73dc13ce4373fac`
- Último commit: `a089031d7ba64d9466cce357d7795d5055a8652a`
- Terminal Herdr: `t32` · Sesión Codex: `01a22350-6f96-7230-9908-b0f558baa6ba`
- Concord: `codex:ae1ce86c` · tarea `001-api-mvp-T11-review`

## Avance

- [x] Encargo, AGENTS.md, skills SDD/fechas, referencia reviewer, constitución y workflow leídos.
- [x] Worktree/rama correctos; estado inicial limpio; Concord registrado. Solapamientos solo de directorio en otros worktrees, sin archivo común.
- [x] Historial y alcance inicial: dos commits con identidad del usuario; siete archivos dentro del alcance del implementer.
- [x] Instalación congelada y suite posts-state: 25 pruebas verdes. Diff sin errores de espacios.
- [x] Suite posts: 42 pruebas verdes; reproducción adicional del HTML con alt vacío confirmada.
- [x] Lectura pública comprobada tras unpublish/archive: detalle, redirección previa, listado, sitemap y RSS ocultan la nota.
- [x] Suite general: 119 pruebas verdes; lint y typecheck verdes.
- [x] Revisar CA-13, contratos, ADR, código, pruebas y H1 de T10.
- [x] Ejecutar todos los comandos del encargo y emitir veredicto.
- [x] H1 reproducido también en D1 de Miniflare con los servicios y migraciones reales; instancia de prueba desechada al terminar.
- [x] Estado final: solo este checkpoint sin commit; HEAD intacto, sin cambios de código, commits, push ni servidores dev.

## Archivos pendientes (sin commit)

- `specs/001-api-mvp/checkpoints/T11-review.md`: checkpoint de revisión; único archivo editable.

## Pruebas

| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd && git rev-parse --abbrev-ref HEAD && git status --short` | Worktree/rama correctos, limpio al iniciar | 12:00 CST |
| `pnpm install --frozen-lockfile` | Verde, sin cambios en lockfile | 12:00 CST |
| `pnpm --filter @fo/server test -- posts-state` | Verde: 25 pruebas, 1 archivo | 12:01 CST |
| `git diff --check 6597e3b..HEAD` | Verde | 12:01 CST |
| `pnpm --filter @fo/server test -- posts` | Verde: 42 pruebas, 2 archivos | 12:01 CST |
| Script por stdin con `pnpm exec node --import tsx --input-type=module`, servicios reales, migraciones y SQLite en memoria | Confirma H1 con assertions en HTML administrativo/público y verifica ocultación pública tras unpublish/archive. Sin archivos creados. Usa adaptador sqlite-proxy, no D1. | 12:02 CST |
| `pnpm --filter @fo/server test` | Verde: 119 pruebas, 9 archivos, incluidos los de lectura pública | 12:02 CST |
| `pnpm lint && pnpm typecheck` | Verde: ESLint, arquitectura, formato y tipos; Svelte 0 errores y 0 avisos | 12:03 CST |
| Script por stdin con `pnpm exec node --import tsx`, `createDb`, Miniflare y las tres migraciones reales | H1 reproducido en D1: publicación exitosa tras corregir alt, pero HTML administrativo y público con alt vacío. Assertions de ocultación pública tras unpublish/archive verdes. Sin archivos añadidos; `mf.dispose()` al terminar. | 12:05 CST |
| `git status --short && git rev-parse HEAD && git diff --check` | Solo T11-review.md sin commit; HEAD sigue a089031d; diff limpio | 12:06 CST |

Los intentos iniciales del harness adicional fallaron por su adaptador SQLite (columnas duplicadas) y configuración de Miniflare v5/`--input-type=module` heredado por sus hilos. Se corrigieron en el comando por stdin (arrays nativos, `convertV4MiniflareOptions` y Node sin ese flag). La reproducción final en D1 terminó con código 0. Estos fallos del harness no afectan a las suites oficiales, todas verdes.

## Evidencia de revisión

| Punto | Resultado |
|-------|-----------|
| Rutas y permisos | Cuatro POST con `requireRole('editor')`; DELETE con `requireRole('admin')`. Router encadenado, rutas T10 intactas. Matriz por endpoint con anónimo/editor/admin/admin sin 2FA. PATCH de fecha también incluido. |
| Transiciones y carreras | Las 12 combinaciones de estado/acción están cubiertas. UPDATE compara ID, estado y updatedAt; prueba de dos publicaciones simultáneas y snapshots obsoletos. Solo el ganador audita. |
| Requisitos | Lista estable de faltantes, texto recortado, categoría, portada y recorrido recursivo de imágenes del cuerpo deduplicado. Validación del alt en biblioteca correcta; HTML publicado incorrecto en H1. |
| Fecha de publicación | Primera asignación y conservación a través de unpublish/archive/restore/republish, reloj fijo incluido. PATCH solo si ya existe fecha, exige token vigente; rechaza null/formatos inválidos y audita publishedAt. |
| Borrado y auditoría | DELETE usa cascade para redirecciones; prueba preserva filas media, objetos R2 y auditoría previa. Acciones publish/unpublish/archive/update con transition restore/delete verificadas. Servicios esperan record en la misma petición. |
| H1 menor de T10 | Corregido: reserva espacio para -N y elimina guiones finales al recortar. Regresión con tres títulos repetidos de 300 caracteres; slug resultante aceptado en PATCH. |
| Lectura pública | Repositorios T06 filtran published en detalle, redirects, listado, home, sitemap y RSS; suite pública verde. Reproducción adicional con transiciones reales confirma ocultación tras unpublish/archive. |
| Documentación | Cinco rutas nuevas, roles, entrada, salida, errores, lista de faltantes, diagrama y regla de PATCH publishedAt documentados. |
| Alcance y constitución | Siete archivos de implementación dentro del alcance. Capas correctas, sin repositories ajenos, entradas aplicables por Zod, sin any nuevo ni secretos identificados. Dos commits Conventional Commits en español con autor/committer del usuario, sin Co-authored-by. |

## Hallazgos

- **H1 · bloqueante — `packages/server/src/modules/posts/service.ts:315`:** `publish` valida el alt actual en medios, pero no regenera `contentHtml`; publica el HTML guardado con el alt anterior. Reproducción: crear borrador completo con una imagen de cuerpo cuyo alt sea vacío, intentar publicar (400), corregir el alt en la biblioteca y publicar de nuevo. Resultado: estado published y portada con alt corregido, pero el detalle administrativo y `getPostBySlug` conservan `<img ... alt="">`. Confirmado ejecutando los servicios y migraciones reales tanto con SQLite en memoria como con **D1 de Miniflare**; coincide con la secuencia de corrección de medios de `test/posts-state/posts-state.test.ts`, que solo comprueba status 200. Incumple el objetivo de CA-13 y constitución IV.5 al publicar imágenes sin alternativa en el contenido público. Corrección sugerida: regenerar HTML al publicar con los medios usados para validar y guardarlo en el mismo UPDATE condicionado a estado/updatedAt; agregar regresión que compruebe el alt corregido en `contentHtml` administrativo y público, incluidas imágenes anidadas.

## Veredicto

**cambios**. Un hallazgo bloqueante confirmado: H1. Los comandos exigidos están verdes y la corrección del H1 menor de T10 está verificada; falta sincronizar el HTML publicado con los textos alternativos validados.

## Bloqueo

ninguno

## Siguiente acción

Coordinador t1y: verificar H1 en `service.ts:315`, despachar al implementer de T11 para regenerar y guardar el HTML durante publish, y ampliar la prueba existente que corrige alt antes de publicar para comprobar `contentHtml` administrativo y público. Después ejecutar `pnpm --filter @fo/server test -- posts-state && pnpm --filter @fo/server test -- posts && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` y solicitar re-revisión de H1. No integrar T11 hasta resolverlo.
