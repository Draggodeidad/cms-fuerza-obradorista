# T22 — Checkpoint de reviewer

- Fecha: 2026-11-28 13:06 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T22
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t22-auth-allowlist`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T22`
- Commit base: `1067fcc41ebb1ece154b6661848e1fbe4ba8c5b5`
- Último commit: `e20eb38c0592a5f3767497be09314f2f57cd2710`
- Terminal Herdr: `t3x` · Sesión Codex: `01a22388-6a69-7781-b293-0d28695aeee5`

## Avance
- [x] Encargo, AGENTS.md, skills SDD/local-dates, referencia reviewer, constitución, workflow y ADR índice leídos.
- [x] Worktree/rama correctos; árbol inicial limpio; Concord registrado, coincidencias solo por directorio con archivos distintos.
- [x] Diff, alcance, commits/identidades, contrato S-13, spec/plan y ADR aplicables revisados; sin hallazgos confirmados hasta aquí.
- [x] Pruebas del encargo completas en verde.
- [x] Tres exclusiones serverOnly verificadas contra el código Better Auth 1.7.28 instalado.
- [x] Experimentos independientes completados: 17 targets HTTP raw, 27 comprobaciones de delimitadores y 3 normalizaciones de Request.

## Archivos pendientes (sin commit)
- `specs/001-api-mvp/checkpoints/T22-review.md`: este checkpoint, único archivo autorizado.

## Pruebas

| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd`, `git rev-parse --abbrev-ref HEAD`, `git status --short` | Correctos, árbol inicial limpio | 2026-11-28 13:01 CST (America/Mexico_City) |
| `pnpm install --frozen-lockfile` | OK, sin cambios al lockfile | 2026-11-28 13:02 CST (America/Mexico_City) |
| `pnpm --filter @fo/server test -- auth` | OK: 260/260 en 3 archivos, T05/T18 incluidas | 2026-11-28 13:02 CST (America/Mexico_City) |
| `pnpm --filter @fo/server test` | OK: 499/499 en 18 archivos | 2026-11-28 13:03 CST (America/Mexico_City) |
| `pnpm lint && pnpm typecheck` | OK: arquitectura/formato/TS y Svelte 0 errores/advertencias | 2026-11-28 13:03 CST (America/Mexico_City) |
| Experimentos Node por stdin: raw HTTP, delimitadores, Request normalizado | OK: 17 + 27 + 3 casos; alcance anon y stub D1 declarado abajo | 2026-11-28 13:06 CST (America/Mexico_City) |
| `scripts/sdd/check.sh`, `git diff 1067fcc..HEAD --check`, `git status --short` | OK; solo checkpoint reviewer sin commit | 2026-11-28 13:06 CST (America/Mexico_City) |

## Hallazgos
Sin hallazgos bloqueantes ni menores.

- **nota — `docs/api/auth.md:31` y `packages/server/src/auth/allowed-endpoints.ts:17`:** la afirmación de rechazo de segmentos `.`/`..` y `%2e` solo puede cumplirse si siguen presentes en `Request.url`. El constructor estándar los elimina antes del filtro. Reproducción: `new Request('http://localhost:5310/api/auth/unlisted/../get-session').url` da `http://localhost:5310/api/auth/get-session`; `getAllowedAuthPath` devuelve `/get-session` y `app.fetch` responde 200. Lo mismo con `%2e` y `%2e%2e/auth`. No expone endpoints fuera de la lista; el checkpoint del implementer ya reconoce el límite. Sugerencia: precisar en la documentación «segmentos presentes en la URL recibida por el Worker» y conservar diferenciadas las pruebas con URL raw y las normalizadas por Request. No bloquea la aprobación.

## Veredicto
**aprobado**. Nueve pares exactos de S-13; ningún endpoint HTTP adicional expuesto en las pruebas ejecutadas.

## Evidencia de revisión
- Diff `1067fcc..e20eb38`: siete archivos, todos dentro del alcance más checkpoint del implementer; autor y committer de los dos commits son Draggodeidad <antonioimanol7@gmail.com>, Conventional Commits, sin Co-authored-by. Sin commits, push ni cambios de código de este reviewer.
- `getAllowedAuthPath` compara método y pathname original exactos; handler retorna 404 antes de construir auth. Session middleware omite la resolución para rutas auth cerradas. La suite verifica ausencia de factory, siteverify, cookies y delta audit para los rechazos de descriptores/variantes en anon/editor/admin.
- Inventario dinámico: cada descriptor HTTP no permitido debe responder 404. `setPassword`, `generateTOTP`, `viewBackupCodes` se declaran con `createAuthEndpoint.serverOnly` en Better Auth 1.7.28 instalado, sin ruta: exclusión justificada. Una futura ruta en ellos deja de excluirse; otros descriptores sin método/ruta hacen fallar la prueba.
- Los nueve pares exportados coinciden con S-13, spec y tabla de documentación. Las referencias a list-sessions/revoke-sessions como disponibles desaparecieron.
- Session middleware conserva cookie refresh fuera de auth, consulta por petición, filtro banned y conversión AuthUser. Pruebas T05 verifican cookie renovada, roles/gates, banned y cambio de contraseña temporal. T05/T18 verifican login TOTP y backup, alta/baja 2FA, get-session, revocación, logout y auditoría.
- Sin endpoints admin nuevos, repositorios cruzados, dependencias, configuración ni entradas de body/query nuevas; validación Zod de Better Auth conservada. Arquitectura/TypeScript estricto comprobados por lint/typecheck; ningún `any` o secreto real añadido en el diff.
- Experimento independiente vía `node --import tsx --input-type=module` desde stdin, sin editar archivos: 17 casos con `Request`/`app.fetch` (anon), incluyendo `/API/auth/...`, dobles barras, barra final, `%2F`, `%2e%2e`, `..`, `%3F`, `%23`, query, fragmento, HEAD/OPTIONS y GET sobre POST. Todos con resultados esperados: 404 para variantes cerradas y 200 para get-session con query/fragmento. Los casos 404 no ejecutaron consultas D1. Se usó un stub D1 solo en este experimento Node; la suite requerida sí usa D1 de Miniflare y tres actores reales.
- 27 comprobaciones adicionales contra la función (nueve pares × sin sufijo/query/fragmento) y 3 casos de normalización estándar de Request: OK. `?` y `#` delimitan la URL, no habilitan un endpoint distinto; los caracteres codificados en pathname se rechazan.

## Límites y experimentos descartados
- Dos intentos de añadir pruebas por transform de Vitest en memoria no llegaron a producir resultados; procesos propios terminados. No se usan como evidencia. El experimento alternativo Node pasó al completar la interfaz `raw()` del stub D1; los 500 de los intentos previos eran del stub incompleto, no defectos del producto.
- No se levantó servidor dev ni se corrió api:smoke (fuera de lo pedido y prohibido levantar dev). El transporte de integración fue `app.fetch`/helpers HTTP, no un socket externo. La escritura original que un cliente/proxy ya normalizó no es recuperable desde Request.url.

## Bloqueo
ninguno

## Siguiente acción
Coordinador t1y: revisar esta aprobación y, si la acepta, integrar los commits `0dca392` y `e20eb38` mediante el flujo SDD/PR; opcionalmente precisar la nota documental sobre Request.url.
