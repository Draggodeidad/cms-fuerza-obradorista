# T16 — Checkpoint de reviewer

- Fecha: 2026-11-28 12:48 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T16
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t16-hardening`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T16`
- Commit base: `c3e25db970dfa0bdfb1c6883149a0a9b08e2d5ae`
- Último commit: `a90ad72b97004825c70695e85d1425f24e8ade2f`
- Terminal Herdr: `t3p` · Sesión Codex/Concord: `codex:b36ec2eb`

## Avance
- [x] Encargos reviewer/implementer, AGENTS, skills SDD/fechas, referencia reviewer, constitución, workflow, spec, plan y tarjeta T16 leídos.
- [x] ADR aplicables consultados: 0003, 0007, 0010–0017, 0021, 0023–0024, 0027–0028.
- [x] Worktree/rama verificados; árbol inicialmente limpio; Concord registrado y solapamientos por directorio resueltos: checkpoints de IDs distintos.
- [x] `git diff c3e25db..HEAD` y log revisados: ocho archivos permitidos, README solo sección API, siete commits Conventional Commits con autor/committer Draggodeidad y sin Co-authored-by.
- [x] Instalación congelada y pruebas esperadas ejecutadas.
- [x] Pruebas, smoke, guía README y reporte del implementer revisados; hallazgos confirmados con D1/R2 efímeros, sin modificar archivos de código.

