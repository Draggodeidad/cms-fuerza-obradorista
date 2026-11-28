# T14 — Checkpoint de reviewer

- Fecha: 2026-11-28 12:08 CST (America/Mexico_City)
- Inicio: 2026-11-28 12:06 CST (America/Mexico_City), obtenido con `scripts/sdd/now.sh`.
- Feature: 001-api-mvp
- Tarea: T14
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t14-settings`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T14`
- Commit base: `3281efa75f8a2b10a4c7843fb8c743b5d2122b90`
- Último commit revisado: `e755de961742891b5c0740e5160e8a6959e0cdf7`
- Terminal Herdr: `t36` · Sesión Codex: `01a22356-2729-7e92-b444-f20dd16ef4a2`
- Concord: `codex:3a1eb464`, tarea `T14-review`.

## Avance
- [x] Leídos encargo reviewer e implementer, checkpoint implementer, AGENTS.md, skills SDD/fechas, referencia reviewer, constitución, flujo SDD e índice ADR.
- [x] Contrastados spec, plan, tarjeta T14, PROYECTO §3/§10 y contratos HTTP, autenticación y contenido.
- [x] Aplicados ADR-0003, 0008, 0014, 0016, 0018, 0019, 0022, 0024, 0025 y 0028.
- [x] Worktree y rama coinciden; estado inicial limpio. Concord iniciado antes de editar; solapamientos inspeccionados: directorio común, archivos de checkpoint distintos en worktrees distintos.
- [x] Revisados completos los dos commits y el diff `3281efa..HEAD`.
- [x] Ejecutada instalación congelada al empezar, aunque ya había dependencias instaladas.
- [x] Ejecutadas las pruebas del encargo, lint y typecheck; todas verdes.
- [x] Solo se escribe este checkpoint; sin cambios de código, commits, push, subagentes ni servidores dev.

## Alcance e historial
El diff contiene 7 archivos: `modules/settings/{routes,service,repository}.ts`,
`packages/shared/src/schemas/settings.ts`, `packages/server/test/settings/settings.test.ts`,
`docs/api/settings.md` y el checkpoint implementer `T14.md`. Todos están autorizados.
Los commits `b8ef011` y `e755de9` usan Conventional Commits en español, autor y
committer `Draggodeidad <antonioimanol7@gmail.com>`, sin `Co-authored-by`.

## Comprobación de CA-16 y reglas comunes
| Punto | Evidencia revisada | Resultado |
|-------|-------------------|-----------|
| GET/PUT solo admin | `packages/server/src/modules/settings/routes.ts:16` y `:22`; bucle de permisos en `test/settings/settings.test.ts:134` | Ambos declaran `requireRole('admin')`; anon 401, editor 403, admin 200; también admin sin 2FA 403. |
| Validación completa | `packages/shared/src/schemas/settings.ts:40`, contrastado con `database.sql:261` y esquema Drizzle | Todos los campos editables mapeados, grupos/cuerpo estrictos, query vacía estricta, tipos/límites/UUID/fechas/correo/URLs validados. ID, HTML y actor solo servidor. |
| Contenido T03 | `packages/server/src/modules/settings/service.ts:113`, `:129`, `:142`, `:149` | Ambos documentos usan esquema cerrado, `collectMediaIds`, `renderContent` y JSON compacto. Pruebas rechazan HTML cliente/nodos/enlaces inválidos y comprueban escape y fachada. |
| Medios existentes | `packages/server/src/modules/settings/service.ts:107` | Hero/about/OG e imágenes de ambos documentos resueltos por `getMediaByIds`; faltantes 400 sin escritura ni auditoría. |
| CTA seguro | `packages/shared/src/schemas/settings.ts:27`; prueba de URLs en `test/settings/settings.test.ts:286` | HTTPS o ruta con `/`, sin `//`, controles, espacios, barras invertidas ni credenciales. Probados `javascript:`, `//`, `/` seguido de barra invertida y `http://`. |
| Concurrencia atómica | `packages/server/src/modules/settings/repository.ts:25`, `service.ts:105`, `:155`, `:159`; prueba con reloj fijo | WHERE compara id y updatedAt; token avanza al menos 1 ms. Dos escritores con token igual: uno guarda y uno recibe EDIT_CONFLICT, sin sobrescritura ni bitácora del perdedor. |
| DTO agrupado | `packages/server/src/modules/settings/service.ts:44` | Hero/about/contact/privacy/seo; imágenes como MediaItem, fechas ISO UTC; seed con JSON vacío se normaliza al leer sin mutar BD. |
| Bitácora | `packages/server/src/modules/settings/service.ts:160` | Await record en la petición: update/site_settings/1, actor y correo del servidor. Metadata omitida, persistida null; no incluye contenido, credenciales ni tokens. |
| Lectura pública T06 | `packages/server/src/modules/settings/public-repository.ts:7`, `public-service.ts:10` y `:38`; `test/public/reader.test.ts:218` | Mismas columnas de identidad, hero, about, contacto, privacidad, SEO y updatedAt. Lectura pública conserva HTML y proyección de medios sin JSON ni autor. Suite pública verde. |
| Capas y tipos | Imports de los tres archivos settings; lint y typecheck | Rutas → servicio → repository → db; sin imports de repository ajeno; servicios audit/media como APIs permitidas; sin any ni estado mutable de módulo. |
| Documentación | `docs/api/settings.md` | Ambos endpoints, rol, cuerpo/query, DTO de ejemplo, token, reemplazo completo y catálogo de errores coherentes. |

## Archivos pendientes (sin commit)
- `specs/001-api-mvp/checkpoints/T14-review.md`: único archivo nuevo del reviewer, intencionalmente sin commit.

## Pruebas
| Comando | Resultado | Hora local de registro |
|---------|-----------|-----------------------|
| `pwd; git rev-parse --abbrev-ref HEAD; git status --short` | Worktree/rama correctos; limpio antes del checkpoint | 12:06 CST |
| `git diff --stat 3281efa..HEAD; git log --format=fuller 3281efa..HEAD` | Alcance e identidades correctos | 12:06 CST |
| `pnpm install --frozen-lockfile` | Verde, sin cambios al lockfile | 12:06 CST |
| `pnpm --filter @fo/server test -- settings` | Verde, 1 archivo y 12/12 pruebas | 12:07 CST |
| `pnpm --filter @fo/server test` | Verde, 9 archivos y 106/106 pruebas | 12:07 CST |
| `pnpm lint && pnpm typecheck` | Verde: ESLint, arquitectura, Prettier, TypeScript y svelte-check (0 errores/advertencias) | 12:08 CST |
| `git diff --check 3281efa..HEAD; git diff --check` | Verde | 12:08 CST |
| `git status --short` | Únicamente este checkpoint sin seguimiento | 12:08 CST |

Las pruebas emiten el aviso de renombrado de vitest-pool-workers; no afecta el resultado.
La coherencia PUT → lectura pública se comprobó siguiendo columnas y DTOs en el código,
con las suites de settings y lectura pública ejecutadas; no se añadió una prueba combinada
ni se levantó un servidor HTTP de desarrollo, conforme al alcance del reviewer.

## Hallazgos
Ningún hallazgo bloqueante, menor o nota confirmado en el diff revisado.

## Veredicto
**aprobado**. CA-16, matriz de permisos, alcance y verificaciones del encargo satisfechos.

## Bloqueo
ninguno

## Siguiente acción
Coordinador t1y: verificar este checkpoint y los commits `b8ef011`/`e755de9`;
integrar T14 mediante el flujo SDD y ejecutar la validación integrada de la feature.
