# T19 — Checkpoint de reviewer

- Fecha: 2026-11-28 12:49 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T19
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t19-users-race`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T19`
- Commit base: `949fd473901c33bb8e38e2668bd18182e4708e1d`
- Último commit: `383d837e182f5ca35a6ae30ade3e33dd6c28ff0a`
- Terminal Herdr: `t3s` · Sesión Codex: `01a2237b-720e-7ff1-8064-98ec3d3a8e36` · Concord: `codex:beb6113c`

## Avance
- [x] Encargo, AGENTS, rol, constitución, flujo SDD e índice ADR leídos.
- [x] Worktree y rama coinciden; árbol limpio al iniciar.
- [x] Concord iniciado; solapamientos de directorio resueltos por archivos distintos.
- [x] Diff y commits identificados: dos archivos de test/users y checkpoint T19, sin producción.
- [x] Revisados criterios, plan y ADR 0003/0012/0014/0015/0016/0028; barrera delega sin alterar SQL; sin pérdida de otras pruebas CA-10.
- [x] Instalación congelada y users verdes (17/17 en dos archivos).
- [x] Lint/typecheck verdes; autorización interna instalada verificada antes de adapter.update.
- [x] Veredicto aprobado; sin hallazgos y sin cambios de código, commits, push, servidor dev ni subagentes.

## Archivos pendientes (sin commit)
- Solo `specs/001-api-mvp/checkpoints/T19-review.md`; revisión sin commits.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| pwd; git rev-parse --abbrev-ref HEAD; git status --short | Coinciden; limpio al inicio | 2026-11-28 12:47 CST (America/Mexico_City) |
| pnpm install --frozen-lockfile | Verde, exit 0; lockfile intacto | 2026-11-28 12:49 CST (America/Mexico_City) |
| pnpm --filter @fo/server test -- users | Verde, 17/17 en 2 archivos | 2026-11-28 12:49 CST (America/Mexico_City) |
| pnpm lint && pnpm typecheck | Verde, arquitectura y formato correctos; Svelte 0 errores/avisos | 2026-11-28 12:49 CST (America/Mexico_City) |
| git diff --check 949fd47..HEAD; git diff --exit-code 949fd47..HEAD -- packages/server/src | Verde; producción intacta | 2026-11-28 12:49 CST (America/Mexico_City) |
| scripts/sdd/check.sh | Verde, estructura SDD completa | 2026-11-28 12:49 CST (America/Mexico_City) |
| git status --short | Solo este checkpoint sin commit | 2026-11-28 12:49 CST (America/Mexico_City) |

## Hallazgos
Ninguno. No se observaron incumplimientos en el diff revisado.

## Veredicto
**aprobado**. La carrera demuestra CA-10 para rol y bloqueo con ambas peticiones autorizadas, UPDATE real protegido y respuesta LAST_ADMIN estricta; el resto de CA-10 conserva su cobertura.

## Bloqueo
ninguno

## Siguiente acción
Coordinador `t1y`: conservar este informe y verificar/integrar los commits `823b000` y `383d837` según el flujo SDD. No quedan acciones del reviewer.

## Avance — 2026-11-28 12:48 CST (America/Mexico_City)
- `pnpm install --frozen-lockfile`: exit 0, lockfile intacto.
- `pnpm --filter @fo/server test -- users`: exit 0, 17/17; aviso preexistente de renombre del pool de Vitest.
- Ambos casos usan dos `asAdmin()`, peticiones HTTP cruzadas y barrera en `guardedRemoval`, con conteo previo real. Cada caso exige dos llegadas, dos IDs esperados, exactamente 200/409, código LAST_ADMIN y un único admin activo final.
- Eliminadas solo las dos variantes de la carrera antigua y sus imports exclusivos; siguen matriz de permisos, validaciones, listado, revocación, reset, auditoría, cuenta propia y último admin en servicio.
- Control negativo del implementer creíble por diseño: reemplazar en el spy la delegación por UPDATE incondicional conserva autorización y conteo previo, pero deja ambas operaciones en 200 y cero activos. No lo he repetido: mi alcance permite editar solo este checkpoint.
- Siguiente acción: ejecutar `pnpm lint && pnpm typecheck` y comprobar el flujo instalado setRole/banUser hasta adapter.update.

## Cierre — 2026-11-28 12:49 CST (America/Mexico_City)
- Revisado `949fd473901c33bb8e38e2668bd18182e4708e1d..383d837e182f5ca35a6ae30ade3e33dd6c28ff0a`. Archivos cambiados: `packages/server/test/users/last-admin-race.test.ts`, `packages/server/test/users/users.test.ts` y `specs/001-api-mvp/checkpoints/T19.md`; todos autorizados.
- `last-admin-race.test.ts:18`: dos fixtures reales con enrolamiento y login TOTP; `:29`–`:45`: spy que espera ambas llegadas y llama al guard original. No sustituye el COUNT ni modifica el SQL. `:50`–`:75`: peticiones HTTP y estados exactos, código LAST_ADMIN y cuerpo exitoso; `:77`–`:82`: exactamente un admin activo perteneciente a los actores.
- Verificado Better Auth 1.7.28 instalado: `setRole` y `banUser` ejecutan adminMiddleware y hasPermission antes de `internalAdapter.updateUser`; este llama updateWithHooks y luego adapter.update. El servicio removalAuth delega ese punto a guardedRemoval. Así ambas peticiones superan autorización y conteo previo antes de liberar el UPDATE; el perdedor falla por el guard SQL.
- La prueba tiene almacenamiento D1 aislado por archivo según plan/configuración, verifica dos admins al comenzar y restaura spy, timer y usuarios al cerrar. Ambas variantes pasaron contra D1 en Miniflare.
- Se quitaron únicamente las dos variantes de la carrera sustituida y sus imports de vi/repository. Las otras 15 pruebas permanecen; sin reducción de cobertura de permisos, validación, contraseña temporal, listado, bloqueo/sesiones, desbloqueo/login, reset, auditoría, cuenta propia, último admin secuencial o errores.
- Revisión general: sin nuevos endpoints ni cambios de producción; rutas existentes con requireRole(admin) y Zod en params/query/body aplicables. Capas sin cambios y verificación arquitectónica verde. Sin any añadido, dependencias o configuraciones modificadas, ni secretos reales en diff/checkpoints/commits. Fixtures usan credenciales de prueba existentes y no se imprimen en este informe.
- Los dos commits existentes tienen autor y committer Draggodeidad <antonioimanol7@gmail.com>, mensajes Conventional Commits en español y sin Co-authored-by. No se crearon commits ni se alteró historia.
- Límite de verificación: el control negativo se evaluó por inspección del diseño y del checkpoint del implementer; no se volvió a ejecutar ni se corroboró su salida histórica de forma independiente. Es coherente con la barrera y las aserciones actuales y no exige cambios para este veredicto.
- Único archivo pendiente: este informe. Bloqueo: ninguno. Siguiente acción: coordinador verifica e integra según §7 del flujo SDD.
