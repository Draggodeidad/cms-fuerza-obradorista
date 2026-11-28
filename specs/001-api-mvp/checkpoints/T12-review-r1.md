# T12 — Checkpoint de reviewer

- Fecha: 2026-11-28 12:05 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T12
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t12-albums`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T12`
- Commit base: `6597e3bc391012496e1a1b69f73dc13ce4373fac`
- Último commit: `331bc685eb9a4d91ea2302f23c494c79bcc6211c`
- Terminal Herdr: `t34` · Sesión Codex: `01a22352-f3d4-7a43-96e8-852c48a128ca` · Concord: `codex:d6df01e1`

## Avance

- [x] Encargo, AGENTS, skill SDD, referencia reviewer, constitución y flujo leídos.
- [x] Worktree y rama coinciden; estado inicial limpio. Concord registrado; solapamientos de directorio resueltos por archivo exclusivo.
- [x] Diff limitado a 7 archivos autorizados; 2 commits Conventional Commits con autor y committer del usuario, sin coautoría.
- [x] Revisados rutas/roles, esquemas, repositorio, servicio, 16 pruebas, documentación y lectura pública.
- [x] Revisar diff, contratos, ADR y cobertura CA-14.
- [x] Ejecutar instalación congelada, pruebas, lint y typecheck.
- [x] Cerrar hallazgos/veredicto; aviso a t1y al finalizar.

## Archivos pendientes (sin commit)

- `specs/001-api-mvp/checkpoints/T12-review.md`: checkpoint de revisión; único archivo autorizado.

## Pruebas

| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd`, `git rev-parse --abbrev-ref HEAD`, `git status --short` | Worktree y rama esperados; limpio al iniciar | 12:03 CST |
| `pnpm install --frozen-lockfile` | Verde, sin cambios | 12:03 CST |
| `pnpm --filter @fo/server test -- albums` | Verde: 1 archivo, 16 pruebas; matriz de 13 rutas | 12:03 CST |
| `git diff --check 6597e3b..HEAD` | Verde | 12:04 CST |
| `pnpm --filter @fo/server test` | Verde: 9 archivos, 110 pruebas (incluye lectura pública) | 12:04 CST |
| `pnpm lint && pnpm typecheck` | Verde: arquitectura, formato, TypeScript y Svelte; 0 errores/advertencias Svelte | 12:04 CST |
| `pnpm --filter @fo/server exec tsx --eval ...` (sin archivos; servicio real con BD simulada + esquemas y lector público reales) | Reproduce slugs generados de 300 y 302 caracteres; el segundo no pasa el esquema admin. Slug explícito de 201 aceptado por admin, rechazado por lector público con `ZodError` antes de tocar BD | 12:04 CST |
| `scripts/sdd/check.sh`, `git diff --check`, `git status --short`, `git rev-parse HEAD` | Verde; solo este checkpoint sin commit; HEAD permanece `331bc68` | 12:05 CST |

## Bloqueo

ninguno

## Siguiente acción

Coordinador: verificar el hallazgo de slugs y pedir al implementer la corrección en `schemas/albums.ts`, `modules/albums/service.ts`, `test/albums/**` y `docs/api/albums.md`; repetir las pruebas del encargo y despachar nueva revisión. No integrar T12 antes de resolverlo.

## Hallazgos

1. **bloqueante — Slugs incompatibles con la lectura pública y sin espacio para sufijos.** Ubicaciones: `packages/shared/src/schemas/albums.ts:25`, `packages/server/src/modules/albums/service.ts:123` (especialmente línea 126). Admin acepta slugs explícitos de hasta 300 y genera `slugify(title)` sin truncar; T06 valida `publicSlugSchema.max(200)` en `packages/shared/src/schemas/public.ts:9` antes de buscar el álbum. Por tanto, un álbum creado/publicado con slug de 201–300 caracteres no puede abrirse con `getAlbumBySlug`. Además, repetir un título ASCII de 300 caracteres genera un segundo slug de 302 (`<base>-2`), inválido incluso para el propio esquema admin. **Reproducción:** crear con `{ slug: 'b'.repeat(201) }`, agregar una foto con alt y publicar; llamar a `getAlbumBySlug(deps, slug)` lanza `ZodError`. Crear dos álbumes con `{ title: 'a'.repeat(300) }` devuelve slugs de longitudes 300 y 302. Se verificaron los esquemas/lector reales y `createAlbum` real con BD simulada en un script inline; no se añadió prueba ni se levantó servidor. **Corrección sugerida:** alinear el máximo de slugs explícitos y generados con los 200 caracteres de T06, truncar la base reservando espacio según la longitud del sufijo, quitar guiones finales al truncar y cubrir límites, colisiones y publicación→lectura pública. Ajustar la documentación admin (actualmente anuncia 300). Todo cabe en el alcance T12 sin editar T06.

## Veredicto

**cambios** — Un hallazgo bloqueante confirmado. Las verificaciones pedidas pasan, pero no cubren los límites de slug ni el enlace entre alta admin y lectura pública.

## Comprobaciones restantes

- 13 rutas con `requireRole` correcto; matriz anónimo/editor/admin y admin sin 2FA verde. `photos/order` precede a `photos/:mediaId` y se prueba por HTTP con éxito.
- `PATCH /:id` rechaza token ausente/viejo y usa condición atómica sobre `updatedAt`; una sola escritura concurrente gana incluso con reloj fijo.
- Agregar una foto ya presente devuelve 400 `VALIDATION_ERROR` sin alterar álbum/bitácora; faltantes, duplicados y reordenamientos incompletos/ajenos también se rechazan. Agregado al final, pie, portada perteneciente al álbum, anulación de portada al quitar y conservación del medio verificados.
- Matriz de estados completa, requisitos de foto/alt y conservación de primera publicación probados. Auditoría de todas las mutaciones, incluidos restaurar con `update`/`metadata.transition = "restore"` y borrar, verificada.
- Lectura pública filtra publicados y ordena por `sortOrder`; suite T06 verde. La incompatibilidad del límite de slug se recoge en el hallazgo.
- Capas correctas, sin repositorios ajenos ni `any`; el repositorio solo consulta/muta tablas del propio módulo. Medios mediante `getMediaByIds`; auditoría mediante `record`, esperada en la misma petición conforme ADR-0024.
- Sin cambios de código, commits, push, servidores dev ni archivos fuera del alcance. No se encontraron secretos en el diff. La reproducción adicional usa BD simulada y valida el fallo de Zod del lector antes de acceder a BD; no se ejecutó un flujo HTTP adicional de publicación con slug largo.
