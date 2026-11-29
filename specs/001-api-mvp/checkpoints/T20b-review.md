# T20b — Checkpoint de reviewer

- Fecha: 2026-11-28 18:17 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T20b
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t20b-posts-audit`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T20b`
- Commit base: `fdfe03a`
- Último commit: `a5e35b1ee29bdb9d83179a33ff036abc293363a8`
- Terminal Herdr: `t47` · Sesión Codex: desconocida · Concord: `codex:81d788ce`

## Avance
- [x] Encargo, AGENTS, skills SDD/local-dates, referencia reviewer, constitución y flujo leídos; worktree/rama coinciden y árbol inicial limpio.
- [x] Concord registrado; solapamientos solo de directorio resueltos por archivos disjuntos en otros worktrees.
- [x] Encargo/checkpoint del implementer e inventario de commits leídos.
- [x] Revisar diff contra spec, plan, tarjeta T20b y ADR aplicables (0003, 0007, 0008, 0014, 0016, 0018, 0023, 0024, 0028).
- [x] Ejecutar instalación congelada y todas las pruebas del encargo.
- [x] Instalación congelada y pruebas CA-19 de posts: 32/32 verdes. Inspeccionados los cinco batches y las pruebas HTTP de trigger/carreras.
- [x] Regresión `posts`/`posts-state` verde (75 pruebas, incluye CA-19). Cambio `null` → `[]` consistente con RETURNING del nuevo builder, manteniendo las dos guardas y la aserción final de estado.
- [x] Veredicto `aprobado`, con un hallazgo menor no bloqueante; coordinador t1y informado con `hc send` (entrega confirmada: `started: true`).

