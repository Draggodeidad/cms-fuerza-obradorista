# T04 — Checkpoint de reviewer

- Fecha: 2026-11-28 10:49 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T04
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t04-core`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T04`
- Commit base: `5b64a7c9689b921a94913783d9f923e91d694c22`
- Último commit: `b2509548a767f3e098eedc89a7f5e7181606cb0f`
- Terminal Herdr: `t2g` · Sesión Codex: `01a2230b-8ea8-7d13-83f0-8288e60ee752` · Concord `codex:a6b1f260`.

## Avance
- [x] Encargo, AGENTS, skills y referencia reviewer leídos; cwd y rama verificados.
- [x] Concord registrado; solapamientos de directorio resueltos por archivos de checkpoint distintos.
- [x] Instalación congelada al empezar, sin cambios al lockfile.
- [x] Diff e historial revisados: 33 archivos autorizados, tres commits con identidad del usuario y sin coautorías.
- [x] Core y suite raíz verdes; comprobadas cabeceras en dos fallos de dependencias previos a ruta.
- [x] Reproducida fuga de un marcador sintético desde un mensaje de excepción multilínea a error.stack del log; ningún secreto real utilizado.
- [x] Revisión terminada; veredicto `cambios` por un hallazgo bloqueante reproducido también en workerd.
- [x] Coordinador informado mediante `hc send t1y`; entrega confirmada por hc.

