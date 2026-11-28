# T05 — Checkpoint de reviewer

- Fecha: 2026-11-28 11:27 CST (America/Mexico_City).
- Feature: 001-api-mvp
- Tarea: T05 (re-revisión acotada de H1)
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t05-auth`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T05`
- Commit base: `35b6795fba87a864437209c29de36ac2cbc9a86d`
- Último commit: `96330b5afae51c59b9e0fa7b000d4e60060f1512`
- Terminal Herdr: `t2r` (coordinador `t1y`) · Sesión Codex: `01a22330-b266-7d41-bcfc-b37f96cfec23`; Concord: `codex:cc25b233`.

## Avance
- [x] Encargo, AGENTS.md, skills SDD/fechas, referencia reviewer, constitución, flujo SDD e índice ADR leídos.
- [x] Worktree y rama coinciden; árbol inicialmente limpio; reclamo Concord sin conflicto real de archivos.
- [x] Leer documentos, primera revisión y diff acotado; verificar H1 y guardrails.
- [x] Ejecutar instalación congelada y pruebas del encargo.
- [x] Emitir veredicto y notificar a `t1y` mediante `hc send` (started: true).

## Archivos pendientes (sin commit)
- `specs/001-api-mvp/checkpoints/T05-review.md`: checkpoint de esta revisión; no se crearán commits.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd`; `git rev-parse --abbrev-ref HEAD`; `git status --short` | Worktree/rama correctos; árbol limpio al iniciar | 11:25 CST |
| `pnpm install --frozen-lockfile` | OK, sin cambios de lockfile | 11:25 CST |
| `pnpm --filter @fo/server test -- auth` | OK: 23 pruebas | 11:26 CST |
| `pnpm --filter @fo/server test` | OK: 67 pruebas en 6 archivos | 11:26 CST |
| `pnpm lint` | OK: ESLint, arquitectura y Prettier | 11:26 CST |
| `pnpm typecheck` | OK: TS y Svelte; cero errores y avisos | 11:26 CST |
| `pnpm --filter @fo/server exec tsx -e '…'` (Hono + getSignedCookie, sin archivos) | OK: 12 cookies malformadas/sin firma no atribuyen identidad ni lanzan excepción | 11:27 CST |
| `scripts/sdd/check.sh`; `git diff --check` | OK | 11:27 CST |
| `git status --short`; `git rev-parse HEAD` | Solo este checkpoint sin commit; HEAD permanece en 96330b5 | 11:27 CST |

## Avance de revisión — 2026-11-28 11:26 CST (America/Mexico_City)
- Los dos commits nuevos solo tocan handler, pruebas auth, documentación y checkpoint del implementer; el diff original también respeta las ampliaciones autorizadas.
- H1: ambos verificadores sin sesión pasan por auditoría tras cualquier respuesta no OK, incluido 429; identidad desde cookie firmada y desafío vigente, nunca desde correo del body. Metadata fija `step: two_factor`.
- Pruebas nuevas cubren ambos verificadores, cuerpo inválido, 429, desafío manipulado/caducado/ausente y alta con sesión sin login_failed. La prueba existente sigue comprobando desafío sin login y éxito final.
- Se inspeccionó el código instalado de Hono y Better Auth: firmas inválidas no producen excepción; las lecturas no consumen ni renuevan un desafío vigente. `findVerificationValue` sí puede limpiar filas ya caducadas, detalle a documentar al cerrar.
- Suite completa del servidor y lint/typecheck en ejecución. Sin servidores dev, cambios de código, commits ni push.

## Comprobaciones finales
- **Alcance:** revisión detallada `19ad41e..96330b5` (`9bc0a8c`, `96330b5`); cuatro archivos y ninguna modificación fuera del alcance de corrección. Se enumeraron también los 17 archivos originales `35b6795..HEAD` contra la tarjeta y ampliaciones del encargo. No se repitió la revisión funcional del resto del diff, ya realizada en r1.
- **Auditoría:** `handler.ts:26–61` captura usuario antes del handler y escribe exactamente una fila tras rechazo de cualquiera de los verificadores. Metadata solo contiene `step: two_factor`; no se leen códigos ni correo del body para atribuir identidad. Las regresiones prueban 401, 400 y 429 por ambos endpoints, identidad del admin pese a correo ajeno en el body y ausencia de código/cookie en la fila.
- **Desafío:** nombre de cookie obtenido de Better Auth, HMAC validado por Hono, expiración comprobada antes de buscar usuario. Se contrastó con `verify-two-factor.mjs` instalado: misma resolución de identidad; consumo solo en la lógica propia de la librería al verificar. La lectura añadida no consume ni extiende desafíos vigentes. Precisión: `internal-adapter.mjs#findVerificationValue` puede borrar verificaciones ya caducadas mediante su limpieza interna; no es una lectura estrictamente pura, pero no habilita ni prolonga ningún login y no representa un defecto funcional de H1.
- **Cookies y enumeración:** integración devuelve 401 con identidad null para desafío manipulado/caducado/ausente, sin confiar en el correo enviado. Hono instalado captura errores de Base64/firma y tolera URI malformada. Comprobación adicional en memoria: valores vacíos, sin firma, porcentajes inválidos, UTF-8 inválido, firmas de longitud incorrecta, Base64 inválida, firma falsa, comillas y separadores codificados; ninguna excepción ni atribución. No se observa información adicional de usuario en las respuestas; la identidad se usa solo para auditoría.
- **Alta y éxito:** `!c.var.user` excluye los fallos de configuración con sesión. Prueba de alta cubre fallo de contraseña y ambos verificadores sin incrementar login_failed. Se conserva y pasa la prueba de desafío sin sesión/login hasta verificar correctamente el código de respaldo; el helper admin también verifica TOTP con éxito.
- **Regresión contra código anterior:** contraste estático con `git show 19ad41e:packages/server/src/auth/handler.ts`: `attempt` era null en ambos verificadores y ninguna rama escribía login_failed. Las expectativas nuevas de una/seis filas fallarían (cero filas) con ese handler. No se sustituyó código ni se ejecutó una mutación del árbol, por el límite de edición del encargo.
- **Guardrails:** sin endpoint admin nuevo; matriz anónimo/editor/admin y gates existente pasa en auth. Ambos cuerpos continúan bajo esquemas Zod del plugin instalado; sin entrada nueva ni `any`. El handler usa el servicio de auditoría y el adaptador de auth, sin repository ajeno; checker de arquitectura verde. Sin secretos nuevos en diff/checkpoint; fixtures marcadas como TEST_ONLY. Los seis commits del rango original usan Conventional Commits, autor y committer Draggodeidad <antonioimanol7@gmail.com>, sin Co-authored-by.
- **Límites de validación:** no se levantó servidor dev ni se repitieron migraciones/seed/HTTPS de r1; no forman parte de esta re-revisión acotada. Aviso preexistente del pool Workers renombrado; pruebas verdes.

## Hallazgos
H1 de la revisión r1: **resuelto**. Sin hallazgos nuevos bloqueantes o menores en el diff acotado.

## Veredicto
`aprobado`: la corrección satisface H1 y CA-6 dentro del alcance de esta re-revisión; comandos requeridos en verde.

## Bloqueo
ninguno

## Siguiente acción
Coordinador `t1y`: verificar este informe y continuar la integración SDD de T05 desde `96330b5`; preservar autorías e integrar mediante el flujo de PR. Notificación `hc send t1y "T05 reviewer aprobado: specs/001-api-mvp/checkpoints/T05-review.md"` enviada correctamente; Concord cerrado.
