# Encargo T04 — implementer (cambios tras revisión)

- Feature: 001-api-mvp
- ID: T04
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `5b64a7c9689b921a94913783d9f923e91d694c22` (la rama ya tiene `eddc5cc`, `0bad2c6`, `b250954`)
- Rama: `feat/001-t04-core`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T04`
- Documentos (solo lectura): encargo original `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T04-implementer.md` (alcance y criterios vigentes), revisión `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/checkpoints/T04-review-r1.md`, tu checkpoint `specs/001-api-mvp/checkpoints/T04.md`
- Alcance de edición: el mismo del encargo original (en la práctica, `packages/server/src/http/logger.ts`, `packages/server/test/core/**` y tu checkpoint)
- Pruebas esperadas: `pnpm --filter @fo/server test -- core && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T04.md` (actualízalo; añade una sección *Cambios tras revisión*)
- Coordinador: terminal `t1y`

## Tarea

Corrige el hallazgo **R1 (bloqueante, confirmado por el coordinador)** de la revisión:

`packages/server/src/http/logger.ts` filtra `Error.stack` por prefijo (`/^\s+at /`) tras quitar solo la
primera línea. Un mensaje de excepción multilínea que contenga `\n    at <dato>` pasa el filtro y
el dato llega al log (reproducido: `new Error("detalle\n    at cookie=SECRETO123")`). Esto viola
CA-5, constitución III.3 y ADR-0027.

- No registres nada derivado de `Error.stack` que pueda contener el mensaje. Opciones aceptables:
  eliminar la traza del log (deja `requestId`, `error.code` y, si quieres, `error.name` cuando sea
  un nombre de clase conocido), o usar un mecanismo estructurado que no incluya texto del mensaje.
  La opción simple (sin traza) es preferible.
- Añade una prueba de regresión en `packages/server/test/core/`: ruta de prueba que lanza un error
  con mensaje multilínea que incluye un marcador recibido en una cabecera (`cookie` y
  `authorization`) y un frame aparente; comprueba que el marcador **no** aparece en ninguna línea
  de log ni en el cuerpo, y que el cuerpo sigue siendo 500 `INTERNAL_ERROR` genérico.

**R2 (menor): no lo hagas.** El coordinador lo descartó por ahora (los routers están vacíos; T16
recorrerá todas las rutas del `AppType` real).

## Instrucciones adicionales del coordinador
- `pnpm install --frozen-lockfile` al empezar. No edites `package.json`, lockfile ni nada fuera del alcance.
- Checkpoint al iniciar y tras cada avance verificable (rama, último commit, archivos sin commit, pruebas con hora, bloqueo, siguiente acción).
- Commit local acotado (`fix(server): …`), identidad del usuario, sin push y sin `Co-authored-by`. Sin servidores dev.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol. Sin subagentes, sin push.
- Al terminar o bloquearte: `hc send t1y "T04 implementer <estado>: specs/001-api-mvp/checkpoints/T04.md"`.
