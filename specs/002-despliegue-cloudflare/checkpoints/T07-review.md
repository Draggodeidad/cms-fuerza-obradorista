# T07 — Checkpoint de reviewer

- Fecha: 2026-11-29 11:51 CST (America/Mexico_City)
- Feature: 002-despliegue-cloudflare
- Tarea: T07
- Rol: reviewer
- Estado: en-curso
- Rama: `feat/002-t07-guias`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T07`
- Commit base: `49780cb827a8558fe76f2aedaab3d8ee1cdb327d`
- Último commit: `87a186978a6632a01f78b2d1c2e706827896019f`
- Terminal Herdr: desconocida · Sesión Codex: desconocida

## Avance
- [x] Instrucciones, rama y worktree verificados; alcance registrado en Concord sin traslapes.
- [ ] Revisar diff, criterios y comandos; ejecutar pruebas.

## Archivos pendientes (sin commit)
- Este checkpoint, en curso.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|

## Hallazgos
Pendiente.

## Veredicto
Pendiente.

## Bloqueo
Ninguno.

## Siguiente acción
Revisar el diff y los documentos del encargo.

## Avance de revisión
- 2026-11-29 11:51 CST (America/Mexico_City): diff y alcance verificados; instalación y lint correctos. Revisión de comandos y workflows en curso.

## Resultados de la revisión

- `pnpm install --frozen-lockfile && pnpm lint`: correcto; instalación, arquitectura y formato en verde, 11:51 CST.
- Ayudas de Wrangler 4.169.0: `login`, `d1 create`, `r2 bucket create`, `d1 info`, `secret put`, `versions list`, `rollback`, `d1 time-travel info/restore`, `d1 execute` y `d1 migrations list`: todas terminaron correctamente. Se contrastaron opciones y código instalado; no se accedió a Cloudflare ni GitHub.
- Scripts, variables, workflows y ADR 0032–0034 contrastados. El schedule depende de `BACKUP_PRODUCTION_ENABLED`; el dispatch manual de producción requiere `PRODUCTION_READY`, y `production_not_ready` falla si falta. No se ejecutaron operaciones remotas ni descifrado real.

## Hallazgos finales

1. **Bloqueante — `docs/operacion/restauracion.md:37`.** `migrations list` falla para la D1 recién creada porque `--no-update-config` deja su nombre fuera de `wrangler.jsonc`. Para comprobarlo sin tocar la cuenta, revisar en Wrangler 4.169.0 `getDatabaseInfoFromConfig` y el handler de `d1 migrations list`: con `--remote` rechaza una D1 ausente de la configuración antes de resolver migraciones. En cambio `d1 execute --remote` sí busca el nombre en la API. Corregir usando una configuración temporal fuera del repo que incluya el nombre, ID y `migrations_dir` real, o verificar la tabla restaurada por SQL sin afirmar que ese comando lista migraciones; si se usa `migrations list`, indicar el directorio correcto.
2. **Bloqueante — `docs/operacion/restauracion.md:15` y `:21`.** El procedimiento guarda B0 en `previous_bookmark` antes de restaurar y luego deshace con ese valor, aunque Wrangler devuelve específicamente `previous_bookmark` al completar la restauración. La guía no indica asignar la salida devuelta a la variable usada para deshacer; B0 puede preceder cambios ocurridos entre su captura y la restauración y no garantiza recuperar el estado inmediato anterior. Comprobar el handler `d1 time-travel restore` de Wrangler, que imprime `result.previous_bookmark`. Indicar que se capture ese valor devuelto y se use para deshacer, conservando B0 como evidencia separada.
3. **Bloqueante — `docs/operacion/preparacion.md:18`.** Antes de T10, `DB --env staging` apunta al ID de relleno terminado en 2, no a la D1 creada en E1; `--no-update-config` no lo actualiza. Por tanto `d1 info DB` no verifica el recurso creado y puede fallar. Comprobar el binding en `apps/web/wrangler.jsonc:45`; usar el nombre real de la D1 para consultar por API antes de integrar su ID, y explicar cuándo se puede usar el binding.
4. **Menor — `docs/operacion/restauracion.md:31`.** Se pide eliminar el SQL en claro incluso tras error, pero la secuencia no instala el `trap` de limpieza exigido por plan §8. Una interrupción o fallo puede dejar el archivo sensible en disco. Comprobar comparando la secuencia con plan §8; incorporar un procedimiento ejecutable con directorio privado y limpieza automática al salir, incluyendo errores y señales habituales.

## Veredicto final
**cambios**. CA-11 y el procedimiento de CA-10 requieren corregir los hallazgos anteriores antes de aprobar. La validación real de CA-12/CA-13 queda para el coordinador y el usuario; esta revisión no interactuó con las cuentas.

## Estado de cierre
- Estado: hecho; revisión terminada sin commits.
- Archivos pendientes: `specs/002-despliegue-cloudflare/checkpoints/T07-review.md` (este informe sin commit).
- Bloqueo: ninguno.
- Siguiente acción: coordinador verifica los hallazgos y devuelve T07 al implementador para corregir las guías.