## Archivos pendientes (sin commit)
- Solo `specs/001-api-mvp/checkpoints/T04-review.md`; no se crearán commits.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pnpm install --frozen-lockfile` | Verde | 10:45 CST |
| `pnpm --filter @fo/server test -- core` | Verde, 14/14 | 10:45 CST |
| `pnpm lint && pnpm typecheck && pnpm test && pnpm build` | Verde; arquitectura/formato; TS/Svelte sin errores ni advertencias; shared 53, db 56, server 17 | 10:45 CST |
| Sonda stdin mediante `pnpm --filter @fo/server exec tsx --input-type=module`: getter DB lanza Error y valor no Error | 2 respuestas 500 con envelope, request-id, no-store, nosniff y DENY; una línea por petición y mensaje interno ausente | 10:46 CST |
| Sonda stdin con excepción multilínea que concatena cabecera sintética en una línea que comienza por `at` | Fuga reproducida en error.stack; cuerpo 500 genérico correcto | 10:46 CST |
| TypeScript compiler-host en memoria: añadir GET al archivo real `modules/users/routes.ts` y acceder a él mediante `hc<AppType>` | Verde, cero diagnósticos; no se modificaron archivos | 10:47 CST |
| Sonda esbuild stdin (`write:false`) + Miniflare del pool instalado, excepción multilínea | workerd confirma fuga en log; HTTP 500 genérico y exactamente una línea de log | 10:49 CST |
| `scripts/sdd/check.sh`; `git diff --check`; `git status --short` | Verde; solo T04-review.md pendiente, HEAD sin cambios | 10:49 CST |

Las sondas se ejecutaron sin escribir código ni fixtures al worktree. El arranque independiente de Miniflare requirió adaptar las opciones a la API 5 instalada (`workers[].config`, manifest en memoria y `type: worker`); los intentos con opciones antiguas fallaron antes de ejecutar la sonda. La versión corregida terminó con exit 0 y se cerró mediante `dispose()`.

## Comprobaciones del encargo
- **Cabeceras y errores:** orden `requestId → logger → secureHeaders → noStore (/api/*) → errorBoundary → dependencies → rutas`. Hono 4.13.23 captura Error dentro de su compose y permite que los middlewares exteriores terminen; errorBoundary normaliza los demás valores. Core cubre 200/201, 204, Response directa, 400, 404 y 500; sonda adicional comprueba fallo en getter DB previo a ruta, como Error y como valor no Error. En ambos: request-id, no-store, nosniff y DENY presentes. Envelope 400 con details (incluido JSON malformado), 404 NOT_FOUND y 500 sin mensaje interno ni traza verificados.
- **Logger y request-id:** prueba existente captura cookie, autorización, cuerpo y query sintéticos, y verifica una línea JSON. Los seis campos exigidos están presentes; solo el manejo de stack tiene el fallo R1. Request-id entrante limitado a 128 caracteres ASCII de conjunto cerrado; los inválidos se sustituyen por UUID v7.
- **Dependencias y capas:** db, media, env, now y ctx por petición; createApp sin argumentos conserva fetch(request, env, ctx). Sin estado mutable de petición en módulos de producción, sin any añadido, sin importaciones de repository entre módulos. Lint incluye el checker de arquitectura.
- **Routers y permisos:** siete módulos, ocho prefijos admin (incluidas categorías) y /media montados con factories encadenadas. Son routers vacíos; no se introduce ningún endpoint admin de producción, por lo que requireRole y matriz de permisos corresponden a T05 y a las tareas de módulos. La sonda del compiler-host confirma propagación desde el router real a AppType sin modificar app.ts; la prueba comprometida tiene la limitación R2.
- **Auditoría y medios:** servicio audit inserta vía su repositorio, conserva user_email tras cambio y borrado del usuario, serializa metadata JSON, usa enums y reloj inyectado. getMediaByIds devuelve MediaItem[], aplica mediaUrl con raíz configurada, fechas ISO, omite ausentes/duplicados y fragmenta consultas de más de 100 IDs. Pruebas D1 reales verdes.
- **Setup:** readD1Migrations lee ../db/migrations y setup aplica applyD1Migrations a D1 del pool. Helpers de petición, deps y fixtures reutilizables. Las pruebas content de T03 no existen en esta rama; no se verificó la integración conjunta, que queda al coordinador.
- **Alcance e historial:** 33 archivos dentro del encargo y sus ampliaciones. En apps/web solo tres raíces MEDIA_BASE_URL y tipos regenerados (literales y hash). Tres commits Conventional Commits en español, autor y committer Draggodeidad <antonioimanol7@gmail.com>, sin Co-authored-by. Sin dependencias ni lockfile alterados, sin secretos reales observados, sin commits/push ni servidores dev durante la revisión.
- **Referencias de plataforma:** revisadas reglas oficiales de [Cloudflare Workers](https://developers.cloudflare.com/workers/best-practices/), esquema local Wrangler y tipos Workers 5.20261128.1; npm confirma que estos tipos coinciden con la versión publicada más reciente. No se propone cambiar configuración ajena al alcance.

## Bloqueo
Ninguno.

## Hallazgos
### R1 — bloqueante — `packages/server/src/http/logger.ts:11`
El filtro de stack elimina solo la primera línea y acepta cualquier línea posterior que empiece por espacios y `at`. Un mensaje de excepción multilínea puede contener exactamente ese prefijo: sus datos se registran como si fueran un frame. Esto invalida la garantía de que los mensajes internos y las credenciales de una excepción de librería no llegan al log (constitución III.3, ADR-0027 y CA-5).

**Reproducción:** en una app de prueba creada con createApp, montar una ruta que lance `new Error('detalle\n    at ' + c.req.header('cookie'))`, enviar una cabecera sintética y capturar console.log. El cuerpo es 500 INTERNAL_ERROR genérico, pero `error.stack` del único registro JSON contiene el valor recibido en la cabecera. Confirmado con tsx/Node y con el mismo código empaquetado en memoria dentro de workerd/Miniflare. La ruta es solo una sonda: los routers admin actuales están vacíos; no se afirma que exista hoy un endpoint productivo que construya esa excepción.

**Corrección sugerida:** no derivar frames confiables de prefijos sobre Error.stack sin separar de forma segura el mensaje completo; usar callsites estructurados confiables del runtime o excluir la traza cuando no pueda garantizarse esa separación. Añadir una regresión con mensaje multilínea que incluya un marcador de entrada y un frame aparente, y comprobar que no aparece en ninguna línea de log. Conservar requestId y código público.

### R2 — menor — `packages/server/test/core/app-type.test.ts:28`
La ruta ficticia se monta en `extended` después de createApp y se consume con `hc<typeof extended>`; no prueba que una ruta añadida al router real aparezca en el AppType exportado. Si app.ts dejara de montar createUsersRoutes, esta prueba seguiría verde. La implementación actual sí propaga los tipos, según la sonda independiente con compiler-host.

**Reproducción:** inspeccionar líneas 23–29: el router es local a la prueba y el cliente usa typeof extended; AppType solo se usa para health en líneas 12–18. **Corrección sugerida:** verificar una ruta añadida al archivo real del módulo mediante un fixture de compilación/host virtual y consumirla con hc<AppType>, incluyendo una comprobación que falle si se elimina su montaje en app.ts.

## Veredicto
`cambios`. Resolver R1 antes de integrar T04. R2 es una mejora menor de cobertura; no se observó un fallo actual en la inferencia de rutas.

## Siguiente acción
Coordinador t1y: verificar R1 en logger.ts:11–15, devolver T04 al implementer para corregir el tratamiento de stack y agregar regresión; después repetir `pnpm --filter @fo/server test -- core` y solicitar nueva revisión. Validar también T03 y T04 juntos al integrar.
