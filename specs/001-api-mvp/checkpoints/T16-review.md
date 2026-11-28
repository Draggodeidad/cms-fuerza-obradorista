# T16 — Checkpoint de reviewer

- Fecha: 2026-11-28 13:10 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T16 (re-revisión acotada R1/R2)
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t16-hardening`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T16`
- Commit base: `6bf7eb4f2117702a230a3840f7f4495071527681`
- Último commit: `5fc5971502a7e9006ecd809b563ea42a4e5dd596`
- Terminal Herdr: `t3y` · Sesión Codex: `01a2238e-dc83-75d1-af70-a2d136ef9f63` · Concord: `codex:767be23b`

## Avance
- [x] Encargos reviewer/implementer, primera revisión, AGENTS, skills SDD/fechas, referencia reviewer, constitución, workflow, spec, plan y tarjeta T16 leídos.
- [x] ADR aplicables consultados: 0003, 0010–0017, 0024, 0027–0028.
- [x] Worktree/rama verificados; árbol inicialmente limpio. Concord registrado; solapamientos solo por directorio, checkpoints distintos y propietarios archivados/idle.
- [x] Revisado `git diff 6bf7eb4..HEAD` para alcance y log; revisión funcional centrada en `299a336` y `5fc5971`, posteriores a R1/R2.
- [x] Instalación congelada, hardening, suite completa, lint y typecheck ejecutados.
- [x] R1/R2 atendidos; sin nuevos hallazgos en el alcance de esta re-revisión.

## Archivos pendientes (sin commit)
- Solo `specs/001-api-mvp/checkpoints/T16-review.md`. Sin cambios de código, commits, push, subagentes ni servidores dev.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd`, `git rev-parse --abbrev-ref HEAD`, `git status --short` | Worktree/rama correctos; árbol inicialmente limpio | 13:08 CST |
| `pnpm install --frozen-lockfile` | OK; sin cambios de dependencias | 13:08 CST |
| `pnpm --filter @fo/server test -- hardening` | OK, 509/509: matriz361, contratos105, auditoría42, logs1; cero skip | 13:09 CST |
| `pnpm test` | OK, 1195/1195: shared131, db56, server1008 | 13:09 CST |
| `pnpm lint` | OK: ESLint, arquitectura por capas y formato | 13:09–13:10 CST |
| `pnpm typecheck` | OK: TS y Svelte; 0 errores/0 advertencias | 13:10 CST |
| `git diff --check 6bf7eb4..HEAD`, comprobación de alcance/README/log con Python | OK: ocho archivos permitidos, README solo agrega sección API; nueve commits Conventional Commits con autor/committer Draggodeidad y sin Co-authored-by | 13:10 CST |
| `git status --short` | Solo checkpoint reviewer sin seguimiento | 13:10 CST |

Evidencia local adicional: `/tmp/fo-t16-rereview-hardening.log` y `/tmp/fo-t16-rereview-typecheck.log`. El resto de resultados proviene de la salida de terminal de esta sesión. La advertencia de renombrado de vitest-pool-workers no impide las pruebas.

## Revisión R1/R2

### R1 — atendido
- `packages/server/test/hardening/routes.ts:94` enumera los descriptores efectivos de `createAuth(testDeps()).api`, incluidos plugins y métodos múltiples/comodín. Solo excluye endpoints sin ruta marcados explícitamente SERVER_ONLY; rechaza métodos desconocidos y descriptores sin ruta inesperados.
- Los nueve método/ruta de S-13 se mantienen como expectativa independiente. `contracts.test.ts:62` contrasta la exportación existente `allowedAuthEndpoints` de T22 con esa expectativa, y comprueba que todos los permitidos existen en la API efectiva. Cambiar el contenido de la lista exportada rompe esa igualdad.
- Matriz, contratos y auditoría importan el mismo inventario. Todo descriptor fuera de lista genera comprobaciones HTTP404; permisos lo prueba con anónimo/editor/admin, contratos exige además NOT_FOUND y auditoría exige que las mutaciones excluidas no agreguen filas. Una ruta agregada por Better Auth entra automáticamente en esas comprobaciones y falla si resulta accesible fuera de contrato.
- Las ocho mutaciones permitidas tienen flujos exitosos auditados; `audit-coverage.test.ts:568` compara la cobertura con la lista de POST permitidos. GET get-session tiene contrato y matriz, sin exigencia de auditoría de mutación.

### R2 — atendido
- `permissions-matrix.test.ts:120` crea cuentas independientes por ruta/rol. Enable/disable reciben contraseña válida; change-password recibe contraseña actual, nueva y opción de revocación. Los casos de sesión anónimos exigen 401 exacto; get-session y logout conservan 200 e idempotencia documentada.
- Editor disable configura/confirma 2FA y conserva la cookie rotada; admin enable usa admin sin 2FA. Admin disable exige 403/TWO_FACTOR_REQUIRED. Las verificaciones TOTP/respaldo usan datos válidos con las cuentas correspondientes.
- Los seis casos de cuerpo vacío están separados y exigen 400; ya no sustituyen las comprobaciones de sesión. Las mutaciones que rotan o invalidan sesión no afectan otras filas.

### Reporte, alcance y constitución
- `checkpoints/T16.md` asigna D1→T18 y D4→T19 como resueltos; D2→T20 y D3→T21 bloqueadas por decisión del usuario. Registra R1/R2 atendidos y los resultados históricos anteriores a T22. Tras el rebase del coordinador sobre `6bf7eb4`, esta revisión aporta el resultado integrado verde; las referencias del implementer a T22 pendiente describen su ejecución anterior al rebase.
- Diff completo: cinco archivos hardening, smoke, README sección API y checkpoint del implementer. Los dos commits finales solo modifican cuatro archivos hardening y dicho checkpoint. No cambian módulos, endpoints, dependencias ni configuración.
- No hay alteraciones de capas, Zod o requireRole; se inspeccionaron las declaraciones existentes de rutas y validadores. La matriz ejercita las barreras por rol y admin sin 2FA. El checker de arquitectura pasó. No hay imports nuevos de repositories de otros módulos, any nuevo ni secretos reales detectados en los cambios revisados; fixtures marcadas TEST_ONLY y transporte de credenciales por helpers existentes.
- La re-revisión no repite clon limpio, build, migraciones, auditoría de dependencias ni smoke HTTP; corresponden a evidencia histórica del implementer y a la validación integrada final del coordinador. No se afirma su revalidación en esta sesión ni se reabren D2/D3.

## Hallazgos
Ninguno nuevo en esta re-revisión acotada. R1 y R2 de la primera revisión quedan atendidos.

## Veredicto
**aprobado** para los cambios R1/R2 de T16. Hardening y suite integrada verdes sobre la base con T18, T19 y T22. Este veredicto no resuelve las decisiones pendientes T20/T21.

## Bloqueo
Ninguno para esta revisión.

## Siguiente acción
Coordinador t1y: verificar este checkpoint e integrar los commits T16 según el flujo SDD; continuar la validación final de CA-18 (clon limpio/migraciones/smoke) y mantener T20/T21 bloqueadas hasta la decisión del usuario.