## Archivos pendientes (sin commit)
- Solo `specs/001-api-mvp/checkpoints/T16-review.md`. Sin commits, push, subagentes ni cambios de código.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd`, `git rev-parse --abbrev-ref HEAD`, `git status --short` | Worktree/rama correctos; árbol inicialmente limpio | 12:43 CST |
| `pnpm install --frozen-lockfile` | OK; lockfile sin cambios | 12:43 CST |
| `pnpm --filter @fo/server test -- hardening` | 265 OK / 4 fallos D1 esperados: matriz 201, contratos 61, logs 1 y auditoría admin/login 2 OK | 12:44 CST |
| `pnpm lint && pnpm typecheck` | OK: arquitectura, formato y TypeScript; Svelte 0 errores / 0 advertencias | 12:44 CST |
| `node --check scripts/api-smoke.mjs` | OK | 12:45 CST |
| `node scripts/api-smoke.mjs --help` | exit1 esperado: no implementa ayuda; valida configuración sin imprimir valores. Smoke revisado íntegramente por lectura, alternativa permitida por encargo | 12:45 CST |
| Sonda Node/VM del TOTP del smoke con reloj fijo | Seis vectores SHA-1 de RFC 6238, reducidos a seis dígitos: OK | 12:45 CST |
| Enumerar `createAuth(...).api` y contrastar `isBlockedAuthPath` | `list-sessions`, `revoke-session`, `revoke-sessions`, `update-user`, `two-factor/generate-backup-codes` registrados y no bloqueados; ausentes de hardening | 12:45 CST |
| Sonda inline Node/tsx con `getPlatformProxy({configPath: 'wrangler.test.jsonc', persist: false, remoteBindings: false, envFiles: []})`, migraciones locales y login real | GET list-sessions 200; POST update-user 200 y delta audit 0; POST revoke-sessions 200 y delta audit 0; enable anónimo con cuerpo vacío 400 y con cuerpo válido 401 | 12:47 CST |
| `git diff --check c3e25db..HEAD`, `git status --short` | Diff OK; solo checkpoint reviewer pendiente | 12:47 CST |

Dos intentos iniciales de la sonda por stdin ESM no arrancaron por `require is not defined`; se reejecutó correctamente con `tsx --eval` CommonJS y wrapper async. No son fallos de la app. La sonda final creó datos solo en Miniflare no persistente, interceptó siteverify sin tráfico externo y llamó `dispose()` en finally. No dejó archivos de prueba, estado persistente ni servidor Vite.

## Revisión por entregable
- **Inventario Hono y permisos admin:** 47 entradas, 44 admin, más 12 casos auth manuales. Se detectan rutas Hono nuevas y cambios en la multiplicidad de middleware; permisos admin coinciden con spec, con estados y códigos exactos para anon/editor/admin/admin sin 2FA. El inventario delegado de auth tiene el hueco R1.
- **Logs:** spies activos desde antes de crear fixtures para log/info/warn/error/debug; cada línea capturada se compara con todas las contraseñas, cookies (también decodificadas), Bearer, captcha, secreto TOTP, código usado y respaldos conocidos. Flujos sensibles completos y aserción no vacía; 1/1 OK.
- **Auditoría:** todas las 32 mutaciones Hono admin se comparan contra inventario montado y exigen exactamente una fila con acción, entidad e identidad del actor. Login/logout y segundos factores también ejercitados. Los contratos de las cuatro pruebas rojas D1 son razonables: cambios de cuenta → update/user, revocación → update/session; confirmación 2FA con sesión no es login. Los cinco incumplimientos D1 ya reportados son esperados y NO se cuentan como hallazgo T16.
- **Contratos:** rutas admin exigen método/ruta; códigos literales AppError/envelope contrastados con catálogo. Excepción de códigos propios Better Auth acotada y consistente con ADR-0017. La comparación depende del inventario y por ello comparte R1.
- **Smoke:** solo imports node:crypto/node:zlib y APIs nativas; TOTP correcto, PNG completo, estados exactos, error fijo sin serializar respuestas/credenciales y exit1 al primer fallo. Recorre login, contraseña temporal, activar/verificar 2FA y repetir login, notas/medio/portada/publicación, álbum, redes, ajustes, filas de bitácora y logout. No se ejecutó HTTP contra Vite en esta revisión, opción expresamente permitida; no se levantó el puerto 5319.
- **README:** procedimiento coherente desde clon desechable con Node/pnpm, secreto local generado, migración dos veces, seed-admin, origen coincidente, Vite, smoke, audit y cierre. Actualmente el paso pnpm test se detiene por D1 conocido. No se repitió clon limpio/migración/smoke: se revisó el reporte del implementer que registra ambos pases de migración (segunda sin pendientes), audit prod con una moderada y cero altas/críticas, build y HTTP5316 OK; D1–D4 incluyen reproducción. D2–D4 no se reejecutaron ni se atribuyen al diff T16.
- **Constitución:** no hay cambios de endpoints, módulos ni dependencias. Capas/Zod/requireRole permanecen en código base; las pruebas usan la app real y fixtures autorizadas, sin importar repositorios de otros módulos. Sin any nuevo ni secretos reales en el diff. No se alteró código fuera del alcance.

## Hallazgos

### R1 — bloqueante — Inventario delegado incompleto deja mutaciones de cuenta sin comprobar

- **Ubicación:** `packages/server/test/hardening/routes.ts:74`; afecta `contracts.test.ts:47` y `audit-coverage.test.ts:370`.
- **Falla:** `mountedRoutes()` solo ve `ALL /api/auth/*`; `authRoutes` enumera manualmente 12 casos sin compararlos con los endpoints efectivos de Better Auth. Omite al menos GET `/api/auth/list-sessions` y POST `/api/auth/revoke-sessions` (ambos incluso documentados como métodos cliente en docs/api/auth.md), además de POST `/api/auth/update-user`, `/revoke-session` y `/two-factor/generate-backup-codes`. La auditoría solo enumera enable/change-password/revoke-other-sessions, confirmación/disable y login/logout; no cubre las otras mutaciones de cuenta. Por eso contratos/matriz pasan con rutas adicionales sin contrato probado y se pierden defectos de auditoría fuera de los cinco D1 conocidos.
- **Reproducción verificada:** suite actual 265 OK / solo los cuatro fallos D1. En una D1 efímera con migraciones y un editor creado por API interna, login por HTTP con siteverify interceptado; GET `/api/auth/list-sessions` → 200; POST `/api/auth/update-user` con `{ name: 'Nombre temporal actualizado' }` → 200, delta audit_log 0; POST `/api/auth/revoke-sessions` con `{}` → 200, delta audit_log 0. Ninguna de estas rutas aparece en `test/hardening/**`. Se enumeraron los descriptores `createAuth(...).api` y se comprobó `isBlockedAuthPath(path) === false` para los cinco ejemplos anteriores. La ausencia de documentación de update-user tampoco la denuncia contracts.
- **Corrección sugerida:** contrastar un inventario explícito de endpoints delegados con los descriptores efectivos de auth (métodos, rutas y bloqueos), y usarlo en permisos/contratos/cobertura de mutaciones; agregar los flujos válidos de las mutaciones de cuenta omitidas y exigir filas con acción/entidad/actor. Reportar sus defectos al dueño auth/T18; T16 no debe corregir módulos. Si alguna ruta no forma parte del producto, el coordinador debe decidir y hacer comprobar su bloqueo en una tarea de auth. No se exige arreglar D1 en este alcance.

### R2 — menor — Los cuerpos vacíos no verifican la exigencia de sesión en auth

- **Ubicación:** `packages/server/test/hardening/permissions-matrix.test.ts:85` y `:90`.
- **Falla:** para enable/disable/change-password se envía `{}` y se acepta el mismo 400 de validación para anónimo y editor. La marca `session` no determina la expectativa. Esos casos no alcanzan la barrera de sesión y no detectarían que se eliminara; admin sí tiene su aserción específica de disable.
- **Reproducción verificada:** POST `/api/auth/two-factor/enable` sin cookie con `{}` → 400 (exactamente lo esperado por la matriz); con `{ password: <contraseña de prueba válida> }` → 401. La sonda usó la misma app y D1 efímera del caso R1. No se afirma un fallo del guard actual.
- **Corrección sugerida:** separar validación de permisos: proporcionar cuerpos válidos a casos de sesión y exigir 401 exacto para anónimo; conservar las expectativas propias e idempotencia documentada de get-session/sign-out. Usar fixtures independientes cuando la mutación invalide sesiones o cambie contraseñas.

## Veredicto
**cambios**. R1 impide afirmar cobertura completa exigida por CA-18 y por el encargo. R2 es una mejora menor. Los cuatro fallos D1 conocidos quedan excluidos del cómputo de hallazgos T16 y pendientes de T18.

## Bloqueo
Ninguno para completar la revisión. La aceptación T16 requiere corregir R1; la aceptación integrada de CA-18 además depende del fix D1 coordinado en T18.

## Siguiente acción
Coordinador t1y: verificar R1/R2, devolver T16 al implementer para ampliar únicamente hardening y su checkpoint, coordinar defectos auth con T18 y reejecutar `pnpm --filter @fo/server test -- hardening && pnpm lint && pnpm typecheck` antes de una nueva revisión. Este reviewer no modificó código ni creó commits.
