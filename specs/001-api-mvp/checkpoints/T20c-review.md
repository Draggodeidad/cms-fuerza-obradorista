# T20c — Checkpoint de reviewer

- Fecha: 2026-11-28 18:18 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T20c
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t20c-albums-audit`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T20c`
- Commit base: `fdfe03a`
- Último commit: `9acee8a`
- Terminal Herdr: `t4b` · Sesión Codex: `01a224a8-d58b-79b3-a411-02038f44bed2` (Concord `codex:694e95cc`)

## Avance
- [x] Encargo, AGENTS, skills SDD/fechas, referencia reviewer, constitución, flujo SDD e índice ADR leídos.
- [x] Worktree/rama correctos, árbol inicial limpio; Concord registrado y solapes de directorio resueltos (archivos distintos).
- [x] Inventario del diff y commits: cinco archivos dentro del alcance; identidad del usuario y Conventional Commits sin coautoría.
- [x] Revisados CA-19, diseño T20, tarjeta, ADR aplicables y código/tests del diff. Guardas y posición RETURNING correctas; sin hallazgos confirmados.
- [x] Instalación congelada y las cuatro verificaciones requeridas en verde.
- [x] Veredicto aprobado y aviso enviado al coordinador mediante `hc send t1y`.

## Archivos pendientes (sin commit)
- `specs/001-api-mvp/checkpoints/T20c-review.md`: único archivo autorizado del reviewer.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pnpm lint && pnpm typecheck` | Verde: arquitectura, ESLint, Prettier, TypeScript y Svelte (0 errores/advertencias) | 18:18 CST |
| `pnpm --filter @fo/server test` | Verde: 24 archivos, 1054/1054 pruebas | 18:18 CST |
| `git diff --check fdfe03a..HEAD` | Verde | 18:17 CST |
| `pnpm install --frozen-lockfile` | Verde, lockfile intacto | 18:16 CST |
| `pnpm --filter @fo/server test -- albums` | Verde: 59/59 (21 regresiones + 38 nuevas) | 18:17 CST |
| `pnpm --filter @fo/server test -- audit-atomic/albums` | Verde: 38/38 | 18:17 CST |
| `pwd`, `git rev-parse --abbrev-ref HEAD`, `git status --short` | Worktree/rama coinciden; árbol inicial limpio | 18:16 CST |

## Hallazgos
Ningún hallazgo bloqueante ni menor confirmado en `fdfe03a..9acee8a`.

## Veredicto
**aprobado**. Cumple T20c y CA-19 para álbumes.

## Evidencia de revisión

- Las ocho acciones componen una mutación lógica por batch con `auditInsert(..., { onlyIfChanged: true })` adyacente a la escritura decisiva. El helper `audit` es síncrono y no usa `record` ni `waitUntil`. Crear conserva el reintento de slug generado: un batch por intento, sin auditoría del intento fallido.
- `albums/repository.ts:104`: las fotos comprueban ID y versión anterior; INSERT usa SELECT con esa misma guarda, y UPDATE/DELETE usan EXISTS. `:170` añade el UPDATE CAS del álbum al final. En el batch atómico no se intercala otro escritor; con versión vencida, todas las sentencias de fotos y el UPDATE final afectan cero filas. Si falla una sentencia, se revierte el batch. No se encontró camino de escritor perdedor con fotos modificadas sin auditoría.
- `albums/service.ts:115`: añade auditoría justo después del UPDATE del álbum y lee `results[statements.length - 1]` (`:116`), que es el RETURNING del álbum, anterior al resultado de auditoría. También funciona con orden vacío (UPDATE + auditoría).
- `albums/service.ts:263`: transición inválida en la lectura inicial → `INVALID_TRANSITION`. La guarda SQL incluye ID, versión y estado origen (`repository.ts:85`, `service.ts:308`); si pierde tras validar → RETURNING vacío y `EDIT_CONFLICT` (`service.ts:320`), sin evento. Se conserva la versión monótona.
- `test/albums/albums.test.ts:540`: la regresión directa ejecuta solo los builders de `repository.mutatePhotos`, sin añadir auditoría; por eso su último resultado (`statements.length - 1`) sí es el del álbum. Sustituir null del contrato previo por RETURNING vacío sigue el contrato nuevo. Conserva todas las aserciones de portada, fotos, pie y orden (`:543`); no se relajó la regresión.
- `test/audit-atomic/albums.test.ts:343`: 12 variantes cubren las ocho funciones, las cuatro transiciones y orden vacío, con petición HTTP real, actor permitido, trigger que aborta audit y comparación completa de álbumes/fotos/medios/audit. Sesiones y fixtures previos al trigger; eliminación en `finally` (`:356`). El éxito comprueba todos los campos de audit, incluida acción/entidad (`:402`). Carreras después de validación (`:430`), DELETE ya borrado, guarda de estado sin cambiar versión (`:467`) y colisiones de slug explícito/generado (`:489`, `:508`) verificadas.
- Alcance: solo los cinco archivos autorizados del implementer. Capas correctas; auditoría y lectura de medios vía servicios; ningún repository ajeno importado. No se crean endpoints; rutas existentes mantienen Zod y `requireRole` por endpoint. Regresiones de permisos de los 13 endpoints y matriz transversal en verde en la suite completa.
- TypeScript estricto y sin `any` añadido ni casts de resultados; solo `as const` para conservar tipos. Sin secretos detectados en el diff. Los tres commits conservan autor y committer `Draggodeidad <antonioimanol7@gmail.com>`, Conventional Commits y sin `Co-authored-by`. Reviewer no crea commits ni modifica código.
- ADR aplicables revisados: 0003, 0007, 0008, 0014, 0016, 0022, 0023, 0024 y 0028. Verificación de D1 en Miniflare; no se ejecutó D1 remoto ni servidor dev.

## Bloqueo
ninguno

## Siguiente acción
Coordinador: verificar este checkpoint y el diff `fdfe03a..9acee8a`; continuar con integración y validación SDD.