## Archivos pendientes (sin commit)
- `specs/001-api-mvp/checkpoints/T20b-review.md`: único archivo autorizado para esta revisión.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd`, `git rev-parse --abbrev-ref HEAD`, `git status --short` | Worktree y rama correctos; árbol inicial limpio | 2026-11-28 18:14 CST (America/Mexico_City) |
| `pnpm install --frozen-lockfile` | Verde; sin cambios | 2026-11-28 18:15 CST (America/Mexico_City) |
| `pnpm --filter @fo/server test -- audit-atomic/posts` | Verde: 1 archivo, 32 pruebas | 2026-11-28 18:15 CST (America/Mexico_City) |
| `pnpm --filter @fo/server test -- posts` | Verde: 3 archivos, 75 pruebas (incluye las nuevas de auditoría) | 2026-11-28 18:15 CST (America/Mexico_City) |
| `pnpm --filter @fo/server test` | Verde: 24 archivos, 1048 pruebas | 2026-11-28 18:16 CST (America/Mexico_City) |
| `pnpm lint && pnpm typecheck` | Verde: ESLint, arquitectura, Prettier, TypeScript y svelte-check (0 errores/avisos) | 2026-11-28 18:16 CST (America/Mexico_City) |
| Builder real de `post` + `.set({ status: 'archived' }).toSQL()` (Node, sin ejecutar SQL) | Confirma H1: SQL añade `updated_at = ?` por `$onUpdate` | 2026-11-28 18:16 CST (America/Mexico_City) |
| `git diff --check fdfe03a..HEAD`, `git diff --check`, `git status --short` | Verde; solo checkpoint reviewer sin commit | 2026-11-28 18:17 CST (America/Mexico_City) |

## Bloqueo
ninguno

## Siguiente acción
Coordinador: verificar este checkpoint y continuar con la integración de T20b según §7 del flujo SDD. H1 puede corregirse como mejora menor de prueba, sin cambios de producción.

## Hallazgos
### H1 — menor (no bloqueante)

- **Archivo:línea:** `packages/server/test/audit-atomic/posts.test.ts:449`.
- **Qué falla:** el caso `state` afirma aislar la guarda de estado manteniendo exactamente la versión, pero `.set({ status: 'archived' })` activa el `$onUpdate` de `post.updatedAt` (`packages/db/src/schema/posts.ts:63`). Cambia simultáneamente estado y versión; ese caso HTTP también puede perder únicamente por CAS.
- **Reproducción:** construir con el esquema real `deps.db.update(post).set({ status: 'archived' }).where(eq(post.id, id)).toSQL()`. El SQL generado es `update "post" set "status" = ?, "updated_at" = ? where "post"."id" = ?`; el parámetro de versión es la hora actual, diferente de los `4_000_000_000_000` del fixture. Se ejecutó esta reproducción de construcción SQL, sin modificar archivos ni D1.
- **Corrección sugerida:** usar `{ status: 'archived', updatedAt: row.updatedAt }` y comprobar que el snapshot del competidor conserva esa versión.
- **Por qué no bloquea:** la guarda SQL de estado existe y la prueba de regresión `packages/server/test/posts-state/posts-state.test.ts:412` sí mantiene explícitamente `updatedAt: stale.updatedAt` y verifica el rechazo, además de aislar después la pérdida de versión. Esta regresión y la suite completa pasaron.

## Evidencia de revisión

- **Alcance e historial:** los siete archivos de `fdfe03a..a5e35b1` están dentro del encargo del implementer. Los tres commits son Conventional Commits en español, con autor y committer `Draggodeidad <antonioimanol7@gmail.com>` y sin `Co-authored-by`. Revisión sin commits, push ni servidores dev.
- **Batch y constructores:** las cinco funciones componen el batch en el servicio; los mutantes del repositorio son builders síncronos, sin SQL ejecutado anticipadamente. `auditInsert(..., { onlyIfChanged: true })` sigue inmediatamente al INSERT/UPDATE/DELETE decisivo. No hay DML intermedio, `record`, `waitUntil`, repositorios cruzados, `any` ni casts nuevos de producción. Se consumen los RETURNING del batch para el éxito o los errores vigentes.
- **Slug y redirect:** el camino publicado usa `[INSERT redirect condicional, UPDATE CAS RETURNING, audit]`; el INSERT y el UPDATE comparten `id + updatedAt`. El UPDATE establece `changes()` a cero si pierde, aunque lo preceda un INSERT: ese INSERT no contamina el contador observado por la auditoría. Trigger HTTP revierte ambos; la carrera de edición publicada conserva exactamente el snapshot del ganador y un solo evento.
- **Errores de slug:** `isSlugConstraint` reconoce exclusivamente `UNIQUE constraint failed: post.slug` recorriendo `cause`; el `RAISE(ABORT, 'TEST_ONLY_audit_failure')` no coincide. Creaciones expresa/generada con trigger devuelven 500, hacen un solo batch y no reintentan; la colisión concurrente devuelve `SLUG_TAKEN` o reintenta el slug generado según corresponda.
- **Guardas y regresión:** update/categorías conservan CAS por versión; transición agrega estado a esa misma guarda; las versiones usan `max(now, anterior + 1)`. Cero filas produce `EDIT_CONFLICT`, `INVALID_TRANSITION` o 404 en DELETE sin auditar. Las dos aserciones cambiadas de `null` a `[]` exigen RETURNING vacío y mantienen la comprobación final de estado; reflejan el contrato del builder.
- **Pruebas nuevas:** cada función tiene petición HTTP con actor permitido, trigger temporal eliminado en `finally` y snapshot completo de posts, redirects, categorías, medios y auditoría. Se incluyen estado, versión, HTML e hijos; los casos de éxito comparan todos los campos auditados, incluidos `action` y `entityType`. Fixtures y sesiones preceden al trigger. Las barreras ejecutan competidores reales después de validar y antes del batch, sin simular resultados SQL.
- **Seguridad y capas:** rutas existentes conservan `requireRole` y validación Zod de params/query/body; no se crean endpoints. Las matrices de permisos sin sesión/editor/admin de posts y posts-state pasaron. Sin secretos nuevos observados en el diff; solo fixtures de prueba. Lint confirma las fronteras entre capas.
- **Límite de verificación:** pruebas sobre D1 de Miniflare; no se ejecutaron contra D1 remoto. El aviso existente de renombre del paquete del pool no impide las pruebas y queda fuera del alcance.

## Veredicto
`aprobado` — CA-19 de notas/categorías y criterios de T20b satisfechos. Sin hallazgos bloqueantes; H1 es una mejora menor de aislamiento de prueba con cobertura equivalente ya existente.
