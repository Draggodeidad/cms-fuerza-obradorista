# T20f — Checkpoint de reviewer

- Fecha: 2026-11-28 23:12 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T20f
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t20f-audit-coverage`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T20f`
- Commit base: `c748a4e`
- Último commit: `7f4e08d1820ced220486638c3d6f6fe7cb66a51d`
- Terminal Herdr: `t4k`; coordinador `t1y` · Sesión Concord: `codex:6adefed9`; sesión Codex `01a225b3-2848-7ee3-8863-62fc8a69da2c`.

## Avance
- [x] Encargo, AGENTS.md, referencia reviewer, constitución, flujo SDD y ADR leídos; pwd/rama coinciden.
- [x] Concord registrado; solapamiento de directorio con T23 no afecta archivos ni worktree.
- [x] Revisados diff, inventario, documentación y H1 heredados.
- [x] Instalación congelada, hardening, audit-atomic y tres pruebas negativas restauradas.
- [x] Validación global completa verde; veredicto aprobado con H1 menor.

## Archivos pendientes (sin commit)
- Solo `specs/001-api-mvp/checkpoints/T20f-review.md` (nuevo). Árbol inicial limpio; todas las modificaciones temporales restauradas por bytes. `git status --short` final solo muestra este checkpoint.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pnpm --filter @fo/server test -- hardening` | Verde: 4 archivos, 511 pruebas | 2026-11-28 23:08 CST (America/Mexico_City) |
| `pnpm --filter @fo/server test -- audit-atomic` | Verde: 5 archivos, 112 pruebas | 2026-11-28 23:11 CST (America/Mexico_City) |
| `pnpm install --frozen-lockfile` | Verde; sin cambios de dependencias/lockfile | 2026-11-28 23:08 CST (America/Mexico_City) |
| `pnpm lint && pnpm typecheck && pnpm test && pnpm build` | Verde: arquitectura/formato/TS; 1309 pruebas; build Cloudflare | 2026-11-28 23:12 CST (America/Mexico_City) |
| `scripts/sdd/check.sh` | Verde: estructura SDD completa | 2026-11-28 23:12 CST (America/Mexico_City) |
| `git diff --check c748a4e..HEAD; git diff --check; git status --short` | Verde; solo este checkpoint sin commit | 2026-11-28 23:12 CST (America/Mexico_City) |
| Negativas a/b/c y etiqueta upload eliminada | Fallos de aserción esperados; restauradas | 2026-11-28 23:09–23:10 CST (America/Mexico_City) |
| Contraprueba describe.skip | Falso verde del inventario; H1 menor; restaurada | 2026-11-28 23:10 CST (America/Mexico_City) |
| `pwd; git rev-parse --abbrev-ref HEAD; git status --short` | Worktree y rama esperados; limpio inicialmente | 2026-11-28 23:07 CST (America/Mexico_City) |

## Registro de avances
- 2026-11-28 23:12 CST (America/Mexico_City): informado el coordinador mediante `hc send t1y "T20f reviewer aprobado: specs/001-api-mvp/checkpoints/T20f-review.md"`; entrega confirmada con started=true (turn 13).

- 2026-11-28 23:12 CST (America/Mexico_City): validación global final verde: lint, typecheck (svelte-check 0 errores/avisos), shared 131 + db 56 + server 1122 = 1309 pruebas; build Cloudflare completo, exit 0. Veredicto aprobado con H1 menor, sin bloqueantes. Git status final solo checkpoint, sin cambios de dominio ni commits del reviewer.

- 2026-11-28 23:11 CST (America/Mexico_City): audit-atomic verde: 5 archivos, 112 pruebas. Lint y typecheck globales verdes; shared 131 pruebas verdes, resto de la suite/build en curso. scripts/sdd/check.sh y git diff --check verdes; status solo checkpoint.

- 2026-11-28 23:08 CST (America/Mexico_City): instalación congelada verde. Diff limitado a los cinco archivos autorizados; ningún cambio en `src/**`. Tres commits con autor/committer Draggodeidad y sin coautorías. H1 de T20a agrega action/entityType; H1 de T20b fija y compara updatedAt. Inventario: 21 funciones mutantes, incluidas ocho de álbumes, tres de medios y reorder. El histórico de 23 llamadas de plan se expande a 21 funciones propias y nueve llamadas auth/users.

- 2026-11-28 23:08 CST (America/Mexico_City): hardening verde: 4 archivos, 511 pruebas. Se inicia prueba negativa de record, nueva mutación sin cobertura y pérdida de record auth/users, con respaldo/restauración en finally.

- 2026-11-28 23:09 CST (America/Mexico_City): tres pruebas negativas exigidas confirmadas por AssertionError, no por errores de compilación: record agregado a createSocialLink (L260 y L286), nuevo mutador exportado sin rollback (L252), record eliminado de createUser (L286). Las tres restauradas en finally; status solo checkpoint. Se amplía la comprobación a quitar una etiqueta de rollback y omitir un describe de rollback para evaluar falsos verdes por títulos.

- 2026-11-28 23:10 CST (America/Mexico_City): quitar `upload` de la tabla de rollback también falla (L269). Contraprueba de fragilidad: cambiar solo el describe de rollback de posts a describe.skip deja el inventario verde (2/2); el parser no comprueba ancestros omitidos. Ambos archivos restaurados por bytes en finally. Se registrará como menor, pues las pruebas reales vigentes sí se ejecutan; no hay hueco demostrado en código de dominio. Documentación contrastada con servicios, ADR-0024 y garantía oficial de D1 batch.

## Evidencia de revisión

- **Alcance e historial:** `c748a4e..7f4e08d` toca exclusivamente `docs/api/audit.md`, `packages/server/test/hardening/audit-coverage.test.ts`, `packages/server/test/audit-atomic/{audit,posts}.test.ts` y el checkpoint del implementer. No hay cambios de producción, dependencias, configs, migraciones, ADR ni endpoints. Los tres commits son Conventional Commits en español con autor y committer `Draggodeidad <antonioimanol7@gmail.com>`; sin Co-authored-by. Esta revisión no hace commits ni push y no levanta servidores dev.
- **Inventario completo:** las 23 llamadas históricas del plan incluyen un helper de álbumes que representa ocho acciones. El inventario final tiene 21 funciones propias: posts 4, categorías 1, álbumes 8, medios 3, redes 4 y ajustes 1; las otras nueve llamadas conservan `record` en auth/users. `rg -n 'db.batch' packages/server/src/modules` coincide: updatePost tiene ramas con/sin redirect, y cuatro acciones de fotos usan el batch del helper `mutatePhotos`. Se incluyen las cuatro transiciones de nota/álbum, subida/PATCH/DELETE de medios, reorder de redes y orden vacío de álbumes.
- **Mecanismo y límites:** Vite enumera exports reales de `**/*service.ts`; un export nuevo no clasificado falla independientemente de su sintaxis o nombre. El lexer contrasta llamadas (incluidos imports renombrados), títulos y etiquetas de tablas, ignorando comentarios/literales. Cambios desconocidos de tabla fallan explícitamente. Es inspección estática, no análisis semántico de TypeScript ni prueba de ejecución; cambiar títulos válidos exige actualizar el mapa. La presencia textual del trigger no prueba por sí sola que se ejecute. Las suites D1 complementan esta comprobación. Véase H1 para un falso verde reproducido por un ancestro omitido.
- **Rollback real:** los archivos posts/albums/media/social-settings instalan triggers antes de peticiones HTTP, esperan 500/INTERNAL_ERROR, comparan snapshots completos y eliminan triggers en finally. Los fixtures de sesión se crean antes. La suite audit-atomic vigente ejecuta todas sus pruebas sin omisiones; incluye ganadores, perdedores, adyacencia de changes(), rollback de hijos/redirects/HTML/versiones y límites R2.
- **H1 heredados cerrados:** `audit.test.ts:108` compara action=update y entityType=social_link. `posts.test.ts:449` fija explícitamente updatedAt=row.updatedAt en la rama state, y `:465` compara estado y versión del competidor. Mantiene 409/INVALID_TRANSITION y snapshots sin evento del perdedor; `posts/repository.ts` conserva las guardas SQL de versión y estado.
- **Documentación:** las acciones/eventos de la nueva tabla coinciden con los servicios. Subida: validar ambos archivos, put original, put miniatura, batch, compensación esperada de ambas claves ante fallo; preserva error original si falla limpieza. Borrado: usos, R2.delete, batch; fallo del batch conserva D1 sin restaurar blobs. Lista vacía de redes no escribe; orden vacío de álbum sí cambia versión/audita. Better Auth y users conservan el riesgo aceptado de ADR-0024 y las nueve llamadas en sus funciones originales. No se promete transacción D1/R2. La garantía D1 de secuencia y rollback se contrastó también con la [documentación oficial de batch](https://developers.cloudflare.com/d1/worker-api/d1-database/#batch).
- **Guardas generales:** no se crean entradas ni endpoints, por lo que Zod y permisos nuevos no aplican. Hardening ejecuta la matriz existente sin sesión/editor/admin. Lint comprueba capas y repositorios cruzados; typecheck estricto incluye los tests y no se añade any. No se observaron secretos reales en el diff. Todo usa D1/R2 local de Miniflare; no se verifica D1 remoto.

## Pruebas negativas temporales

Comando común: `pnpm --filter @fo/server test -- hardening/audit-coverage -t 'CA-19 service and rollback inventory'`. Cada cambio se aplicó por separado con respaldo de bytes y restauración en finally; después se comprobó que solo queda este checkpoint sin commit. Los fallos exigidos fueron AssertionError del inventario, no errores de sintaxis/importación.

| Caso | Cambio temporal | Resultado |
|------|-----------------|-----------|
| a: auditoría fuera del batch | Importar record e insertar `await record(deps, { action: 'update', entityType: 'social_link' })` al comienzo de createSocialLink | Exit 1: L260 detecta llamada prohibida y L286 detecta un décimo llamador |
| b: nueva mutación sin rollback | Añadir export async reviewUncoveredMutation que ejecuta repository.remove en social/service.ts sin tocar el mapa | Exit 1: L252 detecta 47 exports frente a 46 clasificados |
| c: auditoría auth/users perdida | Quitar el bloque await record de createUser | Exit 1: L286 detecta ocho llamadas frente a nueve; falta modules/users/service.ts:createUser |
| Comprobación adicional: caso eliminado | Quitar upload de la tabla for..of en audit-atomic/media.test.ts | Exit 1: L269 exige media/service.ts:uploadMedia -> upload |
| Contraprueba de fragilidad | Cambiar el describe de rollback de posts a describe.skip, conservando su contenido | Exit 0: dos pruebas del inventario verdes; véase H1 |

## Hallazgos

- **H1 — menor (no bloqueante)** · `packages/server/test/hardening/audit-coverage.test.ts:186`: rollbackCases acepta registros it.each dentro de un describe.skip, porque solo busca tokens/título/tabla y no inspecciona el ancestro; L267 los cuenta como cobertura. **Reproducción:** cambiar temporalmente `describe('posts/categories atomic HTTP audit (CA-19)', ...)` por `describe.skip(...)` en audit-atomic/posts.test.ts y ejecutar el comando focalizado anterior: exit 0 y 2/2 verdes. **Corrección sugerida:** comprobar que los casos esperados estén activos mediante metadatos de colección de Vitest, o rechazar ancestros omitidos/condicionales al inspeccionar el registro y añadir esta contraprueba permanente. No bloquea el estado actual: las suites reales vigentes no están omitidas y todos los rollback exigidos se ejecutan; limita la protección del inventario ante una futura omisión de suite.
- Sin hallazgos bloqueantes ni huecos de dominio demostrados.

## Veredicto

**aprobado**. CA-19 transversal y tarjeta T20f satisfechos; H1 de T20a/T20b cerrados; pruebas exigidas y suite global verdes. H1 de esta revisión es menor y no bloqueante: señala una limitación futura del inventario estático, sin omisiones en las pruebas actualmente ejecutadas.

## Bloqueo
ninguno

## Siguiente acción
Coordinador t1y: verificar este checkpoint y H1 menor, y continuar la integración de T20f por el flujo SDD. Sin ajustes obligatorios de producción ni bloqueos.
