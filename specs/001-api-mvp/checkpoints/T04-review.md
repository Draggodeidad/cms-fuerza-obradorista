# T04 — Checkpoint de reviewer

- Fecha: 2026-11-28 10:56 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T04
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t04-core`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T04`
- Commit base: `5b64a7c9689b921a94913783d9f923e91d694c22`
- Último commit: `34d5eabf549cc57dfc73c5e63028c13bbbbaf212`
- Terminal Herdr: `t2j` · Sesión Codex: `01a22313-960b-7ed3-8406-931319cf3948` · Concord: `codex:2e9c882f`.

## Avance
- [x] Checkpoint iniciado a las 10:53 CST y actualizado tras instalación, pruebas y revisión.
- [x] Encargo, AGENTS, referencia reviewer, constitución, flujo SDD, spec, plan, tarjeta T04, encargo/checkpoint implementer y primera revisión leídos; cwd y rama verificados.
- [x] ADR-0003, 0014, 0016, 0024, 0027 y 0028 consultados; solo lectura.
- [x] Concord registrado; solapamientos T00/T07 resueltos por archivos de checkpoint distintos.
- [x] Diff acotado `b250954..HEAD` revisado; historial completo `5b64a7c..HEAD` y alcance comprobados.
- [x] Instalación congelada, core 16/16, lint y typecheck verdes.
- [x] Sonda independiente reproduce el caso de R1 y confirma ausencia de fuga; comparación con logger anterior confirma que las regresiones detectan el fallo.
- [x] Revisión terminada con veredicto `aprobado`; R2 excluido por instrucción del coordinador.
- [x] Coordinador informado mediante `hc send t1y "T04 reviewer aprobado: specs/001-api-mvp/checkpoints/T04-review.md"`; hc confirmó el envío (started: true).

## Archivos pendientes (sin commit)
- Solo `specs/001-api-mvp/checkpoints/T04-review.md`. Árbol limpio al iniciar; ningún cambio de código, commit, push, subagente ni servidor dev durante esta revisión.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd`; `git rev-parse --abbrev-ref HEAD`; `git status --short` | Coinciden con encargo; árbol limpio | 10:53 CST |
| `pnpm install --frozen-lockfile` | Verde; dependencias y lockfile sin cambios | 10:54 CST |
| `pnpm --filter @fo/server test -- core` | Verde: 16/16 en workerd, incluidas ambas regresiones multilínea | 10:54–10:55 CST |
| `pnpm lint && pnpm typecheck` | Verde: ESLint, arquitectura y formato; TypeScript estricto; Svelte 0 errores/advertencias | 10:55 CST |
| Sonda stdin con `pnpm --filter @fo/server exec tsx --input-type=module`, esbuild `write:false`, createApp real y Error multilínea | Verde: HEAD no filtra el marcador en ninguna línea de consola ni en el cuerpo, para ambas cabeceras; logger de b250954 sustituido solo en memoria sí lo filtra en ambos casos | 10:55 CST |
| `scripts/sdd/check.sh`; `git diff --check`; `git status --short` | Verde; solo este checkpoint pendiente | 10:56 CST |
| `git log 5b64a7c..HEAD`; `git diff --name-only 5b64a7c..HEAD`; `git diff --stat b250954..HEAD` | Cinco commits con identidad del usuario, sin coautorías; alcance conforme | 10:54 CST |

La primera invocación de la sonda falló antes de ejecutarse por resolución ESM de esbuild; se corrigió usando createRequire. La invocación corregida terminó con exit 0. No se escribieron bundles, fixtures ni código al disco. Esta comparación independiente corrió en Node; las regresiones comprometidas corrieron en workerd. No se volvió a ejecutar la suite completa ni la integración T03/T04, ajenas a esta re-revisión acotada.

## Comprobaciones del encargo
- **R1 corregido:** `packages/server/src/http/logger.ts:6–25` ya no accede al stack, mensaje, causa ni otras propiedades textuales del error. Solo consulta su presencia para añadir el código fijo en errores 5xx. Se conserva una línea JSON con requestId, method, path, status, durationMs y userId.
- **Sonda independiente:** crear una ruta de prueba con `throw new Error('detalle\n    at ' + c.req.header(header))`; repetir con cookie y authorization, capturando log/error/warn/info/debug. En HEAD: 500 genérico, exactamente una llamada a console.log, ningún marcador ni mensaje privado en consola, ningún marcador en el cuerpo. Los seis campos obligatorios tienen los valores y tipos esperados; error es exactamente `{ code: 'INTERNAL_ERROR' }` y requestId coincide con la cabecera de respuesta.
- **Regresión efectiva:** `packages/server/test/core/http.test.ts:146–178` parametriza ambas cabeceras, inspecciona todas las llamadas capturadas y el cuerpo, verifica 500, envelope y cabeceras. La sonda con la misma forma de excepción, cargando exclusivamente el logger de b250954 en memoria, reproduce el marcador en el log para ambas cabeceras: la aserción nueva de ausencia de marcador falla con ese logger. La suite comprometida actual pasa 16/16.
- **Alcance:** los dos commits de R1 (`7dfe96d`, `34d5eab`) cambian solo logger.ts, test/core/http.test.ts y checkpoints/T04.md. Los 33 archivos acumulados desde la base encajan en el encargo original y las ampliaciones explícitas; apps/web solo contiene el cambio de raíces MEDIA_BASE_URL y sus tipos regenerados. Ninguna dependencia ni lockfile cambió.
- **Capas, entradas y permisos:** checker de arquitectura verde; servicios audit/media solo importan su propio repository, dependencias por petición, sin any de TypeScript añadido. validator envuelve Zod para JSON/params/query. R1 no añade entradas ni endpoints productivos; los routers admin siguen vacíos. requireRole y pruebas sin sesión/editor/admin corresponden a T05 y a los endpoints futuros de cada módulo, sin nueva obligación de permisos en esta corrección.
- **Seguridad y documentación:** no se observaron secretos reales en el diff, historial o checkpoints; solo datos sintéticos explícitos de prueba. El registro con código fijo sigue el encargo específico de esta ronda y elimina la fuente de fuga conforme a constitución III.3. La traza descrita en ADR-0027 queda omitida por esta corrección explícitamente solicitada. No se modificaron ADR ni documentos del coordinador.
- **Git:** los cinco commits son Conventional Commits en español, con autor y committer Draggodeidad <antonioimanol7@gmail.com>, sin Co-authored-by. No se crearon commits durante la revisión.

## Bloqueo
Ninguno.

## Hallazgos
Sin hallazgos nuevos. R1 resuelto y verificado de forma independiente. R2 no se cuenta ni se reabre: descartado por el coordinador según el encargo.

## Veredicto
`aprobado` para la re-revisión acotada de R1 en `b250954..34d5eab`.

## Siguiente acción
Coordinador t1y: verificar este checkpoint e integrar T04 según §7 del flujo SDD; validar junto con T03 y ejecutar la suite integrada antes de marcar T04 hecha.
