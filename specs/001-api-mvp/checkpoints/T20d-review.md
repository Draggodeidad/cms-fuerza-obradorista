# T20d — Checkpoint de reviewer

- Fecha: 2026-11-28 18:17 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T20d
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t20d-media-audit`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T20d`
- Commit base: `fdfe03a`
- Último commit: `23aa88ecf594b4c7271e9e1e4c15cac9434bb7dc`
- Terminal Herdr: `t47` · Sesión Codex: `01a224a6-3f54-7ef3-8dd8-b9f82a206bd5`

## Avance
- [x] Encargo, AGENTS, habilidades SDD/fechas y referencia reviewer leídos; worktree y rama verificados.
- [x] Constitución, flujo SDD, índice ADR y checkpoint/encargo del implementer leídos.
- [x] Concord registrado; overlap con T20c limitado a directorio, sin archivos compartidos.
- [x] Revisar diff, CA-19, tarjeta T20d, plan y ADR aplicables.
- [x] Ejecutar instalación congelada, pruebas y comprobaciones del encargo.
- [x] Emitir veredicto y avisar a t1y; `hc send` confirmó envío (`started: true`).

## Archivos pendientes (sin commit)
- `specs/001-api-mvp/checkpoints/T20d-review.md`: checkpoint propio de revisión; único archivo autorizado.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd`, `git rev-parse --abbrev-ref HEAD`, `git status --short`, `git log fdfe03a..HEAD` | Worktree/rama correctos; árbol inicialmente limpio; dos commits con identidad del usuario | 18:13 CST |
| `pnpm install --frozen-lockfile` | Verde, dependencias al día; sin cambios de lockfile/manifiestos | 18:14 CST |
| `pnpm --filter @fo/server test -- audit-atomic/media` | Verde: 14/14 pruebas, 1 archivo | 18:14 CST |
| `git diff --check fdfe03a..HEAD` | Verde | 18:14 CST |
| `pnpm --filter @fo/server test -- media` | Verde: 53/53 pruebas, 2 archivos; incluye permisos y MEDIA_IN_USE | 18:15 CST |
| `pnpm lint && pnpm typecheck` | Verde; arquitectura/formato correctos y Svelte con 0 errores/advertencias | 18:15 CST |
| `pnpm --filter @fo/server test` | Verde: 1030/1030 pruebas, 24 archivos | 18:16 CST |
| Vitest programático por stdin con caso adicional PATCH/DELETE inyectado solo en memoria | Sin resultado: no completó la ejecución; detenido tras más de un minuto (salida 137). No cuenta como prueba aprobada ni como fallo del producto | 18:17 CST |

## Bloqueo
ninguno

## Siguiente acción
Coordinador: verificar los dos hallazgos menores, decidir su seguimiento e integrar los commits locales según el flujo SDD. Aviso de cierre: `hc send t1y "T20d reviewer aprobado: specs/001-api-mvp/checkpoints/T20d-review.md"`.

## Hallazgos
Sin hallazgos bloqueantes.

- **H1 · menor · `packages/server/test/audit-atomic/media.test.ts:202`, `docs/api/media.md:128`**: falta fijar en prueba permanente y documentación el PATCH cuyo medio se borra después de `find`; hoy la rama `service.ts:156` devuelve 409 `EDIT_CONFLICT`, mientras que si ya falta antes de `find` devuelve 404. Reproducción: adaptar la barrera de la prueba de la línea 202 para guardar la lectura vieja, ejecutar `deleteMedia(deps, admin.user!, row.id)` antes de devolverla y después enviar el PATCH HTTP; el UPDATE CAS no encuentra filas y se toma el 409 sin auditoría del perdedor. **Verificación:** inspección del código y ausencia del caso en ambas suites; el intento adicional en memoria no terminó, por lo que no se afirma reproducción dinámica. **Corrección:** añadir esa prueba, exigir 409 y solo el evento DELETE ganador, y explicar expresamente la distinción 404 antes de leer / 409 tras una lectura válida en la documentación.
- **H2 · menor · `packages/server/src/modules/media/service.ts:119`**: `console.error` desde el servicio incumple ADR-0027:28, que reserva la consola al logger en `src/http/`; además, ese evento no lleva `requestId` para correlacionarlo con el fallo de la petición. Reproducción: el caso ya ejecutado `test/audit-atomic/media.test.ts:309` hace fallar put y compensación y comprueba la llamada directa a consola con el payload sin `requestId`; `rg -n 'console\\.' packages/server/src` muestra que este es el único emisor fuera de `http/logger.ts`. **Corrección:** canalizar el evento saneado por un helper de logging en `src/http/` con contexto de petición cuando exista, conservando el error original y sin serializar errores R2. El coordinador debe autorizar la ampliación de alcance si se modifica el logger. No se detectó filtración de secretos en el payload actual.

## Veredicto
**aprobado**, con dos hallazgos menores para seguimiento del coordinador. La atomicidad D1 y los criterios T20d/CA-19 quedan verificados por las pruebas exigidas; no se encontró defecto funcional bloqueante.

## Avance 18:14 CST
- Diff acotado a los cinco archivos autorizados; `test/media/**` intacto.
- Verificados builders síncronos, batch único con auditoría condicional adyacente y RETURNING en las tres operaciones.
- CAS interno PATCH con versión monótona; PUTs y compensación R2 esperados, sin compensación manual D1; DELETE conserva el orden previsto.
- Triggers HTTP por operación con snapshot D1, eliminación en finally y reintento DELETE; pruebas ganadoras comparan todos los campos de auditoría.
- Pendiente: regresiones media, suite completa, lint/typecheck; cerrar evaluación de PATCH frente a DELETE y observabilidad.

## Avance 18:15 CST
- Regresiones de media y comprobaciones globales verdes, sin relajar pruebas existentes.
- Revisados ADR-0003, 0008, 0021, 0022, 0024, 0027 y 0028; sin endpoints nuevos, sin imports de repositories ajenos ni any introducidos.
- `rows[0]!` de upload: el INSERT simple de una fila, sin ON CONFLICT/WHERE ni triggers de producción, retorna una fila o rechaza el batch; no se identifica un camino válido con RETURNING vacío en el esquema actual.
- En curso: suite completa del servidor; comprobación adicional sin editar archivos del caso PATCH contra DELETE.

## Cierre 18:17 CST
- Todas las pruebas del encargo verdes, incluida la suite completa de 1030 pruebas y lint/typecheck.
- Las tres mutaciones usan un único batch con auditoría adyacente `onlyIfChanged`; el éxito y los conflictos se deciden con el RETURNING de ese batch, sin relectura para auditar ni waitUntil.
- PATCH conserva el contrato del cliente y aplica CAS interno con `max(now, anterior + 1 ms)`. La carrera PATCH/PATCH está probada; la variante PATCH/DELETE queda como H1 menor.
- Upload valida ambos archivos antes de escribir; put original → put miniatura → batch; compensación esperada, error original preservado y log saneado si falla la limpieza. `rows[0]!` no tiene camino vacío identificado con el INSERT/esquema actuales.
- DELETE conserva usos → R2 → batch, MEDIA_IN_USE y reintentos. Trigger de auditoría y fallos R2 total/parcial dejan snapshot D1 intacto y sin evento; el reintento completa. Docs explican el rollback exclusivo D1 y los riesgos R2 aceptados en el plan.
- `getMediaByIds` y consultas de uso intactos; sin imports de repositories ajenos, any nuevo ni cambio en validación/permisos. Las pruebas originales de roles y usos siguen verdes.
- Los dos commits están dentro del alcance, con Conventional Commits, autor/committer Draggodeidad <antonioimanol7@gmail.com> y sin Co-authored-by.
- Comprobación adicional programática detenida sin editar archivos; no se usa como evidencia de éxito. Revisión del comportamiento PATCH/DELETE limitada a inspección estática.
- HEAD permanece en `23aa88e`; `git status --short` solo muestra este checkpoint. Sin commits, push, servidores dev ni subagentes durante la revisión.
- Coordinador t1y notificado con el mensaje de cierre exigido; `hc send` terminó con salida 0.
