# T12 — Checkpoint de reviewer

- Fecha: 2026-11-28 12:15 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T12
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t12-albums`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T12`
- Commit base: `6597e3bc391012496e1a1b69f73dc13ce4373fac`
- Último commit: `f7b8cd552811e9896e9c1bb888507220d871132d`
- Terminal Herdr: `t3c` · Sesión Codex: `01a2235b-7c03-7b91-aafe-ab1818736926` · Concord: `codex:ec303980`

## Avance

- [x] Leídos AGENTS, encargo, skills SDD/fechas, referencia reviewer, constitución y flujo.
- [x] Worktree y rama coinciden; árbol limpio al iniciar. Concord registrado; avisos de solapamiento por directorio sin archivo compartido con esta revisión.
- [x] Leídos hallazgo 1 previo y checkpoint del implementer; alcance de re-revisión `331bc68..HEAD`.
- [x] Revisados diff completo/reciente, contratos y ADR de capas, modelo, roles, HTTP, medios, borrado, auditoría, lectura pública y pruebas.
- [x] Corrección acotada a cinco archivos; commits con identidad del usuario, sin coautoría. Regresiones del límite y lector público pasan.
- [x] Ejecutadas instalación congelada, pruebas, lint/typecheck y sonda anterior.
- [x] Veredicto emitido: aprobado. Concord cerrado y aviso enviado a t1y mediante `hc send` (éxito, `started: true`).

## Archivos pendientes (sin commit)

- `specs/001-api-mvp/checkpoints/T12-review.md`: único archivo editable; checkpoint de revisión.

## Pruebas

| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd`, `git rev-parse --abbrev-ref HEAD`, `git status --short` | Worktree/rama correctos; limpio al iniciar | 12:12 CST |
| `pnpm install --frozen-lockfile` | Verde; dependencias al día, sin cambios | 12:12 CST |
| `pnpm --filter @fo/server test -- albums` | Verde: 21 pruebas, incluye 5 regresiones del hallazgo 1 y matriz de 13 endpoints | 12:13 CST |
| `git diff --check 6597e3b..HEAD` | Verde | 12:13 CST |
| `pnpm --filter @fo/server test` | Verde: 115 pruebas en 9 archivos | 12:13 CST |
| `pnpm lint && pnpm typecheck` | Verde: ESLint, arquitectura, formato, TypeScript y Svelte (0 errores/advertencias) | 12:14 CST |
| `pnpm --filter @fo/server exec tsx --eval ...` (sonda inline, sin archivos) | Verde: slug explícito de 201 rechazado por esquemas create/update/public; lector real devuelve ZodError antes de acceder a BD. Dos títulos de 300 generan slugs distintos de 200 y 200 (`-2`), válidos para admin y público | 12:14 CST |
| `scripts/sdd/check.sh`, `git diff --check`, `git status --short`, `git rev-parse HEAD` | Verde; solo este checkpoint sin commit; HEAD permanece `f7b8cd5` | 12:14 CST |

## Bloqueo

ninguno

## Siguiente acción

Coordinador: verificar este checkpoint e integrar los commits de T12 mediante el procedimiento SDD; ejecutar la validación integrada antes de marcar la tarea como hecha. Aviso de cierre con `hc send t1y "T12 reviewer aprobado: specs/001-api-mvp/checkpoints/T12-review.md"`.

## Hallazgos

Sin hallazgos nuevos. **Hallazgo 1 previo (bloqueante): resuelto.**

- `packages/shared/src/schemas/albums.ts:25`: máximo 200, heredado por PATCH. La regresión HTTP en `packages/server/test/albums/albums.test.ts:226` confirma 400 `VALIDATION_ERROR` para 201 en POST y PATCH, sin mutar el álbum existente ni su bitácora.
- `packages/server/src/modules/albums/service.ts:123` y `:142`: base recortada a 200 sin guiones finales; el sufijo reserva su longitud y vuelve a eliminar guiones al recortar. Regresiones con títulos de 300, diez colisiones (hasta `-10`) y cortes en guiones, todas verdes.
- `packages/server/test/albums/albums.test.ts:276`: álbum de slug explícito de 200 creado y publicado por HTTP con foto/alt; `getAlbumBySlug` real lo devuelve con su foto y fecha de publicación, contra D1 de Miniflare.
- `docs/api/albums.md:100`: contrato actualizado a 1–200; líneas 109–113 documentan truncado, sufijos y 400 de POST/PATCH.

La sonda adicional repite el caso de 201 y dos títulos de 300 con `createAlbum`, esquemas y lector reales, usando BD simulada para el aislamiento; no sustituye la regresión HTTP/D1 ejecutada arriba. La suite de integración confirma el comportamiento con la BD real de pruebas.

## Veredicto

**aprobado** — Re-revisión acotada del hallazgo 1 de `T12-review-r1.md`, sobre `331bc68..f7b8cd5` (`dace247`, `f7b8cd5`). Corrección verificada y todas las pruebas exigidas verdes.

## Comprobaciones generales

- Diff completo `6597e3b..HEAD`: siete archivos, todos de la tarjeta T12 más checkpoint del implementer. Diff reciente: solo `modules/albums/service.ts`, `schemas/albums.ts`, `test/albums/albums.test.ts`, `docs/api/albums.md` y `checkpoints/T12.md`.
- Cuatro commits locales con autor y committer `Draggodeidad <antonioimanol7@gmail.com>`, Conventional Commits en español y sin `Co-authored-by`.
- Capas `routes → service → repository → db`; sin repositorios ajenos. Medios mediante `getMediaByIds`, auditoría mediante `record` esperado en la petición, conforme ADR-0024.
- Zod en params/query/body aplicables; `requireRole` en las 13 rutas. Matriz anónimo/editor/admin/admin sin 2FA verde; borrado definitivo solo admin. `photos/order` precede a `photos/:mediaId`.
- Revisada cobertura CA-14 de CRUD/concurrencia, fotos existentes/orden exacto/pies/quitar, pertenencia y anulación de portada, estados/requisitos de publicación y auditoría; suite verde. Lectura pública sigue sin cambios y sus pruebas pasan.
- TypeScript estricto sin `any`; no se encontraron secretos en el diff ni mensajes de commits. No se leyó `.dev.vars`.
- Este reviewer solo creó su checkpoint; sin cambios de código, commits, push, subagentes ni servidores dev. La revisión no incluye despliegue ni prueba en producción.
