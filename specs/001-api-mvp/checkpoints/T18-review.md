# T18 — Checkpoint de reviewer

- Fecha: 2026-11-28 12:50 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T18
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t18-auth-audit`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T18`
- Commit base: `949fd473901c33bb8e38e2668bd18182e4708e1d`
- Último commit: `2fec8b36151aaa37b156776bc8d71a2c9254bd19`
- Terminal Herdr: `t3t` · Sesión Codex: `01a2237c-c19f-71e3-b152-ffc5ee8b5a7a` · Concord: `codex:a9116e2d`

## Avance
- [x] Leídos encargo, AGENTS, referencia reviewer, constitución, workflow, índice ADR, spec/plan/tarjeta T18 y checkpoint/encargo implementer.
- [x] Verificados worktree, rama, HEAD y árbol inicialmente limpio; commits y cuatro archivos del diff dentro del alcance.
- [x] Concord iniciado; coincidencias por directorio resueltas: checkpoints y worktrees distintos.
- [x] Revisar implementación y contrato T16; ejecutar pruebas autorizadas.
- [x] Emitir veredicto aprobado y avisar a t1y.

## Archivos pendientes (sin commit)
- Solo `specs/001-api-mvp/checkpoints/T18-review.md`; no se harán commits.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd; git rev-parse --abbrev-ref HEAD; git status --short; git log 949fd47..HEAD --format=fuller; git diff --stat 949fd47..HEAD` | OK: ubicación, alcance e identidades Draggodeidad; Conventional Commits sin coautoría | 12:48 CST |
| `pnpm install --frozen-lockfile` | OK, dependencias al día y lockfile intacto | 12:49 CST |
| `pnpm --filter @fo/server test -- auth` | OK: 34/34, dos archivos; incluye cinco mutaciones, rechazos y login pendiente | 12:49 CST |
| `pnpm lint` | OK: ESLint, arquitectura y Prettier | 12:50 CST |
| `pnpm typecheck` | OK: TypeScript y Svelte | 12:50 CST |
| `pnpm --filter @fo/server test` | OK: 273/273, 16 archivos | 12:50 CST |

## Avance 12:49 CST
- Leído diff completo de implementación, prueba y documentación; contrastado con contrato auth original de T16 (líneas 367–470), ADR-0003/0010/0012/0013/0024/0027/0028 y contexto de sesión/auditoría.
- Actor previo a mutación, entidades, copia del correo, IP y metadata fija correctos. Escritura esperada tras 2xx; rechazo con sesión no se registra como login ni update. Login pendiente conserva login/login_failed.
- Admin disable: hook previo devuelve 403 y handler exige response.ok; prueba existente verifica 403 y 2FA conservado. La ausencia de update en ese caso está verificada por lectura de ambas ramas, sin aserción específica de delta para admin en la suite.
- Sin entradas nuevas ni endpoints admin nuevos; validación Zod permanece delegada a Better Auth. No imports nuevos, consultas nuevas, any ni logs nuevos. Auth llama al servicio público record, sin importar repository ajeno.
- `git diff --check 949fd47..HEAD`: OK. Pendiente suite server, lint y typecheck.

## Bloqueo
ninguno

## Siguiente acción
Coordinador: verificar este checkpoint, integrar los dos commits de `949fd47..feat/001-t18-auth-audit` en serie y ejecutar el hardening de T16 en la rama integrada.

## Hallazgos
Sin hallazgos bloqueantes ni menores en `949fd47..2fec8b3`.

Evidencia del contrato:
- `packages/server/src/auth/handler.ts:51`: únicamente POST 2xx con actor previo a la mutación escribe update. `:52–73` define los cinco cambios y resúmenes fijos; `:79–92` distingue confirmación con sesión, asigna user/session e ID del usuario, y guarda solo metadata.change, correo e IP.
- `packages/server/test/auth/account-audit.test.ts:44`: helper exige una sola fila, actor/correo/entidad/IP y metadata exacta. Casos de cinco mutaciones, rechazo en las cinco rutas, TOTP repetido y login pendiente pasan.
- `packages/server/src/auth/better-auth.ts:151`: guard de admin impide disable antes de responder; `packages/server/test/auth/auth.test.ts:347` confirma 403 y 2FA preservado. El handler excluye esa respuesta de update por response.ok.
- No se introducen accesos a repositorios ajenos, any, endpoints, entradas ni logs nuevos. La validación existente de Better Auth usa Zod; se contrastó además verify-totp en el código instalado. Metadata nueva proviene solo del mapa fijo; logger existente no serializa cuerpos/cookies y Better Auth tiene diagnósticos deshabilitados.
- Los dos commits conservan Draggodeidad <antonioimanol7@gmail.com> como autor y committer, formato Conventional Commits y sin Co-authored-by. Los cuatro archivos comprometidos están dentro del alcance.

Límites de verificación: el contrato original de T16 se contrastó por lectura con las regresiones ejecutadas de T18; no se copió ni ejecutó la suite de T16 en este worktree. La atomicidad transversal D2 ya está separada como T20; no se evaluó como cambio de T18. La prueba de admin no contiene aserción de delta de auditoría: esa ausencia se verificó por control de flujo y el 403 ejecutado.

## Veredicto
**aprobado**. Cinco mutaciones auditadas según T18/CA-18, distinción de login preservada y verificaciones requeridas verdes. Sin cambios de código, commits, push ni servidores dev por este reviewer.

## Cierre 12:50 CST
- Suite server, lint y typecheck finalizados con exit 0; Svelte reporta cero errores y cero advertencias.
- Árbol esperado: únicamente este checkpoint sin commit. HEAD revisado: `2fec8b36151aaa37b156776bc8d71a2c9254bd19`.
- `git diff --check`: OK; `git status --short` confirma solo este checkpoint pendiente.
- Aviso enviado con `hc send t1y "T18 reviewer aprobado: specs/001-api-mvp/checkpoints/T18-review.md"`; exit 0, envío iniciado confirmado por Herdr.
