# T03 — Checkpoint de reviewer

- Fecha: 2026-11-29 22:59 CST (America/Mexico_City)
- Feature: 003-rendimiento-plan-gratuito
- Tarea: T03 · Rol: reviewer · Estado: hecho
- Rama: feat/003-t03-app-por-isolate
- Worktree: /home/dragodeidad/Documents/fuerza-obradorista.worktrees/003-T03
- Commit base: 0d2e4a71d994437f979ce4df8d9fd981df5b7c9e
- Último commit: ced8ff6c05971492dbf0f3f7f24258a8bdf5e693
- Terminal Herdr: desconocida · Sesión Codex: 01a22ad0-1fcf-7de2-b49a-51bc8c9d3a64

## Avance
- [x] Diff, alcance, commits, spec, plan, constitución y ADR revisados.
- [x] Auditoría de closures de app, HTTP, auth y factories de rutas, y búsqueda de estado en servicios y repositorios. `getAuth` cachea únicamente en deps creado por petición; Maps y Sets encontrados se crean dentro de funciones. Las rutas y middleware capturan configuración fija, no deps o usuario. Hook crea ctx por llamada; createApp conserva factory independiente y pruebas existentes la usan.
- [x] Hono 4.13.23: `hono-base.js` crea Context por dispatch y `compose.js` crea índice por invocación. El router activo es TrieRouter; ver hallazgo 1. No se observó cruce de respuestas; el match es síncrono y devuelve objetos de parámetros separados.
- [x] Commits Conventional en español, autor y committer Draggodeidad <antonioimanol7@gmail.com>, sin Co-authored-by; archivos dentro del encargo.

## Hallazgos

1. **Bloqueante — `packages/server/src/app.ts:53`**: la app compartida conserva datos de petición en el router activo. Reproducción: `pnpm exec tsx -e "import {createApp} from './packages/server/src/app.ts'; const a=createApp(); a.router.match('GET','/media/example.webp'); console.log(a.router.name)"` imprime `SmartRouter + TrieRouter`. En `packages/server/node_modules/hono/dist/router/trie-router/node.js:39` y líneas 44–48 se asignan los parámetros del path al `handlerSet.params` persistente de cada nodo; `:69`, `:82` y `:110` también escriben `#params` en nodos. Tras el match quedan referenciados por el router compartido, no son solo compilación/configuración. Contradice II.4 y ADR-0035, que prohíben conservar cualquier dato de petición. No se ha demostrado lectura cruzada entre respuestas. Corrección sugerida: usar o implementar un router compatible que no retenga parámetros en estructuras compartidas, y añadir prueba de regresión que verifique la propiedad y el aislamiento concurrente; coordinar si la solución requiere decisión arquitectónica o cambio de dependencia.

2. **Bloqueante — `packages/server/test/core/app-isolation.test.ts:63`**: la prueba con entornos y actores distintos llama directamente a `app.fetch`; el test real del bundle (`scripts/deploy-http.test.mjs:307`) solo prueba health/media y IDs, con un solo entorno y sin usuarios. El test del hook con `ctx` fresco (`scripts/deploy-http.test.mjs:123`) sustituye `getApp` por un stub. Reproducción: inspeccionar ambos tests; ninguno ejecuta aislamiento de env/deps/usuario por el hook real como exige la verificación de ADR-0035 y el plan CA-1. Corrección sugerida: ejercitar el hook real con la misma instancia, entornos/bindings distinguibles y peticiones secuenciales y concurrentes de actores distintos, comprobando aislamiento de usuario, deps e IDs.

## Veredicto
**cambios**. No se afirma fuga de respuestas ni fallo de permisos observado; los dos bloqueantes son retención de parámetros y falta de la verificación exigida en el camino del hook.

## Archivos pendientes (sin commit)
- `specs/003-rendimiento-plan-gratuito/checkpoints/T03-review.md`: revisión terminada, sin commit por instrucciones.

## Pruebas
- `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test`: correcto; suite servidor 1195 correctas, 1 omitida; pruebas de despliegue 117 correctas.
- `pnpm --filter @fo/server test -- test/core/app-isolation.test.ts`: correcto en tres ejecuciones independientes.
- `git diff --check 0d2e4a71d994437f979ce4df8d9fd981df5b7c9e..HEAD`: correcto.
- Inspección de Hono y comando local de selección de router: TrieRouter confirmado.

## Bloqueo
ninguno para esta revisión; cambios requeridos para aceptar T03.

## Siguiente acción
Coordinador: verificar hallazgos y encargar correcciones de T03; después repetir la revisión y pruebas.
