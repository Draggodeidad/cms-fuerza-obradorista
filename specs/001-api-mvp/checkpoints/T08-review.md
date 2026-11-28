# T08 — Checkpoint de reviewer

- Fecha: 2026-11-28 12:12 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T08
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t08-users`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T08`
- Commit base: `9f073d10da84c55857ef0cb89f93fd4f30efeeb9`
- Último commit: `4167b1940fc6387be9513a6b60260c6bebc67ad8`
- Terminal Herdr: `t39` · Sesión Codex: `01a22358-fe78-7eb2-9350-d7e76892bc49` · Concord: `codex:5ba7e600`

## Avance
- [x] Encargo, AGENTS, referencia reviewer, constitución y flujo leídos; rama y worktree verificados.
- [x] Concord registrado; solapamientos solo por directorio con checkpoints de otras tareas, sin conflicto de archivo.
- [x] Árbol limpio al inicio; diff acotado a siete archivos autorizados; commits con identidad del usuario.
- [x] Revisar implementación contra CA-10, plan y ADR.
- [x] Ejecutar instalación congelada y pruebas exigidas.

## Archivos pendientes (sin commit)
- Solo `specs/001-api-mvp/checkpoints/T08-review.md` (este checkpoint).

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| pnpm lint && pnpm typecheck | Verde; arquitectura y formato correctos; Svelte 0 errores/avisos | 2026-11-28 12:12 CST (America/Mexico_City) |
| git diff --check 9f073d1..HEAD | Verde | 2026-11-28 12:12 CST (America/Mexico_City) |
| pnpm --filter @fo/server test | Verde, 111/111 en 9 archivos | 2026-11-28 12:11 CST (America/Mexico_City) |
| pnpm install --frozen-lockfile | Verde, lockfile sin cambios | 2026-11-28 12:10 CST (America/Mexico_City) |
| pnpm --filter @fo/server test -- users | Verde, 17/17 en 1 archivo | 2026-11-28 12:10 CST (America/Mexico_City) |
| pwd; git rev-parse --abbrev-ref HEAD; git status --short | Worktree y rama coinciden; limpio al iniciar | 2026-11-28 12:10 CST (America/Mexico_City) |

## Bloqueo
ninguno

## Siguiente acción
Coordinador: verificar la observación H1 y, si acepta la revisión, integrar los commits `d64ca83` y `4167b19` en serie; conservar este informe. No quedan acciones del reviewer.

## Hallazgos

### H1 — menor — cobertura de la carrera no aísla el guard SQL
- Ubicación: `packages/server/test/users/users.test.ts:462` y `:490`.
- Qué falla: la prueba invoca servicios directamente usando `admin` y `unconfigured` (este último no pasaría el gate HTTP de 2FA), y considera válidos `FORBIDDEN` o `UNAUTHENTICATED` además de `LAST_ADMIN`. Por ello puede quedar verde si la autorización impide la segunda operación antes del UPDATE, sin demostrar que el predicado atómico devuelve el 409 requerido cuando ambas operaciones ya fueron autorizadas.
- Reproducción: ejecutar `pnpm --filter @fo/server test -- users` e inspeccionar las invocaciones de líneas 464–476 y la aserción 490–492: no hay dos peticiones HTTP concurrentes ni exigencia de `LAST_ADMIN` para el perdedor.
- Corrección sugerida: añadir una carrera con dos fixtures `asAdmin()` y peticiones HTTP, sincronizando ambas inmediatamente antes de ejecutar el UPDATE protegido (después de la autorización), delegando al repositorio real y exigiendo un éxito y un 409 `LAST_ADMIN`. Mantener la aserción de un admin activo.
- Impacto: mejora de cobertura, sin defecto funcional observado. El predicado SQL actual sí comprueba el estado vigente en la misma sentencia que modifica la fila.

## Veredicto
**aprobado**. Sin hallazgos bloqueantes; H1 es una mejora menor de cobertura. CA-10 verificado mediante las pruebas y la inspección del flujo instalado de Better Auth.

## Avance — 2026-11-28 12:10 CST (America/Mexico_City)
- Seis endpoints con `requireRole(admin)`, entradas Zod estrictas y matriz anónimo/editor/admin (más admin sin 2FA).
- DTO por lista explícita, operaciones de credenciales y sesiones por API interna; auditoría esperada presente.
- Pendiente inspección detallada del guard SQL y pruebas generales.

## Revisión de concurrencia — 2026-11-28 12:11 CST (America/Mexico_City)
- Inspeccionado Better Auth instalado: `setRole` usa `internalAdapter.updateUser` → `updateWithHooks` → `adapter.update`; `banUser` hace lo mismo y después elimina sesiones.
- La sustitución del adaptador se limita a una instancia creada para esa operación; el UPDATE final de users usa un predicado SQL que permite reducir admins activos solo si quedan más de uno. La lectura previa no es su única defensa.
- Las pruebas de carrera pasaron, pero aceptan también FORBIDDEN/UNAUTHENTICATED y llaman servicios directamente con un actor sin 2FA; no aíslan la garantía de 409 LAST_ADMIN en dos peticiones HTTP autorizadas. Se registrará como observación menor de cobertura.
- Suite completa verde; lint verde, typecheck en ejecución.

## Cierre — 2026-11-28 12:12 CST (America/Mexico_City)
- Revisado `9f073d1..4167b19`: solo seis archivos de implementación/documentación/pruebas y checkpoint del implementer, todos autorizados.
- Seis rutas encadenadas y solo admin; Zod en params/query/body aplicables; capas correctas, sin repositorios ajenos, sin `any` ni cambios en auth.
- Crear/reset usan temporal ≥12 y gate; reset y bloqueo revocan sesiones; desbloqueo permite login; cuenta propia devuelve 403. DTO por lista permitida y fechas ISO.
- Bitácora de las cinco acciones, actor y `metadata.change = "password_reset"` comprobados. Sin credenciales en metadata; el módulo no añade logs y la factory deshabilita el logger de la librería. No se añadió una prueba dinámica específica de logs de users; verificación de ese punto por inspección y pruebas existentes.
- Defensa SQL revisada contra la versión instalada Better Auth 1.7.28; depende del flujo `$context.adapter.update`, por lo que conviene conservar y reforzar las pruebas al actualizar esa dependencia.
- Instalación, 17 pruebas users, 111 pruebas servidor, lint y typecheck: verde. Aviso preexistente del pool de Vitest sobre su cambio de nombre, sin fallo.
- Commits existentes: autor y committer Draggodeidad <antonioimanol7@gmail.com>, Conventional Commits, sin Co-authored-by. Sin commits ni push del reviewer, sin servidor dev ni subagentes.
- Único cambio local: este checkpoint. Sin bloqueos.
