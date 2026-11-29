# T20d — Checkpoint de reviewer (r1)

- Fecha: 2026-11-28 18:29 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T20d (re-revisión r1)
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t20d-media-audit`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T20d`
- Commit base: `23aa88e`
- Último commit: `5f0a542`
- Terminal Herdr: `t4f` · Sesión Codex: `01a224b2-4729-75d3-8825-c44766fc49c9` · Concord: `codex:4497d6ba`

## Avance
- [x] Encargo, AGENTS.md, constitución, flujo SDD, índice ADR y referencia reviewer leídos; worktree y rama verificados.
- [x] Concord registrado sin solapamientos; alcance de edición limitado a este checkpoint.
- [x] Revisar `23aa88e..HEAD` y confirmar H1/H2, arquitectura y alcance.
- [x] Ejecutar pruebas solicitadas y emitir veredicto.

## Archivos pendientes (sin commit)
- `specs/001-api-mvp/checkpoints/T20d-review.md`: preexistente sin seguimiento; solo lectura, no modificar.
- `specs/001-api-mvp/checkpoints/T20d-review-r1.md`: checkpoint de esta revisión; sin commit por instrucción.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd; git rev-parse --abbrev-ref HEAD` | Coinciden con el encargo | 18:26 CST |
| `git diff --check 23aa88e..HEAD` | Verde | 18:27 CST |
| `pnpm --filter @fo/server test -- audit-atomic/media` | Verde: 17/17 pruebas, 1 archivo | 18:27 CST |
| `rg -n 'console\.' packages/server/src` | Solo `http/logger.ts:10,27` | 18:27 CST |
| `pnpm --filter @fo/server test -- media` | Verde: 56/56 pruebas, 2 archivos | 18:27 CST |
| `pnpm --filter @fo/server test -- core` | Verde: 16/16 pruebas, 3 archivos; incluye CA-5 y excepciones sin secretos | 18:28 CST |
| `pnpm lint && pnpm typecheck` | Verde: arquitectura, ESLint, formato y TypeScript; Svelte 0 errores/advertencias | 18:28 CST |
| `pnpm --filter @fo/server test` | Verde: 1033/1033 pruebas, 24 archivos; incluye hardening/logs (CA-18) | 18:28 CST |
| `git diff --exit-code; git status --short; git rev-parse --short HEAD` | Sin cambios rastreados; solo checkpoints review preexistente y review-r1 sin seguimiento; HEAD sigue `5f0a542` | 18:29 CST |
| `hc send t1y "T20d reviewer r1 aprobado: specs/001-api-mvp/checkpoints/T20d-review-r1.md"` | Enviado: salida 0, `started: true` | 18:29 CST |

## Avance de regresiones
- Regresiones media verdes, incluidos roles, validación y MEDIA_IN_USE.
- `pnpm lint && pnpm typecheck` y core verdes. CA-5 conserva log por petición sin cuerpos, cookies, autorización, query ni detalles de excepciones. Suite completa también verde, incluida CA-18 hardening/logs.

## Avance 18:27 CST
- H1: barrera de lectura en `test/audit-atomic/media.test.ts:239` obtiene la fila vieja, espera DELETE del admin y devuelve esa lectura al PATCH HTTP. Exige 409 EDIT_CONFLICT, D1/R2 vacíos y exactamente el evento DELETE completo del ganador. Docs explican 404 antes de leer frente a 409 tras lectura válida.
- H2: `http/logger.ts:4` construye JSON únicamente con event/entityId/requestId/error.code. No recibe ni serializa errores R2. Pruebas con/sin requestId preservan error original; prueba HTTP compara el requestId con la cabecera de respuesta y exige payload exacto y snapshot D1 intacto.
- Arquitectura: el helper es transversal, no una ruta de dominio. El servicio ya importa `http/errors`; `check-architecture.mjs` clasifica capas dentro de `modules/` y prohíbe service→routes, repository→service/routes y repositories ajenos. `http/logger` no tiene imports de dominio ni estado mutable; Deps entra por parámetro. Compatible con ADR-0003/0027 y constitución II.3/II.4.
- Alcance: siete archivos permitidos (incluido checkpoint implementer); env.ts añade solo `requestId?: string` y dependencies.ts solo lo rellena desde el contexto, después del middleware requestId. Pruebas originales media/core/hardening intactas. Ambos commits conservan identidad del usuario, sin coautorías.

## Hallazgos
Sin hallazgos nuevos, bloqueantes ni menores. Los dos hallazgos anteriores quedan resueltos:

- **H1 resuelto:** `packages/server/test/audit-atomic/media.test.ts:239` reproduce de forma permanente el DELETE ganador tras la lectura del PATCH; 409 EDIT_CONFLICT y un único evento DELETE. `docs/api/media.md:129` documenta 404/409.
- **H2 resuelto:** `packages/server/src/http/logger.ts:4` centraliza la emisión saneada; `env.ts:19` añade el único campo opcional; `http/dependencies.ts:19` lo rellena. `test/audit-atomic/media.test.ts:341` cubre presencia/ausencia de requestId y conservación del error original, y `:384` correlaciona HTTP/log. El checker de arquitectura y las pruebas sin secretos de CA-5/CA-18 pasan. No se serializan los errores R2.

## Veredicto
**aprobado**. Revisado exclusivamente `23aa88e..5f0a542` (commits `ad0f11b` y `5f0a542`). H1/H2 resueltos, sin regresiones detectadas ni cambios fuera del alcance ampliado. Se conservan los límites D1/R2 ya documentados.

## Cierre 18:29 CST
- Todas las pruebas del encargo verdes; sin bloqueos.
- Coordinador `t1y` notificado por `hc send` con el mensaje exigido; envío confirmado.

## Bloqueo
ninguno

## Siguiente acción
Coordinador: comprobar este checkpoint y continuar la integración de T20d mediante el flujo SDD. El reviewer no creó commits, push, servidores dev ni subagentes; solo escribió este archivo y conservó `T20d-review.md`.
