# T15 — Checkpoint de reviewer

- Fecha: 2026-11-28 12:15 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T15
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t15-audit-read`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T15`
- Commit base: `8e455140d2dc2a91aaf9428bfd0f76260a950da5`
- Último commit: `84a7d3c980c09dde52ab4d1348c4fc51f2ac354f`
- Terminal Herdr: `t3f` · Sesión Codex: `01a2235c-61ff-72e1-83b5-19a80109708c`

## Avance

- [x] Encargo, AGENTS.md, skills SDD/fechas, referencia reviewer, constitución y flujo leídos.
- [x] Worktree y rama coinciden; árbol inicial limpio. Concord iniciado; coincidencias solo por directorio, sin archivos compartidos.
- [x] Diff de siete archivos dentro del alcance; dos commits Conventional Commits con autor y committer del usuario, sin coautorías.
- [x] Revisar implementación contra CA-17, ADR-0003/0014/0016/0024/0028, plan y tarjeta T15.
- [x] Ejecutar instalación congelada, pruebas audit, suite server, lint y typecheck.
- [x] Instalación congelada y suite audit verificadas; 24 pruebas verdes.
- [x] Lectura estática confirma permisos, filtros Zod, orden estable y ausencia de rutas de escritura.
- [x] Reproducción aislada con el router y servicio reales: metadata `{}` → 200; metadata `{` o `[]` → 500 `INTERNAL_ERROR`.
- [x] Contrato `AuditEntry`, `record` e `insert` comparados textualmente contra el commit base: íntegros.
- [x] Revisión terminada con un hallazgo bloqueante y veredicto `cambios`.

## Archivos pendientes (sin commit)

- `specs/001-api-mvp/checkpoints/T15-review.md`: único archivo autorizado para esta revisión.

## Pruebas

| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd`, `git rev-parse --abbrev-ref HEAD`, `git status --short` | Worktree y rama correctos; árbol inicial limpio | 2026-11-28 12:13 CST (America/Mexico_City) |
| `git diff --stat 8e45514..HEAD`, `git log --format=fuller 8e45514..HEAD` | Alcance e identidad correctos | 2026-11-28 12:13 CST (America/Mexico_City) |
| `pnpm install --frozen-lockfile` | Verde; sin cambios del lockfile | 2026-11-28 12:14 CST (America/Mexico_City) |
| `pnpm --filter @fo/server test -- audit` | Verde: 1 archivo, 24 pruebas | 2026-11-28 12:14 CST (America/Mexico_City) |
| `pnpm --filter @fo/server exec tsx -e '<router real + DB simulada en memoria>'` | Hallazgo reproducido: `{}` → 200; `{` y `[]` → 500 `INTERNAL_ERROR` | 2026-11-28 12:14 CST (America/Mexico_City) |
| `pnpm --filter @fo/server test` | Verde: 10 archivos, 157 pruebas | 2026-11-28 12:15 CST (America/Mexico_City) |
| `pnpm lint && pnpm typecheck` | Verde: ESLint, arquitectura, formato y tipos de todos los paquetes; Svelte sin errores ni avisos | 2026-11-28 12:15 CST (America/Mexico_City) |
| Comparación textual por Python con `git show 8e45514:<archivo>` | `AuditEntry`, `record` e `insert` originales íntegros | 2026-11-28 12:15 CST (America/Mexico_City) |
| `git diff --check` | Verde | 2026-11-28 12:15 CST (America/Mexico_City) |

## Comprobaciones de alcance y contrato

- Solo siete archivos autorizados en `8e45514..HEAD`; esta revisión añade exclusivamente su checkpoint, sin commits ni cambios de código.
- Capas respetadas: rutas validan y llaman al servicio; servicio llama a su repositorio; consultas D1 solo en repositorio. Sin imports de repositorios de otro módulo ni `any` añadido.
- GET encadenado con `requireRole('admin')`; pruebas reales con helpers de auth para anon 401, editor 403, admin 200 y admin sin 2FA 403. Además, llamada directa al servicio por editor rechazada.
- Todos los filtros declarados pasan por Zod; action/entityType reutilizan enums compartidos. Fechas UTC ISO con milisegundos, intervalo ordenado, IDs externos/fijos aceptados; paginación compartida con límite 50. Orden `createdAt DESC, id DESC`, filtros combinados AND y total filtrado comprobados.
- Pruebas para POST/PUT/PATCH/DELETE tanto en colección como en `/:id`: 404 y ninguna fila alterada. En el diff no se añade actualización ni borrado de auditoría.
- Metadata válida vuelve como objeto y null se conserva; JSON inválido/tipo incorrecto falla según H1. Las 24 pruebas existentes no cubren esos casos.
- La lectura solo consulta `audit_log`, sin joins a credenciales, sesiones o secretos. Los campos de metadata/summary provienen de los escritores existentes; T15 no añade registros sensibles. IP y correo de auditoría quedan restringidos a admin por rol HTTP y servicio, coherente con ADR-0024. No se consultaron datos de producción ni secretos locales.
- Documentación incluye ruta, rol, filtros, paginación, respuesta de ejemplo y códigos de error del catálogo.
- Dos commits Conventional Commits en español; autor y committer `Draggodeidad <antonioimanol7@gmail.com>`, sin `Co-authored-by`.

## Hallazgos

### H1 — bloqueante — metadata inválida inutiliza la página completa

- Archivo: `packages/server/src/modules/audit/service.ts:56` (parseo JSON en línea 57).
- Qué falla: `JSON.parse` y `auditMetadataSchema.parse` lanzan errores sin recuperación por fila. Una sola fila con JSON malformado o JSON que no es objeto provoca 500 para toda la página; incumple la comprobación 3 del encargo. La columna `audit_log.metadata` es texto sin CHECK de JSON, así que la base permite esos valores.
- Reproducción ejecutada: cargar `createAuditRoutes()` en Hono con el `onError` real, inyectar actor admin y un adaptador de lectura en memoria que devuelve una fila. La misma petición `GET /api/admin/audit-log` devuelve 200 con `metadata: "{}"`; con `metadata: "{"` o `metadata: "[]"` devuelve 500 `INTERNAL_ERROR`. No se alteraron código ni datos persistentes. La reproducción aísla router/servicio; no es una prueba adicional en D1.
- Reproducción de integración sugerida: insertar una fila válida en las fixtures D1 con `metadata: "{"` y consultar la página como admin; repetir con `"[]"` junto con otra fila válida.
- Corrección sugerida: decodificar por fila con captura de error y `safeParse`, devolver `null` (u otro objeto de recuperación documentado) cuando el valor no sea objeto JSON válido, conservando la fila y el resto de la página. Añadir regresiones en `test/audit/**` para JSON malformado y tipo incorrecto, sin cambiar `record`.

## Veredicto

`cambios`. Resolver H1 y añadir sus regresiones antes de integrar. Todos los comandos de validación exigidos pasaron; la reproducción adicional demuestra el caso que falta cubrir.

## Bloqueo

ninguno

## Siguiente acción

Coordinador: verificar H1 en `packages/server/src/modules/audit/service.ts:56`, devolver al implementer para recuperación por fila y pruebas con metadata malformada/tipo incorrecto; después repetir `pnpm --filter @fo/server test -- audit && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` y despachar nueva revisión.
